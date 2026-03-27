'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Heart, Trophy, Target, Calendar, LogOut, Plus, Trash2, TrendingUp, Award, Bell } from 'lucide-react'
import { toast } from 'sonner'
import { formatCurrency, formatDate, formatShortDate, getStatusColor, getMonthName } from '@/lib/utils'
import Link from 'next/link'

interface User { id: string; email: string; full_name: string; role: string }
interface Score { id: string; score: number; played_at: string; course_name?: string }
interface Subscription { status: string; plan_type: string; amount: number; current_period_end: string; charity_percentage: number; charity?: { name: string } }
interface Draw { id: string; title: string; draw_month: number; draw_year: number; winning_numbers: number[]; total_pool: number; jackpot_pool: number; userEntry?: { matches: number; is_winner: boolean; match_tier: string } }
interface Winner { id: string; match_tier: string; prize_amount: number; verification_status: string; payment_status: string; draw?: { title: string } }

export default function DashboardPage() {
  const router = useRouter()
  const [user, setUser] = useState<User | null>(null)
  const [scores, setScores] = useState<Score[]>([])
  const [subscription, setSubscription] = useState<Subscription | null>(null)
  const [draws, setDraws] = useState<Draw[]>([])
  const [winners, setWinners] = useState<Winner[]>([])
  const [newScore, setNewScore] = useState({ score: '', played_at: '', course_name: '' })
  const [loading, setLoading] = useState(true)
  const [addingScore, setAddingScore] = useState(false)
  const [showAddScore, setShowAddScore] = useState(false)

  useEffect(() => {
    loadAll()
  }, [])

  const loadAll = async () => {
    setLoading(true)
    const [userRes, scoresRes, subRes, drawsRes] = await Promise.all([
      fetch('/api/auth/me'), fetch('/api/scores'), fetch('/api/subscriptions'), fetch('/api/draws')
    ])
    if (userRes.status === 401) { router.push('/auth/login'); return }
    const [userData, scoresData, subData, drawsData] = await Promise.all([
      userRes.json(), scoresRes.json(), subRes.json(), drawsRes.json()
    ])
    setUser(userData.data)
    setScores(scoresData.data || [])
    setSubscription(subData.data)
    setDraws(drawsData.data || [])

    // Load winner records
    fetch('/api/winners').then(r => r.json()).then(d => setWinners(d.data || []))
    setLoading(false)
  }

  const handleAddScore = async (e: React.FormEvent) => {
    e.preventDefault()
    setAddingScore(true)
    try {
      const res = await fetch('/api/scores', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...newScore, score: parseInt(newScore.score) }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error)
      toast.success('Score added!')
      setNewScore({ score: '', played_at: '', course_name: '' })
      setShowAddScore(false)
      loadAll()
    } catch (err: any) { toast.error(err.message) }
    finally { setAddingScore(false) }
  }

  const handleDeleteScore = async (id: string) => {
    const res = await fetch(`/api/scores?id=${id}`, { method: 'DELETE' })
    if (res.ok) { toast.success('Score removed'); loadAll() }
  }

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' })
    router.push('/')
  }

  if (loading) return (
    <div className="min-h-screen bg-dark-900 flex items-center justify-center">
      <div className="flex gap-2">
        {[0,1,2].map(i => <div key={i} className="loading-dot" style={{ animationDelay: `${i * 0.15}s` }} />)}
      </div>
    </div>
  )

  const avgScore = scores.length > 0 ? Math.round(scores.reduce((s, sc) => s + sc.score, 0) / scores.length) : 0
  const totalWon = winners.reduce((s, w) => s + (w.payment_status === 'paid' ? w.prize_amount : 0), 0)

  return (
    <div className="min-h-screen bg-dark-900">
      {/* Sidebar */}
      <div className="fixed left-0 top-0 h-full w-64 glass border-r border-white/5 z-20 flex flex-col">
        <div className="p-6 border-b border-white/5">
          <Link href="/" className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-brand-500 flex items-center justify-center">
              <Heart className="w-4 h-4 text-dark-900" fill="currentColor" />
            </div>
            <span className="font-display text-lg font-bold text-white">GolfGives</span>
          </Link>
        </div>
        <nav className="flex-1 p-4 space-y-1">
          {[
            { label: 'Overview', icon: TrendingUp, href: '#overview' },
            { label: 'My Scores', icon: Target, href: '#scores' },
            { label: 'Draws', icon: Trophy, href: '#draws' },
            { label: 'My Charity', icon: Heart, href: '#charity' },
            { label: 'Winnings', icon: Award, href: '#winnings' },
          ].map(item => (
            <a key={item.label} href={item.href}
              className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-white/60 hover:text-white hover:bg-white/5 transition-all text-sm">
              <item.icon className="w-4 h-4" />
              {item.label}
            </a>
          ))}
        </nav>
        <div className="p-4 border-t border-white/5">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-8 h-8 rounded-full bg-brand-500/20 flex items-center justify-center text-brand-400 font-bold text-sm">
              {user?.full_name?.[0]?.toUpperCase()}
            </div>
            <div className="flex-1 min-w-0">
              <div className="text-white text-sm font-medium truncate">{user?.full_name}</div>
              <div className="text-white/30 text-xs truncate">{user?.email}</div>
            </div>
          </div>
          <button onClick={handleLogout} className="w-full flex items-center gap-2 text-white/40 hover:text-white text-sm px-3 py-2 rounded-xl hover:bg-white/5 transition-all">
            <LogOut className="w-4 h-4" />
            Sign Out
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="ml-64 p-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="font-display text-3xl font-bold text-white">
            Good {new Date().getHours() < 12 ? 'morning' : 'evening'}, {user?.full_name?.split(' ')[0]}
          </h1>
          <p className="text-white/40 mt-1">Track your scores, follow the draws, and make an impact.</p>
        </div>

        {/* Subscription Alert */}
        {subscription && subscription.status !== 'active' && (
          <div className="mb-6 p-4 bg-red-500/10 border border-red-500/20 rounded-xl text-red-400 text-sm flex items-center gap-2">
            <Bell className="w-4 h-4" />
            Your subscription is {subscription.status}. Renew to keep participating in draws.
          </div>
        )}

        {/* Stats Grid */}
        <div id="overview" className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {[
            { label: 'Subscription', value: subscription ? subscription.status.toUpperCase() : 'NONE', sub: subscription ? `${subscription.plan_type} · ${formatCurrency(subscription.amount)}` : 'Not subscribed', color: subscription?.status === 'active' ? 'text-brand-400' : 'text-red-400', icon: Calendar },
            { label: 'Scores Logged', value: `${scores.length}/5`, sub: scores.length > 0 ? `Avg: ${avgScore} pts` : 'No scores yet', color: 'text-white', icon: Target },
            { label: 'Draws Entered', value: draws.filter(d => d.userEntry).length.toString(), sub: `of ${draws.length} total draws`, color: 'text-white', icon: Trophy },
            { label: 'Total Won', value: formatCurrency(totalWon), sub: `${winners.filter(w => w.verification_status === 'pending').length} pending`, color: 'text-gold-400', icon: Award },
          ].map(stat => (
            <div key={stat.label} className="card-dark">
              <div className="flex items-center justify-between mb-3">
                <span className="text-white/40 text-xs">{stat.label}</span>
                <stat.icon className="w-4 h-4 text-white/20" />
              </div>
              <div className={`font-display text-2xl font-bold ${stat.color} mb-1`}>{stat.value}</div>
              <div className="text-white/30 text-xs">{stat.sub}</div>
            </div>
          ))}
        </div>

        {/* Scores Section */}
        <div id="scores" className="card-dark mb-6">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="font-display text-xl font-bold text-white">My Scores</h2>
              <p className="text-white/40 text-sm">Your last 5 Stableford scores — used as draw entries</p>
            </div>
            {scores.length < 5 && !showAddScore && (
              <button onClick={() => setShowAddScore(true)} className="btn-primary flex items-center gap-2 py-2 text-sm">
                <Plus className="w-4 h-4" />
                Add Score
              </button>
            )}
          </div>

          {showAddScore && (
            <form onSubmit={handleAddScore} className="bg-dark-700 rounded-xl p-4 mb-4 flex gap-3 flex-wrap items-end">
              <div>
                <label className="block text-white/50 text-xs mb-1">Score (1-45)</label>
                <input type="number" min={1} max={45} required className="input-dark w-24 py-2"
                  value={newScore.score} onChange={e => setNewScore(p => ({ ...p, score: e.target.value }))} />
              </div>
              <div>
                <label className="block text-white/50 text-xs mb-1">Date Played</label>
                <input type="date" required className="input-dark w-40 py-2"
                  max={new Date().toISOString().split('T')[0]}
                  value={newScore.played_at} onChange={e => setNewScore(p => ({ ...p, played_at: e.target.value }))} />
              </div>
              <div className="flex-1 min-w-32">
                <label className="block text-white/50 text-xs mb-1">Course (optional)</label>
                <input type="text" className="input-dark py-2"
                  value={newScore.course_name} onChange={e => setNewScore(p => ({ ...p, course_name: e.target.value }))} />
              </div>
              <div className="flex gap-2">
                <button type="submit" disabled={addingScore} className="btn-primary py-2 px-4 text-sm">
                  {addingScore ? 'Saving...' : 'Save'}
                </button>
                <button type="button" onClick={() => setShowAddScore(false)} className="btn-secondary py-2 px-4 text-sm">Cancel</button>
              </div>
            </form>
          )}

          {scores.length === 0 ? (
            <div className="text-center py-12 text-white/30">
              <Target className="w-12 h-12 mx-auto mb-3 opacity-20" />
              <p>No scores yet. Add your first round!</p>
            </div>
          ) : (
            <div className="space-y-2">
              {scores.map((s, i) => (
                <div key={s.id} className="flex items-center justify-between p-3 bg-dark-700 rounded-xl">
                  <div className="flex items-center gap-4">
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm ${i === 0 ? 'bg-brand-500 text-dark-900' : 'bg-dark-600 text-white/60'}`}>
                      {s.score}
                    </div>
                    <div>
                      <div className="text-white text-sm font-medium">{s.course_name || 'Round played'}</div>
                      <div className="text-white/30 text-xs">{formatDate(s.played_at)}</div>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-brand-400 font-bold text-sm">{s.score} pts</span>
                    <button onClick={() => handleDeleteScore(s.id)} className="text-white/20 hover:text-red-400 transition-colors">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
          {scores.length >= 5 && (
            <p className="text-white/30 text-xs mt-3 text-center">Maximum 5 scores stored. Adding a new score will replace the oldest.</p>
          )}
          {scores.length >= 5 && (
            <div className="mt-3">
              <button onClick={() => setShowAddScore(true)} className="btn-secondary text-sm py-2 px-4 w-full">
                <Plus className="w-4 h-4 inline mr-1" /> Add Score (replaces oldest)
              </button>
            </div>
          )}
        </div>

        {/* Recent Draws */}
        <div id="draws" className="card-dark mb-6">
          <h2 className="font-display text-xl font-bold text-white mb-6">Recent Draws</h2>
          {draws.length === 0 ? (
            <div className="text-center py-12 text-white/30">
              <Trophy className="w-12 h-12 mx-auto mb-3 opacity-20" />
              <p>No draws published yet</p>
            </div>
          ) : (
            <div className="space-y-4">
              {draws.slice(0, 5).map(draw => (
                <div key={draw.id} className="p-4 bg-dark-700 rounded-xl">
                  <div className="flex items-center justify-between mb-3">
                    <div>
                      <div className="font-medium text-white">{draw.title}</div>
                      <div className="text-white/40 text-xs">Pool: {formatCurrency(draw.total_pool)}</div>
                    </div>
                    {draw.userEntry?.is_winner && (
                      <span className="badge bg-gold-500/20 text-gold-400 border border-gold-500/30">
                        🏆 Winner!
                      </span>
                    )}
                  </div>
                  <div className="flex gap-2 flex-wrap mb-3">
                    {draw.winning_numbers.map(n => (
                      <div key={n} className="number-ball w-9 h-9 text-sm">{n}</div>
                    ))}
                  </div>
                  {draw.userEntry ? (
                    <div className="text-sm text-white/50">
                      Your scores matched <span className={`font-bold ${draw.userEntry.matches >= 3 ? 'text-brand-400' : 'text-white/50'}`}>{draw.userEntry.matches}</span> numbers
                      {draw.userEntry.match_tier && <span className="text-gold-400 ml-2">({draw.userEntry.match_tier})</span>}
                    </div>
                  ) : (
                    <div className="text-sm text-white/30">No entry recorded</div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Charity Section */}
        {subscription?.charity && (
          <div id="charity" className="card-dark mb-6">
            <h2 className="font-display text-xl font-bold text-white mb-4">My Charity</h2>
            <div className="flex items-center gap-4 p-4 bg-brand-500/5 border border-brand-500/20 rounded-xl">
              <Heart className="w-10 h-10 text-brand-400" fill="currentColor" />
              <div className="flex-1">
                <div className="font-medium text-white">{subscription.charity.name}</div>
                <div className="text-white/40 text-sm">{subscription.charity_percentage}% of your subscription goes here</div>
              </div>
              <div className="text-brand-400 font-bold text-lg">
                {formatCurrency(subscription.amount * subscription.charity_percentage / 100)}
                <div className="text-white/30 text-xs font-normal">per {subscription.plan_type === 'monthly' ? 'month' : 'year'}</div>
              </div>
            </div>
          </div>
        )}

        {/* Winnings */}
        <div id="winnings" className="card-dark">
          <h2 className="font-display text-xl font-bold text-white mb-6">My Winnings</h2>
          {winners.length === 0 ? (
            <div className="text-center py-12 text-white/30">
              <Award className="w-12 h-12 mx-auto mb-3 opacity-20" />
              <p>No winnings yet — keep entering draws!</p>
            </div>
          ) : (
            <table className="table-dark">
              <thead>
                <tr>
                  <th>Draw</th><th>Match</th><th>Prize</th><th>Verification</th><th>Payment</th>
                </tr>
              </thead>
              <tbody>
                {winners.map(w => (
                  <tr key={w.id}>
                    <td className="text-white">{w.draw?.title || '—'}</td>
                    <td><span className="text-gold-400 font-medium">{w.match_tier}</span></td>
                    <td className="text-brand-400 font-bold">{formatCurrency(w.prize_amount)}</td>
                    <td><span className={`badge ${getStatusColor(w.verification_status)}`}>{w.verification_status}</span></td>
                    <td><span className={`badge ${getStatusColor(w.payment_status)}`}>{w.payment_status}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  )
}
