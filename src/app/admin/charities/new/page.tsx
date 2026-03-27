'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { toast } from 'sonner'
import { Loader2, ArrowLeft } from 'lucide-react'
import Link from 'next/link'

export default function AddCharityPage() {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [form, setForm] = useState({
    name: '',
    short_description: '',
    description: '',
    category: '',
    website_url: '',
    image_url: '',
    is_featured: false,
  })

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    try {
      const res = await fetch('/api/charities', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...form, is_active: true }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error)
      toast.success('Charity added successfully!')
      router.push('/admin')
    } catch (err: any) {
      toast.error(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-dark-900 px-6 py-10">
      <div className="max-w-2xl mx-auto">
        <Link href="/admin" className="flex items-center gap-2 text-white/50 hover:text-white mb-8 transition-colors text-sm">
          <ArrowLeft className="w-4 h-4" /> Back to Admin
        </Link>

        <h1 className="font-display text-3xl font-bold text-white mb-8">Add New Charity</h1>

        <div className="card-dark">
          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div>
                <label className="block text-white/60 text-sm mb-1.5">Charity Name *</label>
                <input type="text" required className="input-dark" value={form.name}
                  onChange={e => setForm(p => ({ ...p, name: e.target.value }))} />
              </div>
              <div>
                <label className="block text-white/60 text-sm mb-1.5">Category *</label>
                <input type="text" required className="input-dark" placeholder="e.g. Health & Medical"
                  value={form.category} onChange={e => setForm(p => ({ ...p, category: e.target.value }))} />
              </div>
            </div>

            <div>
              <label className="block text-white/60 text-sm mb-1.5">Short Description *</label>
              <input type="text" required maxLength={200} className="input-dark"
                placeholder="One sentence summary (max 200 chars)"
                value={form.short_description} onChange={e => setForm(p => ({ ...p, short_description: e.target.value }))} />
            </div>

            <div>
              <label className="block text-white/60 text-sm mb-1.5">Full Description *</label>
              <textarea required rows={5} className="input-dark resize-none"
                placeholder="Full description of the charity..."
                value={form.description} onChange={e => setForm(p => ({ ...p, description: e.target.value }))} />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div>
                <label className="block text-white/60 text-sm mb-1.5">Website URL</label>
                <input type="url" className="input-dark" placeholder="https://..."
                  value={form.website_url} onChange={e => setForm(p => ({ ...p, website_url: e.target.value }))} />
              </div>
              <div>
                <label className="block text-white/60 text-sm mb-1.5">Image URL</label>
                <input type="url" className="input-dark" placeholder="https://..."
                  value={form.image_url} onChange={e => setForm(p => ({ ...p, image_url: e.target.value }))} />
              </div>
            </div>

            <div className="flex items-center gap-3">
              <input
                type="checkbox"
                id="featured"
                checked={form.is_featured}
                onChange={e => setForm(p => ({ ...p, is_featured: e.target.checked }))}
                className="w-4 h-4 accent-brand-500"
              />
              <label htmlFor="featured" className="text-white/70 text-sm cursor-pointer">
                Feature this charity on the homepage
              </label>
            </div>

            <div className="flex gap-3 pt-2">
              <button type="submit" disabled={loading} className="btn-primary flex items-center gap-2 py-3">
                {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
                {loading ? 'Adding...' : 'Add Charity'}
              </button>
              <Link href="/admin" className="btn-secondary py-3 px-5">Cancel</Link>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}
