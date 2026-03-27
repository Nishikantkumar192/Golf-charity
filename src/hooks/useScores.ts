'use client'

import { useState, useEffect, useCallback } from 'react'
import { toast } from 'sonner'

interface GolfScore {
  id: string
  score: number
  played_at: string
  course_name?: string
  notes?: string
  created_at: string
}

export function useScores() {
  const [scores, setScores] = useState<GolfScore[]>([])
  const [loading, setLoading] = useState(true)

  const fetchScores = useCallback(async () => {
    setLoading(true)
    try {
      const res = await fetch('/api/scores')
      const data = await res.json()
      setScores(data.data || [])
    } catch {
      toast.error('Failed to load scores')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { fetchScores() }, [fetchScores])

  const addScore = async (score: number, played_at: string, course_name?: string, notes?: string) => {
    const res = await fetch('/api/scores', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ score, played_at, course_name, notes }),
    })
    const data = await res.json()
    if (!res.ok) throw new Error(data.error)
    await fetchScores()
    return data.data
  }

  const deleteScore = async (id: string) => {
    const res = await fetch(`/api/scores?id=${id}`, { method: 'DELETE' })
    if (!res.ok) {
      const data = await res.json()
      throw new Error(data.error)
    }
    await fetchScores()
  }

  const averageScore = scores.length > 0
    ? Math.round(scores.reduce((s, sc) => s + sc.score, 0) / scores.length)
    : 0

  return { scores, loading, addScore, deleteScore, refetch: fetchScores, averageScore }
}
