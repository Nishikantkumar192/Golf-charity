import { NextRequest, NextResponse } from 'next/server'
import { getAuthUser } from '@/lib/auth'
import { supabaseAdmin } from '@/lib/supabase'

export async function GET() {
  const authUser = getAuthUser()
  if (!authUser || authUser.role !== 'admin') return NextResponse.json({ error: 'Forbidden' }, { status: 403 })

  const { data, error } = await supabaseAdmin
    .from('winners')
    .select('*, user:users(id, full_name, email), draw:draws(id, title, draw_month, draw_year)')
    .order('created_at', { ascending: false })

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json({ data })
}

export async function PATCH(request: NextRequest) {
  const authUser = getAuthUser()
  if (!authUser || authUser.role !== 'admin') return NextResponse.json({ error: 'Forbidden' }, { status: 403 })

  try {
    const { id, verification_status, payment_status, admin_notes } = await request.json()

    const updates: Record<string, unknown> = {}
    if (verification_status) {
      updates.verification_status = verification_status
      if (verification_status === 'approved') updates.verified_at = new Date().toISOString()
    }
    if (payment_status) {
      updates.payment_status = payment_status
      if (payment_status === 'paid') updates.paid_at = new Date().toISOString()
    }
    if (admin_notes !== undefined) updates.admin_notes = admin_notes

    const { data, error } = await supabaseAdmin
      .from('winners')
      .update(updates)
      .eq('id', id)
      .select()
      .single()

    if (error) return NextResponse.json({ error: error.message }, { status: 500 })
    return NextResponse.json({ data })
  } catch {
    return NextResponse.json({ error: 'Invalid request' }, { status: 400 })
  }
}
