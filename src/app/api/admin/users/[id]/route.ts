import { NextRequest, NextResponse } from 'next/server'
import { getAuthUser } from '@/lib/auth'
import { supabaseAdmin } from '@/lib/supabase'

export async function GET(_: NextRequest, { params }: { params: { id: string } }) {
  const authUser = getAuthUser()
  if (!authUser || authUser.role !== 'admin') return NextResponse.json({ error: 'Forbidden' }, { status: 403 })

  const { data: user, error } = await supabaseAdmin
    .from('users')
    .select(`
      *,
      subscriptions(*,charity:charities(id,name)),
      golf_scores(*),
      winners(*, draw:draws(title))
    `)
    .eq('id', params.id)
    .single()

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json({ data: user })
}

export async function PATCH(request: NextRequest, { params }: { params: { id: string } }) {
  const authUser = getAuthUser()
  if (!authUser || authUser.role !== 'admin') return NextResponse.json({ error: 'Forbidden' }, { status: 403 })

  try {
    const body = await request.json()
    const { full_name, phone, role, subscription_status } = body

    const updates: Record<string, unknown> = {}
    if (full_name) updates.full_name = full_name
    if (phone !== undefined) updates.phone = phone
    if (role && ['subscriber', 'admin'].includes(role)) updates.role = role

    if (Object.keys(updates).length > 0) {
      await supabaseAdmin.from('users').update(updates).eq('id', params.id)
    }

    // Update subscription status if provided
    if (subscription_status) {
      await supabaseAdmin
        .from('subscriptions')
        .update({ status: subscription_status })
        .eq('user_id', params.id)
        .order('created_at', { ascending: false })
        .limit(1)
    }

    const { data } = await supabaseAdmin
      .from('users')
      .select('id, email, full_name, phone, role, created_at')
      .eq('id', params.id)
      .single()

    return NextResponse.json({ data })
  } catch {
    return NextResponse.json({ error: 'Invalid request' }, { status: 400 })
  }
}
