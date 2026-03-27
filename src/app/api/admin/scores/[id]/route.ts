import { NextRequest, NextResponse } from 'next/server'
import { getAuthUser } from '@/lib/auth'
import { supabaseAdmin } from '@/lib/supabase'

// Admin can edit any user's golf scores
export async function PATCH(request: NextRequest, { params }: { params: { id: string } }) {
  const authUser = getAuthUser()
  if (!authUser || authUser.role !== 'admin') return NextResponse.json({ error: 'Forbidden' }, { status: 403 })

  try {
    const { score, played_at, course_name, notes } = await request.json()

    if (score !== undefined && (score < 1 || score > 45)) {
      return NextResponse.json({ error: 'Score must be between 1 and 45' }, { status: 400 })
    }

    const updates: Record<string, unknown> = {}
    if (score !== undefined) updates.score = score
    if (played_at) updates.played_at = played_at
    if (course_name !== undefined) updates.course_name = course_name
    if (notes !== undefined) updates.notes = notes

    const { data, error } = await supabaseAdmin
      .from('golf_scores')
      .update(updates)
      .eq('id', params.id)
      .select()
      .single()

    if (error) return NextResponse.json({ error: error.message }, { status: 500 })
    return NextResponse.json({ data })
  } catch {
    return NextResponse.json({ error: 'Invalid request' }, { status: 400 })
  }
}

export async function DELETE(_: NextRequest, { params }: { params: { id: string } }) {
  const authUser = getAuthUser()
  if (!authUser || authUser.role !== 'admin') return NextResponse.json({ error: 'Forbidden' }, { status: 403 })

  const { error } = await supabaseAdmin.from('golf_scores').delete().eq('id', params.id)
  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json({ message: 'Score deleted' })
}
