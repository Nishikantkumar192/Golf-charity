import { cn } from '@/lib/utils'

interface NumberBallProps {
  number: number
  size?: 'sm' | 'md' | 'lg'
  variant?: 'green' | 'gold' | 'gray' | 'match'
  className?: string
}

export function NumberBall({ number, size = 'md', variant = 'green', className }: NumberBallProps) {
  const sizes = {
    sm: 'w-8 h-8 text-xs',
    md: 'w-11 h-11 text-sm',
    lg: 'w-14 h-14 text-base',
  }

  const variants = {
    green: 'bg-gradient-to-br from-brand-500 to-brand-700 text-white shadow-lg shadow-brand-500/20',
    gold: 'bg-gradient-to-br from-gold-400 to-gold-600 text-dark-900 shadow-lg shadow-gold-500/20',
    gray: 'bg-dark-600 text-white/60 border border-white/10',
    match: 'bg-gradient-to-br from-green-400 to-emerald-600 text-white shadow-lg shadow-green-500/30 ring-2 ring-green-400/40',
  }

  return (
    <div className={cn(
      'rounded-full flex items-center justify-center font-bold flex-shrink-0',
      sizes[size],
      variants[variant],
      className
    )}>
      {number}
    </div>
  )
}

interface DrawNumbersProps {
  numbers: number[]
  userScores?: number[]
  size?: 'sm' | 'md' | 'lg'
}

export function DrawNumbers({ numbers, userScores = [], size = 'md' }: DrawNumbersProps) {
  const userSet = new Set(userScores)

  return (
    <div className="flex gap-2 flex-wrap">
      {numbers.map(n => (
        <NumberBall
          key={n}
          number={n}
          size={size}
          variant={userSet.has(n) ? 'match' : 'green'}
        />
      ))}
    </div>
  )
}
