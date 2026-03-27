import { NextRequest, NextResponse } from 'next/server'
import { getAuthUser } from '@/lib/auth'
import { supabaseAdmin } from '@/lib/supabase'

// Winner submits proof of score
export async function POST(request: NextRequest, { params }: { params: { id: string } }) {
  const authUser = getAuthUser()
  if (!authUser) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  try {
    const { proof_url } = await request.json()

    if (!proof_url) {
      return NextResponse.json({ error: 'Proof URL is required' }, { status: 400 })
    }

    // Verify this winner belongs to the user
    const { data: winner } = await supabaseAdmin
      .from('winners')
      .select('id, user_id, verification_status')
      .eq('id', params.id)
      .single()

    if (!winner) return NextResponse.json({ error: 'Winner record not found' }, { status: 404 })
    if (winner.user_id !== authUser.id) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    if (winner.verification_status !== 'pending') {
      return NextResponse.json({ error: 'Proof already submitted or processed' }, { status: 400 })
    }

    const { data, error } = await supabaseAdmin
      .from('winners')
      .update({
        proof_url,
        proof_submitted_at: new Date().toISOString(),
      })
      .eq('id', params.id)
      .select()
      .single()

    if (error) return NextResponse.json({ error: error.message }, { status: 500 })
    return NextResponse.json({ data, message: 'Proof submitted successfully' })
  } catch {
    return NextResponse.json({ error: 'Invalid request' }, { status: 400 })
  }
}
