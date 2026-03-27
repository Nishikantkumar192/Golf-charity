'use client'

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { Heart, TrendingUp, Target, Trophy, Award, LogOut, Settings } from 'lucide-react'
import { cn } from '@/lib/utils'

interface SidebarProps {
  user: { full_name: string; email: string } | null
}

const NAV_ITEMS = [
  { label: 'Overview', href: '/dashboard', icon: TrendingUp },
  { label: 'My Scores', href: '/dashboard#scores', icon: Target },
  { label: 'Draws', href: '/dashboard#draws', icon: Trophy },
  { label: 'Winnings', href: '/dashboard#winnings', icon: Award },
  { label: 'Settings', href: '/dashboard#settings', icon: Settings },
]

export function DashboardSidebar({ user }: SidebarProps) {
  const router = useRouter()

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' })
    router.push('/')
  }

  return (
    <aside className="fixed left-0 top-0 h-full w-64 glass border-r border-white/5 z-20 flex flex-col">
      <div className="p-6 border-b border-white/5">
        <Link href="/" className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-brand-500 flex items-center justify-center">
            <Heart className="w-4 h-4 text-dark-900" fill="currentColor" />
          </div>
          <span className="font-display text-lg font-bold text-white">GolfGives</span>
        </Link>
      </div>

      <nav className="flex-1 p-4 space-y-1">
        {NAV_ITEMS.map(item => (
          <a
            key={item.label}
            href={item.href}
            className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-white/60 hover:text-white hover:bg-white/5 transition-all text-sm"
          >
            <item.icon className="w-4 h-4" />
            {item.label}
          </a>
        ))}
      </nav>

      <div className="p-4 border-t border-white/5">
        {user && (
          <div className="flex items-center gap-3 mb-4 px-3">
            <div className="w-8 h-8 rounded-full bg-brand-500/20 flex items-center justify-center text-brand-400 font-bold text-sm flex-shrink-0">
              {user.full_name?.[0]?.toUpperCase()}
            </div>
            <div className="flex-1 min-w-0">
              <div className="text-white text-sm font-medium truncate">{user.full_name}</div>
              <div className="text-white/30 text-xs truncate">{user.email}</div>
            </div>
          </div>
        )}
        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-2 text-white/40 hover:text-white text-sm px-3 py-2 rounded-xl hover:bg-white/5 transition-all"
        >
          <LogOut className="w-4 h-4" />
          Sign Out
        </button>
      </div>
    </aside>
  )
}
