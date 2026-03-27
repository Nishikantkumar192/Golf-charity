import { NextRequest, NextResponse } from 'next/server'
import { getAuthUser } from '@/lib/auth'
import { supabaseAdmin } from '@/lib/supabase'

export async function GET() {
  const authUser = getAuthUser()
  if (!authUser) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { data: scores, error } = await supabaseAdmin
    .from('golf_scores')
    .select('*')
    .eq('user_id', authUser.id)
    .order('played_at', { ascending: false })
    .limit(5)

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json({ data: scores })
}

export async function POST(request: NextRequest) {
  const authUser = getAuthUser()
  if (!authUser) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  try {
    const { score, played_at, course_name, notes } = await request.json()

    if (!score || score < 1 || score > 45) {
      return NextResponse.json({ error: 'Score must be between 1 and 45' }, { status: 400 })
    }
    if (!played_at) {
      return NextResponse.json({ error: 'Date is required' }, { status: 400 })
    }

    // Check subscription is active
    const { data: sub } = await supabaseAdmin
      .from('subscriptions')
      .select('status')
      .eq('user_id', authUser.id)
      .eq('status', 'active')
      .single()

    if (!sub) {
      return NextResponse.json({ error: 'Active subscription required to enter scores' }, { status: 403 })
    }

    const { data: newScore, error } = await supabaseAdmin
      .from('golf_scores')
      .insert({ user_id: authUser.id, score, played_at, course_name, notes })
      .select()
      .single()

    if (error) return NextResponse.json({ error: error.message }, { status: 500 })
    return NextResponse.json({ data: newScore }, { status: 201 })
  } catch (err) {
    return NextResponse.json({ error: 'Invalid request' }, { status: 400 })
  }
}

export async function DELETE(request: NextRequest) {
  const authUser = getAuthUser()
  if (!authUser) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { searchParams } = new URL(request.url)
  const id = searchParams.get('id')
  if (!id) return NextResponse.json({ error: 'Score ID required' }, { status: 400 })

  const { error } = await supabaseAdmin
    .from('golf_scores')
    .delete()
    .eq('id', id)
    .eq('user_id', authUser.id)

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json({ message: 'Score deleted' })
}
