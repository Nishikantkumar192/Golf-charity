import { Trophy, TrendingUp } from 'lucide-react'
import { formatCurrency, formatDate } from '@/lib/utils'
import { DrawNumbers } from '@/components/ui/NumberBall'

interface DrawCardProps {
  draw: {
    id: string
    title: string
    draw_month: number
    draw_year: number
    winning_numbers: number[]
    total_pool: number
    jackpot_pool: number
    jackpot_rolled_over: boolean
    published_at?: string
    userEntry?: {
      scores: number[]
      matches: number
      is_winner: boolean
      match_tier?: string
    }
  }
}

export function DrawCard({ draw }: DrawCardProps) {
  const { userEntry } = draw
  const isWinner = userEntry?.is_winner
  const matches = userEntry?.matches || 0

  return (
    <div className={`card-dark border transition-all ${
      isWinner
        ? 'border-gold-500/40 bg-gold-500/5'
        : 'border-white/5 hover:border-white/10'
    }`}>
      <div className="flex items-start justify-between mb-4">
        <div>
          <h3 className="font-display text-lg font-bold text-white">{draw.title}</h3>
          {draw.published_at && (
            <p className="text-white/30 text-xs mt-0.5">Published {formatDate(draw.published_at)}</p>
          )}
        </div>
        {isWinner ? (
          <div className="flex items-center gap-1.5 bg-gold-500/20 text-gold-400 border border-gold-500/30 px-3 py-1 rounded-full text-xs font-bold">
            <Trophy className="w-3 h-3" />
            {userEntry?.match_tier?.toUpperCase()}
          </div>
        ) : null}
      </div>

      {/* Winning Numbers */}
      <div className="mb-4">
        <p className="text-white/30 text-xs mb-2">Winning Numbers</p>
        <DrawNumbers
          numbers={draw.winning_numbers}
          userScores={userEntry?.scores || []}
          size="sm"
        />
      </div>

      {/* Pool Info */}
      <div className="flex items-center justify-between pt-3 border-t border-white/5">
        <div className="flex items-center gap-4">
          <div>
            <div className="text-white/30 text-xs">Total Pool</div>
            <div className="text-white font-medium text-sm">{formatCurrency(draw.total_pool)}</div>
          </div>
          <div>
            <div className="text-white/30 text-xs">Jackpot</div>
            <div className="text-gold-400 font-medium text-sm">{formatCurrency(draw.jackpot_pool)}</div>
          </div>
          {draw.jackpot_rolled_over && (
            <div className="flex items-center gap-1 text-orange-400 text-xs">
              <TrendingUp className="w-3 h-3" />
              Rolled over
            </div>
          )}
        </div>

        {userEntry ? (
          <div className={`text-right text-sm ${matches >= 3 ? 'text-brand-400' : 'text-white/30'}`}>
            <span className="font-bold">{matches}</span> match{matches !== 1 ? 'es' : ''}
          </div>
        ) : (
          <div className="text-white/20 text-xs">No entry</div>
        )}
      </div>
    </div>
  )
}
