import { NextRequest, NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase'
import { hashPassword, generateToken } from '@/lib/auth'

const PLAN_PRICES = { monthly: 19.99, yearly: 179.99 }

export async function POST(request: NextRequest) {
  try {
    const { email, password, full_name, phone, charity_id, charity_percentage, plan_type } = await request.json()

    if (!email || !password || !full_name || !charity_id) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
    }
    if (password.length < 8) {
      return NextResponse.json({ error: 'Password must be at least 8 characters' }, { status: 400 })
    }

    // Check if user exists
    const { data: existing } = await supabaseAdmin
      .from('users')
      .select('id')
      .eq('email', email.toLowerCase())
      .single()

    if (existing) {
      return NextResponse.json({ error: 'Email already registered' }, { status: 409 })
    }

    const password_hash = await hashPassword(password)

    // Create user
    const { data: user, error: userError } = await supabaseAdmin
      .from('users')
      .insert({ email: email.toLowerCase(), password_hash, full_name, phone: phone || null, role: 'subscriber' })
      .select()
      .single()

    if (userError || !user) {
      return NextResponse.json({ error: 'Failed to create account' }, { status: 500 })
    }

    // Create subscription (pending payment)
    const amount = PLAN_PRICES[plan_type as keyof typeof PLAN_PRICES] || 19.99
    const now = new Date()
    const periodEnd = new Date(now)
    if (plan_type === 'yearly') {
      periodEnd.setFullYear(periodEnd.getFullYear() + 1)
    } else {
      periodEnd.setMonth(periodEnd.getMonth() + 1)
    }

    await supabaseAdmin.from('subscriptions').insert({
      user_id: user.id,
      plan_type,
      status: 'active', // In production, set to 'inactive' until payment confirmed
      amount,
      currency: 'GBP',
      charity_id,
      charity_percentage: charity_percentage || 10,
      current_period_start: now.toISOString(),
      current_period_end: periodEnd.toISOString(),
    })

    // Create charity contribution
    const contributionAmount = amount * (charity_percentage || 10) / 100
    await supabaseAdmin.from('charity_contributions').insert({
      user_id: user.id,
      charity_id,
      amount: contributionAmount,
      contribution_date: now.toISOString(),
    })

    // Update charity total_received
    await supabaseAdmin.rpc('increment_charity_total', { charity_id, amount: contributionAmount }).catch(() => {
      // RPC may not exist, update directly
      supabaseAdmin.from('charities').select('total_received').eq('id', charity_id).single().then(({ data }) => {
        if (data) {
          supabaseAdmin.from('charities').update({ total_received: data.total_received + contributionAmount }).eq('id', charity_id)
        }
      })
    })

    const authUser = { id: user.id, email: user.email, role: user.role, full_name: user.full_name }
    const token = generateToken(authUser)

    const response = NextResponse.json({ user: authUser, message: 'Account created successfully' }, { status: 201 })
    response.cookies.set('auth_token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 60 * 60 * 24 * 7,
      path: '/',
    })

    return response
  } catch (err) {
    console.error('Signup error:', err)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
