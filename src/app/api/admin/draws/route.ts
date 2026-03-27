import { NextRequest, NextResponse } from 'next/server'
import { getAuthUser } from '@/lib/auth'
import { supabaseAdmin } from '@/lib/supabase'
import { generateRandomNumbers, generateAlgorithmicNumbers, countMatches, getMatchTier, calculatePrizePools, calculatePrizePerWinner } from '@/lib/draw-engine'

export async function GET() {
  const authUser = getAuthUser()
  if (!authUser || authUser.role !== 'admin') return NextResponse.json({ error: 'Forbidden' }, { status: 403 })

  const { data, error } = await supabaseAdmin
    .from('draws')
    .select('*')
    .order('draw_year', { ascending: false })
    .order('draw_month', { ascending: false })

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json({ data })
}

export async function POST(request: NextRequest) {
  const authUser = getAuthUser()
  if (!authUser || authUser.role !== 'admin') return NextResponse.json({ error: 'Forbidden' }, { status: 403 })

  try {
    const { draw_month, draw_year, draw_type, title } = await request.json()

    // Get all active subscribers' scores
    const { data: activeSubs } = await supabaseAdmin
      .from('subscriptions')
      .select('user_id, amount, charity_percentage')
      .eq('status', 'active')

    if (!activeSubs || activeSubs.length === 0) {
      return NextResponse.json({ error: 'No active subscribers' }, { status: 400 })
    }

    // Calculate total prize pool (30% of subscriptions after charity)
    const totalPool = activeSubs.reduce((sum, s) => {
      const afterCharity = s.amount * (1 - s.charity_percentage / 100)
      return sum + afterCharity * 0.3
    }, 0)

    // Get last draw for rollover
    const { data: lastDraw } = await supabaseAdmin
      .from('draws')
      .select('jackpot_pool, jackpot_rolled_over')
      .eq('status', 'published')
      .order('draw_year', { ascending: false })
      .order('draw_month', { ascending: false })
      .limit(1)
      .single()

    const rolloverAmount = lastDraw?.jackpot_rolled_over ? lastDraw.jackpot_pool : 0
    const pools = calculatePrizePools(totalPool, rolloverAmount)

    // Get all user scores for algorithmic draw
    let winning_numbers: number[]
    if (draw_type === 'algorithmic') {
      const { data: allScores } = await supabaseAdmin.from('golf_scores').select('score')
      const scores = (allScores || []).map(s => s.score)
      winning_numbers = generateAlgorithmicNumbers(scores)
    } else {
      winning_numbers = generateRandomNumbers()
    }

    const drawTitle = title || `${new Date(draw_year, draw_month - 1).toLocaleString('en-GB', { month: 'long' })} ${draw_year} Draw`

    const { data: draw, error } = await supabaseAdmin
      .from('draws')
      .insert({
        title: drawTitle, draw_month, draw_year, draw_type,
        winning_numbers, status: 'simulated',
        total_pool: Math.round(totalPool * 100) / 100,
        jackpot_pool: Math.round(pools.jackpot * 100) / 100,
        match4_pool: Math.round(pools.match4 * 100) / 100,
        match3_pool: Math.round(pools.match3 * 100) / 100,
        rollover_amount: rolloverAmount,
      })
      .select()
      .single()

    if (error) return NextResponse.json({ error: error.message }, { status: 500 })

    // Generate entries for all subscribers
    const userIds = activeSubs.map(s => s.user_id)
    const { data: userScores } = await supabaseAdmin
      .from('golf_scores')
      .select('user_id, score')
      .in('user_id', userIds)

    // Group scores by user
    const scoresByUser: Record<string, number[]> = {}
    ;(userScores || []).forEach(s => {
      if (!scoresByUser[s.user_id]) scoresByUser[s.user_id] = []
      scoresByUser[s.user_id].push(s.score)
    })

    // Count winners per tier
    const winnersByTier: Record<string, number> = { match5: 0, match4: 0, match3: 0 }
    const entryData: { draw_id: string; user_id: string; scores: number[]; matches: number; is_winner: boolean; match_tier: string | null }[] = []

    for (const sub of activeSubs) {
      const scores = scoresByUser[sub.user_id] || []
      const matches = countMatches(scores, winning_numbers)
      const tier = getMatchTier(matches)
      if (tier) winnersByTier[tier]++
      entryData.push({
        draw_id: draw.id, user_id: sub.user_id, scores,
        matches, is_winner: !!tier, match_tier: tier
      })
    }

    await supabaseAdmin.from('draw_entries').insert(entryData)

    // Create winner records
    const hasJackpotWinner = winnersByTier.match5 > 0
    const winners = entryData
      .filter(e => e.is_winner)
      .map(e => {
        const tier = e.match_tier as string
        let pool = 0
        if (tier === 'match5') pool = pools.jackpot
        else if (tier === 'match4') pool = pools.match4
        else if (tier === 'match3') pool = pools.match3
        const prizeAmount = calculatePrizePerWinner(pool, winnersByTier[tier])
        return {
          draw_id: draw.id, user_id: e.user_id,
          match_tier: tier, prize_amount: prizeAmount,
          verification_status: 'pending', payment_status: 'pending'
        }
      })

    if (winners.length > 0) {
      await supabaseAdmin.from('winners').insert(winners)
    }

    // If no jackpot winner, mark for rollover
    if (!hasJackpotWinner) {
      await supabaseAdmin.from('draws').update({ jackpot_rolled_over: true }).eq('id', draw.id)
    }

    return NextResponse.json({ data: draw, winners_count: winners.length }, { status: 201 })
  } catch (err) {
    console.error(err)
    return NextResponse.json({ error: 'Failed to create draw' }, { status: 500 })
  }
}
