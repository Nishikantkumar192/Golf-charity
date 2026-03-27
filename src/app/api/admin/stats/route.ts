import { NextResponse } from 'next/server'
import { getAuthUser } from '@/lib/auth'
import { supabaseAdmin } from '@/lib/supabase'

export async function GET() {
  const authUser = getAuthUser()
  if (!authUser || authUser.role !== 'admin') return NextResponse.json({ error: 'Forbidden' }, { status: 403 })

  const [
    { count: totalUsers },
    { count: activeSubscribers },
    { data: poolData },
    { data: charityData },
    { count: pendingWinners },
  ] = await Promise.all([
    supabaseAdmin.from('users').select('*', { count: 'exact', head: true }),
    supabaseAdmin.from('subscriptions').select('*', { count: 'exact', head: true }).eq('status', 'active'),
    supabaseAdmin.from('draws').select('total_pool').eq('status', 'published'),
    supabaseAdmin.from('charity_contributions').select('amount'),
    supabaseAdmin.from('winners').select('*', { count: 'exact', head: true }).eq('verification_status', 'pending'),
  ])

  const totalPool = (poolData || []).reduce((s, d) => s + (d.total_pool || 0), 0)
  const totalCharity = (charityData || []).reduce((s, d) => s + (d.amount || 0), 0)

  return NextResponse.json({
    data: {
      totalUsers: totalUsers || 0,
      activeSubscribers: activeSubscribers || 0,
      totalPool,
      totalCharity,
      pendingWinners: pendingWinners || 0,
    }
  })
}
