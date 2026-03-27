'use client'

import { useState } from 'react'
import { Plus, Trash2, Target, Loader2 } from 'lucide-react'
import { toast } from 'sonner'
import { formatDate } from '@/lib/utils'

interface GolfScore {
  id: string
  score: number
  played_at: string
  course_name?: string
}

interface ScoreEntryProps {
  scores: GolfScore[]
  onUpdate: () => void
}

export function ScoreEntry({ scores, onUpdate }: ScoreEntryProps) {
  const [showForm, setShowForm] = useState(false)
  const [loading, setLoading] = useState(false)
  const [form, setForm] = useState({
    score: '',
    played_at: '',
    course_name: '',
  })

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    const scoreNum = parseInt(form.score)
    if (isNaN(scoreNum) || scoreNum < 1 || scoreNum > 45) {
      toast.error('Score must be between 1 and 45')
      return
    }
    setLoading(true)
    try {
      const res = await fetch('/api/scores', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...form, score: scoreNum }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error)
      toast.success('Score added successfully!')
      setForm({ score: '', played_at: '', course_name: '' })
      setShowForm(false)
      onUpdate()
    } catch (err: any) {
      toast.error(err.message)
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async (id: string) => {
    const res = await fetch(`/api/scores?id=${id}`, { method: 'DELETE' })
    if (res.ok) {
      toast.success('Score removed')
      onUpdate()
    } else {
      toast.error('Failed to delete score')
    }
  }

  return (
    <div>
      {/* Add Score Form */}
      {showForm && (
        <form onSubmit={handleSubmit} className="bg-dark-700 rounded-xl p-4 mb-4 space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-white/50 text-xs mb-1.5">Stableford Score (1–45)</label>
              <input
                type="number"
                min={1}
                max={45}
                required
                className="input-dark py-2"
                placeholder="e.g. 36"
                value={form.score}
                onChange={e => setForm(p => ({ ...p, score: e.target.value }))}
              />
            </div>
            <div>
              <label className="block text-white/50 text-xs mb-1.5">Date Played</label>
              <input
                type="date"
                required
                max={new Date().toISOString().split('T')[0]}
                className="input-dark py-2"
                value={form.played_at}
                onChange={e => setForm(p => ({ ...p, played_at: e.target.value }))}
              />
            </div>
            <div>
              <label className="block text-white/50 text-xs mb-1.5">Course Name (optional)</label>
              <input
                type="text"
                className="input-dark py-2"
                placeholder="e.g. Wentworth"
                value={form.course_name}
                onChange={e => setForm(p => ({ ...p, course_name: e.target.value }))}
              />
            </div>
          </div>
          <div className="flex gap-2">
            <button type="submit" disabled={loading} className="btn-primary py-2 px-4 text-sm flex items-center gap-2">
              {loading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Plus className="w-3.5 h-3.5" />}
              {loading ? 'Saving...' : 'Save Score'}
            </button>
            <button type="button" onClick={() => setShowForm(false)} className="btn-secondary py-2 px-4 text-sm">
              Cancel
            </button>
          </div>
        </form>
      )}

      {/* Scores List */}
      {scores.length === 0 ? (
        <div className="text-center py-10">
          <Target className="w-10 h-10 text-white/10 mx-auto mb-3" />
          <p className="text-white/30 text-sm">No scores yet. Add your first round!</p>
        </div>
      ) : (
        <div className="space-y-2 mb-4">
          {scores.map((s, i) => (
            <div key={s.id} className="flex items-center gap-4 p-3 bg-dark-700 rounded-xl group">
              <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm flex-shrink-0 ${
                i === 0 ? 'bg-brand-500 text-dark-900' : 'bg-dark-600 text-white/70'
              }`}>
                {s.score}
              </div>
              <div className="flex-1 min-w-0">
                <div className="text-white text-sm font-medium truncate">
                  {s.course_name || 'Round played'}
                </div>
                <div className="text-white/30 text-xs">{formatDate(s.played_at)}</div>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-brand-400 font-bold">{s.score} pts</span>
                <button
                  onClick={() => handleDelete(s.id)}
                  className="text-white/20 hover:text-red-400 transition-colors opacity-0 group-hover:opacity-100"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add Button */}
      {!showForm && (
        <button onClick={() => setShowForm(true)} className="btn-secondary w-full flex items-center justify-center gap-2 py-2.5 text-sm">
          <Plus className="w-4 h-4" />
          {scores.length >= 5 ? 'Add Score (replaces oldest)' : `Add Score (${scores.length}/5)`}
        </button>
      )}

      {scores.length >= 5 && (
        <p className="text-white/25 text-xs text-center mt-2">
          Maximum 5 scores stored. A new score automatically replaces the oldest.
        </p>
      )}
    </div>
  )
}
