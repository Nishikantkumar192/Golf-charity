'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { Heart, Search, ExternalLink, ArrowLeft, Calendar } from 'lucide-react'
import { formatCurrency, formatDate } from '@/lib/utils'

interface Charity {
  id: string
  name: string
  description: string
  short_description: string
  image_url?: string
  website_url?: string
  category: string
  is_featured: boolean
  total_received: number
  events?: { id: string; title: string; event_date: string; location: string }[]
}

export default function CharitiesPage() {
  const [charities, setCharities] = useState<Charity[]>([])
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [selected, setSelected] = useState<Charity | null>(null)

  useEffect(() => {
    fetch('/api/charities')
      .then(r => r.json())
      .then(d => { setCharities(d.data || []); setLoading(false) })
  }, [])

  const filtered = charities.filter(c =>
    !search || c.name.toLowerCase().includes(search.toLowerCase()) ||
    c.category.toLowerCase().includes(search.toLowerCase())
  )

  if (selected) return (
    <div className="min-h-screen bg-dark-900 px-6 md:px-12 py-10">
      <button onClick={() => setSelected(null)} className="flex items-center gap-2 text-white/50 hover:text-white mb-8 transition-colors">
        <ArrowLeft className="w-4 h-4" />Back to charities
      </button>
      <div className="max-w-3xl mx-auto">
        <div className="card-dark mb-6">
          {selected.is_featured && (
            <span className="inline-block badge bg-gold-500/20 text-gold-400 border border-gold-500/30 mb-4">⭐ Featured Charity</span>
          )}
          <h1 className="font-display text-4xl font-bold text-white mb-2">{selected.name}</h1>
          <span className="badge bg-white/10 text-white/50 mb-4">{selected.category}</span>
          <p className="text-white/60 leading-relaxed mb-6">{selected.description}</p>
          <div className="flex items-center justify-between p-4 bg-brand-500/5 border border-brand-500/20 rounded-xl">
            <div>
              <div className="text-white/40 text-sm">Total received from GolfGives members</div>
              <div className="font-display text-2xl font-bold text-brand-400">{formatCurrency(selected.total_received)}</div>
            </div>
            <Heart className="w-10 h-10 text-brand-400" fill="currentColor" />
          </div>
          {selected.website_url && (
            <a href={selected.website_url} target="_blank" rel="noopener noreferrer"
              className="btn-secondary flex items-center gap-2 mt-4 w-fit">
              Visit Website <ExternalLink className="w-4 h-4" />
            </a>
          )}
        </div>

        {selected.events && selected.events.length > 0 && (
          <div className="card-dark">
            <h2 className="font-display text-xl font-bold text-white mb-4">Upcoming Events</h2>
            {selected.events.map(event => (
              <div key={event.id} className="flex items-start gap-4 p-4 bg-dark-700 rounded-xl mb-3">
                <Calendar className="w-8 h-8 text-brand-400 flex-shrink-0 mt-1" />
                <div>
                  <div className="font-medium text-white">{event.title}</div>
                  <div className="text-white/50 text-sm">{formatDate(event.event_date)}</div>
                  {event.location && <div className="text-white/30 text-sm">{event.location}</div>}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )

  return (
    <div className="min-h-screen bg-dark-900 relative">
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-0 right-1/3 w-96 h-96 bg-brand-500/8 rounded-full blur-3xl" />
      </div>

      <nav className="relative z-10 flex items-center justify-between px-6 md:px-12 py-6 border-b border-white/5">
        <Link href="/" className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-brand-500 flex items-center justify-center">
            <Heart className="w-4 h-4 text-dark-900" fill="currentColor" />
          </div>
          <span className="font-display text-xl font-bold text-white">GolfGives</span>
        </Link>
        <Link href="/auth/login" className="btn-primary text-sm py-2 px-4">Sign In</Link>
      </nav>

      <div className="relative z-10 px-6 md:px-12 py-16">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-12">
            <h1 className="font-display text-5xl md:text-6xl font-bold text-white mb-4">Our Charities</h1>
            <p className="text-white/50 text-xl max-w-2xl mx-auto">Every subscription supports one of these amazing causes. Choose yours and make every round matter.</p>
          </div>

          <div className="max-w-md mx-auto mb-12 relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30" />
            <input type="text" placeholder="Search charities..." className="input-dark pl-10"
              value={search} onChange={e => setSearch(e.target.value)} />
          </div>

          {loading ? (
            <div className="text-center py-20 text-white/30">Loading charities...</div>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filtered.map(c => (
                <button key={c.id} onClick={() => setSelected(c)}
                  className="card-dark text-left hover:border-brand-500/30 border border-transparent transition-all group">
                  {c.is_featured && (
                    <span className="badge bg-gold-500/20 text-gold-400 border border-gold-500/30 mb-3 text-xs">⭐ Featured</span>
                  )}
                  <h3 className="font-display text-xl font-bold text-white group-hover:text-brand-300 transition-colors mb-2">{c.name}</h3>
                  <span className="badge bg-white/10 text-white/40 mb-3">{c.category}</span>
                  <p className="text-white/50 text-sm leading-relaxed mb-4">{c.short_description}</p>
                  <div className="flex items-center justify-between pt-3 border-t border-white/5">
                    <span className="text-brand-400 text-sm font-medium">{formatCurrency(c.total_received)} raised</span>
                    <span className="text-white/30 text-xs">View profile →</span>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
