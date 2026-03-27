import { NextRequest, NextResponse } from 'next/server'
import { getAuthUser } from '@/lib/auth'
import { supabaseAdmin } from '@/lib/supabase'

// Note: In production, integrate Stripe here.
// This stub handles subscription lifecycle management.

export async function POST(request: NextRequest) {
  const authUser = getAuthUser()
  if (!authUser) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  try {
    const { action, plan_type } = await request.json()

    if (action === 'cancel') {
      const { data, error } = await supabaseAdmin
        .from('subscriptions')
        .update({
          status: 'cancelled',
          cancelled_at: new Date().toISOString(),
        })
        .eq('user_id', authUser.id)
        .eq('status', 'active')
        .select()
        .single()

      if (error) return NextResponse.json({ error: error.message }, { status: 500 })
      return NextResponse.json({ data, message: 'Subscription cancelled' })
    }

    if (action === 'reactivate') {
      const PLAN_PRICES: Record<string, number> = { monthly: 19.99, yearly: 179.99 }
      const amount = PLAN_PRICES[plan_type] || 19.99
      const now = new Date()
      const periodEnd = new Date(now)
      if (plan_type === 'yearly') {
        periodEnd.setFullYear(periodEnd.getFullYear() + 1)
      } else {
        periodEnd.setMonth(periodEnd.getMonth() + 1)
      }

      // Update existing or create new
      const { data: existing } = await supabaseAdmin
        .from('subscriptions')
        .select('id')
        .eq('user_id', authUser.id)
        .single()

      let result
      if (existing) {
        const { data } = await supabaseAdmin
          .from('subscriptions')
          .update({
            status: 'active',
            plan_type,
            amount,
            cancelled_at: null,
            current_period_start: now.toISOString(),
            current_period_end: periodEnd.toISOString(),
          })
          .eq('user_id', authUser.id)
          .select()
          .single()
        result = data
      } else {
        const { data } = await supabaseAdmin
          .from('subscriptions')
          .insert({
            user_id: authUser.id,
            plan_type,
            status: 'active',
            amount,
            currency: 'GBP',
            current_period_start: now.toISOString(),
            current_period_end: periodEnd.toISOString(),
          })
          .select()
          .single()
        result = data
      }

      return NextResponse.json({ data: result, message: 'Subscription reactivated' })
    }

    return NextResponse.json({ error: 'Unknown action' }, { status: 400 })
  } catch {
    return NextResponse.json({ error: 'Invalid request' }, { status: 400 })
  }
}
