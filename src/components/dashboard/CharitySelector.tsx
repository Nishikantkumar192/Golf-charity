'use client'

import { useState, useEffect } from 'react'
import { Heart, Check, Loader2 } from 'lucide-react'
import { toast } from 'sonner'

interface Charity {
  id: string
  name: string
  short_description: string
  category: string
}

interface CharitySelectorProps {
  currentCharityId?: string
  currentPercentage?: number
  onUpdate?: () => void
}

export function CharitySelector({ currentCharityId, currentPercentage = 10, onUpdate }: CharitySelectorProps) {
  const [charities, setCharities] = useState<Charity[]>([])
  const [selected, setSelected] = useState(currentCharityId || '')
  const [percentage, setPercentage] = useState(currentPercentage)
  const [loading, setLoading] = useState(false)
  const [changed, setChanged] = useState(false)

  useEffect(() => {
    fetch('/api/charities')
      .then(r => r.json())
      .then(d => setCharities(d.data || []))
  }, [])

  const handleSave = async () => {
    setLoading(true)
    try {
      const res = await fetch('/api/subscriptions', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ charity_id: selected, charity_percentage: percentage }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error)
      toast.success('Charity preference updated!')
      setChanged(false)
      onUpdate?.()
    } catch (err: any) {
      toast.error(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 max-h-72 overflow-y-auto pr-1">
        {charities.map(c => (
          <button
            key={c.id}
            onClick={() => { setSelected(c.id); setChanged(true) }}
            className={`p-4 rounded-xl border text-left transition-all ${
              selected === c.id
                ? 'border-brand-500/60 bg-brand-500/10'
                : 'border-white/10 hover:border-white/20 bg-white/2'
            }`}
          >
            <div className="flex items-center justify-between mb-1">
              <div className="font-medium text-white text-sm">{c.name}</div>
              {selected === c.id && <Check className="w-4 h-4 text-brand-400 flex-shrink-0" />}
            </div>
            <div className="text-white/40 text-xs">{c.short_description}</div>
            <div className="text-white/25 text-xs mt-1">{c.category}</div>
          </button>
        ))}
      </div>

      <div>
        <label className="block text-white/60 text-sm mb-2">
          Contribution: <span className="text-brand-400 font-bold">{percentage}%</span> of subscription
        </label>
        <input
          type="range"
          min={10}
          max={50}
          step={5}
          value={percentage}
          onChange={e => { setPercentage(parseInt(e.target.value)); setChanged(true) }}
          className="w-full accent-brand-500"
        />
        <div className="flex justify-between text-white/25 text-xs mt-1">
          <span>10% minimum</span>
          <span>50%</span>
        </div>
      </div>

      {changed && (
        <button
          onClick={handleSave}
          disabled={loading || !selected}
          className="btn-primary flex items-center gap-2 py-2.5"
        >
          {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Heart className="w-4 h-4" />}
          {loading ? 'Saving...' : 'Save Charity Preference'}
        </button>
      )}
    </div>
  )
}
