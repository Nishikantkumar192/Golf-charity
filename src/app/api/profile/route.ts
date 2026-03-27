import { NextRequest, NextResponse } from 'next/server'
import { getAuthUser } from '@/lib/auth'
import { supabaseAdmin } from '@/lib/supabase'
import { hashPassword, verifyPassword } from '@/lib/auth'

export async function PATCH(request: NextRequest) {
  const authUser = getAuthUser()
  if (!authUser) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  try {
    const body = await request.json()
    const { full_name, phone, handicap, current_password, new_password } = body

    const updates: Record<string, unknown> = {}
    if (full_name) updates.full_name = full_name
    if (phone !== undefined) updates.phone = phone
    if (handicap !== undefined) updates.handicap = handicap

    // Password change
    if (new_password) {
      if (!current_password) {
        return NextResponse.json({ error: 'Current password required' }, { status: 400 })
      }
      const { data: user } = await supabaseAdmin
        .from('users')
        .select('password_hash')
        .eq('id', authUser.id)
        .single()

      if (!user) return NextResponse.json({ error: 'User not found' }, { status: 404 })

      const valid = await verifyPassword(current_password, user.password_hash)
      if (!valid) return NextResponse.json({ error: 'Current password is incorrect' }, { status: 400 })

      updates.password_hash = await hashPassword(new_password)
    }

    const { data, error } = await supabaseAdmin
      .from('users')
      .update(updates)
      .eq('id', authUser.id)
      .select('id, email, full_name, phone, role, handicap, avatar_url')
      .single()

    if (error) return NextResponse.json({ error: error.message }, { status: 500 })
    return NextResponse.json({ data })
  } catch {
    return NextResponse.json({ error: 'Invalid request' }, { status: 400 })
  }
}
