import { NextResponse } from 'next/server'
import { getAuthUser } from '@/lib/auth'
import { supabaseAdmin } from '@/lib/supabase'

export async function GET() {
  const authUser = getAuthUser()
  if (!authUser) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { data: draws, error } = await supabaseAdmin
    .from('draws')
    .select('*')
    .eq('status', 'published')
    .order('draw_year', { ascending: false })
    .order('draw_month', { ascending: false })
    .limit(12)

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })

  // Get user entries for these draws
  const drawIds = (draws || []).map(d => d.id)
  const { data: entries } = await supabaseAdmin
    .from('draw_entries')
    .select('*')
    .eq('user_id', authUser.id)
    .in('draw_id', drawIds)

  const entriesMap = Object.fromEntries((entries || []).map(e => [e.draw_id, e]))

  return NextResponse.json({
    data: (draws || []).map(d => ({ ...d, userEntry: entriesMap[d.id] || null }))
  })
}
