'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { Users, Trophy, Heart, Award, LogOut, BarChart2, Settings, Plus, Check, X, Eye, Loader2, RefreshCw } from 'lucide-react'
import { toast } from 'sonner'
import { formatCurrency, formatDate, getStatusColor, getMonthName } from '@/lib/utils'

type Tab = 'overview' | 'users' | 'draws' | 'charities' | 'winners'

export default function AdminPage() {
  const router = useRouter()
  const [tab, setTab] = useState<Tab>('overview')
  const [loading, setLoading] = useState(true)
  const [user, setUser] = useState<any>(null)
  const [users, setUsers] = useState<any[]>([])
  const [draws, setDraws] = useState<any[]>([])
  const [charities, setCharities] = useState<any[]>([])
  const [winners, setWinners] = useState<any[]>([])
  const [stats, setStats] = useState({ totalUsers: 0, activeSubscribers: 0, totalPool: 0, totalCharity: 0 })
  const [creating, setCreating] = useState(false)
  const [newDraw, setNewDraw] = useState({ draw_month: new Date().getMonth() + 1, draw_year: new Date().getFullYear(), draw_type: 'random' })
  const [search, setSearch] = useState('')

  useEffect(() => { loadAll() }, [])

  const loadAll = async () => {
    setLoading(true)
    const meRes = await fetch('/api/auth/me')
    if (meRes.status === 401) { router.push('/auth/login'); return }
    const meData = await meRes.json()
    if (meData.data?.role !== 'admin') { router.push('/dashboard'); return }
    setUser(meData.data)

    const [usersRes, drawsRes, charitiesRes, winnersRes] = await Promise.all([
      fetch('/api/admin/users'), fetch('/api/admin/draws'), fetch('/api/admin/charities'), fetch('/api/admin/winners')
    ])
    const [ud, dd, cd, wd] = await Promise.all([usersRes.json(), drawsRes.json(), charitiesRes.json(), winnersRes.json()])
    setUsers(ud.data || [])
    setDraws(dd.data || [])
    setCharities(cd.data || [])
    setWinners(wd.data || [])

    const u = ud.data || []
    const activeSubs = u.filter((usr: any) => usr.subscriptions?.some((s: any) => s.status === 'active')).length
    setStats({
      totalUsers: ud.total || u.length,
      activeSubscribers: activeSubs,
      totalPool: (dd.data || []).reduce((s: number, d: any) => s + (d.status === 'published' ? d.total_pool : 0), 0),
      totalCharity: 0,
    })
    setLoading(false)
  }

  const handleCreateDraw = async () => {
    setCreating(true)
    try {
      const res = await fetch('/api/admin/draws', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newDraw),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error)
      toast.success(`Draw simulated! ${data.winners_count} winners found.`)
      loadAll()
    } catch (err: any) { toast.error(err.message) }
    finally { setCreating(false) }
  }

  const handlePublishDraw = async (id: string) => {
    const res = await fetch(`/api/admin/draws/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'publish' }),
    })
    if (res.ok) { toast.success('Draw published!'); loadAll() }
    else { const d = await res.json(); toast.error(d.error) }
  }

  const handleUpdateWinner = async (id: string, updates: any) => {
    const res = await fetch('/api/admin/winners', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, ...updates }),
    })
    if (res.ok) { toast.success('Winner updated'); loadAll() }
    else { const d = await res.json(); toast.error(d.error) }
  }

  const handleToggleCharity = async (id: string, is_active: boolean) => {
    const res = await fetch('/api/admin/charities', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, is_active }),
    })
    if (res.ok) { toast.success('Charity updated'); loadAll() }
  }

  const filteredUsers = users.filter(u =>
    !search || u.email.toLowerCase().includes(search.toLowerCase()) || u.full_name.toLowerCase().includes(search.toLowerCase())
  )

  if (loading) return (
    <div className="min-h-screen bg-dark-900 flex items-center justify-center">
      <div className="flex gap-2">{[0,1,2].map(i => <div key={i} className="loading-dot" style={{ animationDelay: `${i * 0.15}s` }} />)}</div>
    </div>
  )

  const navItems: { label: string; id: Tab; icon: any }[] = [
    { label: 'Overview', id: 'overview', icon: BarChart2 },
    { label: 'Users', id: 'users', icon: Users },
    { label: 'Draws', id: 'draws', icon: Trophy },
    { label: 'Charities', id: 'charities', icon: Heart },
    { label: 'Winners', id: 'winners', icon: Award },
  ]

  return (
    <div className="min-h-screen bg-dark-900 flex">
      {/* Sidebar */}
      <div className="w-64 glass border-r border-white/5 flex flex-col fixed h-full z-20">
        <div className="p-6 border-b border-white/5">
          <Link href="/" className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-brand-500 flex items-center justify-center">
              <Heart className="w-4 h-4 text-dark-900" fill="currentColor" />
            </div>
            <div>
              <span className="font-display text-base font-bold text-white">GolfGives</span>
              <div className="text-brand-400 text-xs">Admin Panel</div>
            </div>
          </Link>
        </div>
        <nav className="flex-1 p-4 space-y-1">
          {navItems.map(item => (
            <button key={item.id} onClick={() => setTab(item.id)}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all text-sm ${tab === item.id ? 'bg-brand-500/15 text-brand-400 border border-brand-500/20' : 'text-white/50 hover:text-white hover:bg-white/5'}`}>
              <item.icon className="w-4 h-4" />
              {item.label}
              {item.id === 'winners' && winners.filter(w => w.verification_status === 'pending').length > 0 && (
                <span className="ml-auto bg-gold-500 text-dark-900 text-xs font-bold w-5 h-5 rounded-full flex items-center justify-center">
                  {winners.filter(w => w.verification_status === 'pending').length}
                </span>
              )}
            </button>
          ))}
        </nav>
        <div className="p-4 border-t border-white/5">
          <div className="text-white/40 text-xs mb-2 px-3">{user?.email}</div>
          <button onClick={async () => { await fetch('/api/auth/logout', { method: 'POST' }); router.push('/') }}
            className="w-full flex items-center gap-2 text-white/40 hover:text-white text-sm px-3 py-2 rounded-xl hover:bg-white/5 transition-all">
            <LogOut className="w-4 h-4" />Sign Out
          </button>
        </div>
      </div>

      {/* Content */}
      <div className="ml-64 flex-1 p-8">
        {/* Overview */}
        {tab === 'overview' && (
          <div>
            <div className="flex items-center justify-between mb-8">
              <h1 className="font-display text-3xl font-bold text-white">Dashboard Overview</h1>
              <button onClick={loadAll} className="btn-secondary flex items-center gap-2 py-2 text-sm">
                <RefreshCw className="w-4 h-4" />Refresh
              </button>
            </div>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
              {[
                { label: 'Total Users', value: stats.totalUsers, icon: Users, color: 'text-white' },
                { label: 'Active Subscribers', value: stats.activeSubscribers, icon: Check, color: 'text-brand-400' },
                { label: 'Total Prize Pool Distributed', value: formatCurrency(stats.totalPool), icon: Trophy, color: 'text-gold-400' },
                { label: 'Pending Winner Actions', value: winners.filter(w => w.verification_status === 'pending').length, icon: Award, color: 'text-orange-400' },
              ].map(s => (
                <div key={s.label} className="card-dark">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-white/40 text-xs">{s.label}</span>
                    <s.icon className="w-4 h-4 text-white/20" />
                  </div>
                  <div className={`font-display text-3xl font-bold ${s.color}`}>{s.value}</div>
                </div>
              ))}
            </div>

            {/* Recent draws */}
            <div className="card-dark">
              <h2 className="font-display text-xl font-bold text-white mb-4">Recent Draws</h2>
              {draws.slice(0, 5).map(d => (
                <div key={d.id} className="flex items-center justify-between p-3 bg-dark-700 rounded-xl mb-2">
                  <div>
                    <div className="text-white font-medium text-sm">{d.title}</div>
                    <div className="text-white/40 text-xs">{formatCurrency(d.total_pool)} pool · {d.draw_type}</div>
                  </div>
                  <span className={`badge ${getStatusColor(d.status)}`}>{d.status}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Users */}
        {tab === 'users' && (
          <div>
            <h1 className="font-display text-3xl font-bold text-white mb-6">Users Management</h1>
            <input type="text" className="input-dark max-w-sm mb-6" placeholder="Search users..."
              value={search} onChange={e => setSearch(e.target.value)} />
            <div className="card-dark overflow-x-auto">
              <table className="table-dark">
                <thead>
                  <tr><th>Name</th><th>Email</th><th>Role</th><th>Subscription</th><th>Joined</th></tr>
                </thead>
                <tbody>
                  {filteredUsers.map(u => {
                    const activeSub = u.subscriptions?.find((s: any) => s.status === 'active')
                    return (
                      <tr key={u.id}>
                        <td className="text-white font-medium">{u.full_name}</td>
                        <td className="text-white/60">{u.email}</td>
                        <td><span className={`badge ${u.role === 'admin' ? 'bg-purple-500/20 text-purple-400' : 'bg-white/10 text-white/60'}`}>{u.role}</span></td>
                        <td>
                          {activeSub
                            ? <span className="badge bg-brand-500/20 text-brand-400">{activeSub.plan_type}</span>
                            : <span className="badge bg-red-500/10 text-red-400">none</span>}
                        </td>
                        <td className="text-white/40">{formatDate(u.created_at)}</td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Draws */}
        {tab === 'draws' && (
          <div>
            <h1 className="font-display text-3xl font-bold text-white mb-6">Draw Management</h1>

            {/* Create Draw */}
            <div className="card-dark mb-6">
              <h2 className="font-display text-xl font-bold text-white mb-4">Create New Draw</h2>
              <div className="flex gap-4 flex-wrap items-end">
                <div>
                  <label className="block text-white/50 text-xs mb-1">Month</label>
                  <select className="input-dark py-2 w-36" value={newDraw.draw_month}
                    onChange={e => setNewDraw(p => ({ ...p, draw_month: parseInt(e.target.value) }))}>
                    {Array.from({ length: 12 }, (_, i) => i + 1).map(m => (
                      <option key={m} value={m}>{getMonthName(m)}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-white/50 text-xs mb-1">Year</label>
                  <input type="number" className="input-dark py-2 w-28" value={newDraw.draw_year}
                    onChange={e => setNewDraw(p => ({ ...p, draw_year: parseInt(e.target.value) }))} />
                </div>
                <div>
                  <label className="block text-white/50 text-xs mb-1">Draw Type</label>
                  <select className="input-dark py-2 w-40" value={newDraw.draw_type}
                    onChange={e => setNewDraw(p => ({ ...p, draw_type: e.target.value }))}>
                    <option value="random">Random</option>
                    <option value="algorithmic">Algorithmic</option>
                  </select>
                </div>
                <button onClick={handleCreateDraw} disabled={creating} className="btn-primary flex items-center gap-2 py-2.5">
                  {creating ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />}
                  {creating ? 'Simulating...' : 'Simulate Draw'}
                </button>
              </div>
            </div>

            {/* Draws list */}
            <div className="card-dark">
              <table className="table-dark">
                <thead>
                  <tr><th>Draw</th><th>Type</th><th>Winning Numbers</th><th>Pool</th><th>Status</th><th>Actions</th></tr>
                </thead>
                <tbody>
                  {draws.map(d => (
                    <tr key={d.id}>
                      <td className="text-white font-medium">{d.title}</td>
                      <td className="text-white/50 capitalize">{d.draw_type}</td>
                      <td>
                        <div className="flex gap-1">
                          {d.winning_numbers.map((n: number) => (
                            <span key={n} className="w-7 h-7 rounded-full bg-brand-500/20 text-brand-400 text-xs flex items-center justify-center font-bold">{n}</span>
                          ))}
                        </div>
                      </td>
                      <td className="text-gold-400 font-medium">{formatCurrency(d.total_pool)}</td>
                      <td><span className={`badge ${getStatusColor(d.status)}`}>{d.status}</span></td>
                      <td>
                        {d.status === 'simulated' && (
                          <button onClick={() => handlePublishDraw(d.id)} className="btn-primary py-1 px-3 text-xs flex items-center gap-1">
                            <Check className="w-3 h-3" />Publish
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Charities */}
        {tab === 'charities' && (
          <div>
            <h1 className="font-display text-3xl font-bold text-white mb-6">Charity Management</h1>
            <div className="grid md:grid-cols-2 gap-4">
              {charities.map(c => (
                <div key={c.id} className="card-dark">
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <div className="font-display text-lg font-bold text-white">{c.name}</div>
                      <div className="text-white/40 text-xs mt-1">{c.category}</div>
                    </div>
                    <div className="flex gap-2">
                      <span className={`badge ${c.is_featured ? 'bg-gold-500/20 text-gold-400' : 'bg-white/5 text-white/30'}`}>
                        {c.is_featured ? 'Featured' : 'Standard'}
                      </span>
                      <span className={`badge ${c.is_active ? 'bg-brand-500/20 text-brand-400' : 'bg-red-500/10 text-red-400'}`}>
                        {c.is_active ? 'Active' : 'Inactive'}
                      </span>
                    </div>
                  </div>
                  <p className="text-white/50 text-sm line-clamp-2 mb-4">{c.short_description}</p>
                  <div className="flex gap-2">
                    <button onClick={() => handleToggleCharity(c.id, !c.is_active)}
                      className={`btn-secondary text-xs py-1.5 px-3 ${c.is_active ? 'text-red-400' : 'text-brand-400'}`}>
                      {c.is_active ? 'Deactivate' : 'Activate'}
                    </button>
                    <button onClick={() => handleToggleCharity(c.id, c.is_active)} className="btn-secondary text-xs py-1.5 px-3">
                      Edit
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Winners */}
        {tab === 'winners' && (
          <div>
            <h1 className="font-display text-3xl font-bold text-white mb-6">Winners Management</h1>
            <div className="card-dark overflow-x-auto">
              <table className="table-dark">
                <thead>
                  <tr><th>Winner</th><th>Draw</th><th>Tier</th><th>Prize</th><th>Verification</th><th>Payment</th><th>Actions</th></tr>
                </thead>
                <tbody>
                  {winners.map(w => (
                    <tr key={w.id}>
                      <td>
                        <div className="text-white font-medium">{w.user?.full_name}</div>
                        <div className="text-white/30 text-xs">{w.user?.email}</div>
                      </td>
                      <td className="text-white/60 text-sm">{w.draw?.title}</td>
                      <td><span className="text-gold-400 font-bold">{w.match_tier}</span></td>
                      <td className="text-brand-400 font-bold">{formatCurrency(w.prize_amount)}</td>
                      <td><span className={`badge ${getStatusColor(w.verification_status)}`}>{w.verification_status}</span></td>
                      <td><span className={`badge ${getStatusColor(w.payment_status)}`}>{w.payment_status}</span></td>
                      <td>
                        <div className="flex gap-1">
                          {w.verification_status === 'pending' && (
                            <>
                              <button onClick={() => handleUpdateWinner(w.id, { verification_status: 'approved' })}
                                className="p-1.5 rounded-lg bg-brand-500/20 text-brand-400 hover:bg-brand-500/30 transition-colors" title="Approve">
                                <Check className="w-3 h-3" />
                              </button>
                              <button onClick={() => handleUpdateWinner(w.id, { verification_status: 'rejected' })}
                                className="p-1.5 rounded-lg bg-red-500/20 text-red-400 hover:bg-red-500/30 transition-colors" title="Reject">
                                <X className="w-3 h-3" />
                              </button>
                            </>
                          )}
                          {w.verification_status === 'approved' && w.payment_status === 'pending' && (
                            <button onClick={() => handleUpdateWinner(w.id, { payment_status: 'paid' })}
                              className="btn-primary py-1 px-2 text-xs">Mark Paid</button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                  {winners.length === 0 && (
                    <tr><td colSpan={7} className="text-center text-white/30 py-8">No winners yet</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
