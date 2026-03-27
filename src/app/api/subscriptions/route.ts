import { NextRequest, NextResponse } from 'next/server'
import { getAuthUser } from '@/lib/auth'
import { supabaseAdmin } from '@/lib/supabase'

export async function GET() {
  const authUser = getAuthUser()
  if (!authUser) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { data, error } = await supabaseAdmin
    .from('subscriptions')
    .select('*, charity:charities(id, name, short_description, image_url)')
    .eq('user_id', authUser.id)
    .order('created_at', { ascending: false })
    .limit(1)
    .single()

  if (error) return NextResponse.json({ data: null })
  return NextResponse.json({ data })
}

export async function PATCH(request: NextRequest) {
  const authUser = getAuthUser()
  if (!authUser) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  try {
    const { charity_id, charity_percentage } = await request.json()

    const { data, error } = await supabaseAdmin
      .from('subscriptions')
      .update({ charity_id, charity_percentage })
      .eq('user_id', authUser.id)
      .eq('status', 'active')
      .select()
      .single()

    if (error) return NextResponse.json({ error: error.message }, { status: 500 })
    return NextResponse.json({ data })
  } catch {
    return NextResponse.json({ error: 'Invalid request' }, { status: 400 })
  }
}
