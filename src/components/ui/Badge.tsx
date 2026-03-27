import { cn, getStatusColor } from '@/lib/utils'

interface BadgeProps {
  status: string
  label?: string
  className?: string
}

export function StatusBadge({ status, label, className }: BadgeProps) {
  return (
    <span className={cn('badge', getStatusColor(status), className)}>
      {label || status}
    </span>
  )
}

interface PillProps {
  children: React.ReactNode
  color?: 'green' | 'gold' | 'red' | 'blue' | 'purple' | 'gray'
  className?: string
}

export function Pill({ children, color = 'gray', className }: PillProps) {
  const colors = {
    green: 'bg-brand-500/20 text-brand-400 border border-brand-500/30',
    gold: 'bg-gold-500/20 text-gold-400 border border-gold-500/30',
    red: 'bg-red-500/20 text-red-400 border border-red-500/30',
    blue: 'bg-blue-500/20 text-blue-400 border border-blue-500/30',
    purple: 'bg-purple-500/20 text-purple-400 border border-purple-500/30',
    gray: 'bg-white/10 text-white/50',
  }

  return (
    <span className={cn('badge', colors[color], className)}>
      {children}
    </span>
  )
}
