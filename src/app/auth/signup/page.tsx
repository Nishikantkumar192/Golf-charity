'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { Heart, Eye, EyeOff, Loader2, Check } from 'lucide-react'
import { toast } from 'sonner'

interface Charity {
  id: string
  name: string
  short_description: string
  category: string
}

export default function SignupPage() {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [charities, setCharities] = useState<Charity[]>([])
  const [step, setStep] = useState(1)
  const [form, setForm] = useState({
    email: '',
    password: '',
    full_name: '',
    phone: '',
    charity_id: '',
    charity_percentage: 10,
    plan_type: 'monthly',
  })

  useEffect(() => {
    fetch('/api/charities').then(r => r.json()).then(d => setCharities(d.data || []))
  }, [])

  const handleNext = (e: React.FormEvent) => {
    e.preventDefault()
    setStep(2)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    try {
      const res = await fetch('/api/auth/signup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Signup failed')
      toast.success('Account created! Welcome to GolfGives.')
      router.push('/dashboard')
    } catch (err: any) {
      toast.error(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-dark-900 flex items-center justify-center px-4 py-12 relative">
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-1/4 right-1/4 w-96 h-96 bg-brand-500/8 rounded-full blur-3xl" />
      </div>

      <div className="w-full max-w-lg relative z-10">
        <div className="text-center mb-8">
          <Link href="/" className="inline-flex items-center gap-2 mb-4">
            <div className="w-10 h-10 rounded-xl bg-brand-500 flex items-center justify-center">
              <Heart className="w-5 h-5 text-dark-900" fill="currentColor" />
            </div>
            <span className="font-display text-2xl font-bold text-white">GolfGives</span>
          </Link>
          <h1 className="font-display text-3xl font-bold text-white">Create your account</h1>
          <p className="text-white/40 mt-2">Join thousands of golfers making a difference</p>
        </div>

        {/* Step indicators */}
        <div className="flex items-center justify-center gap-4 mb-8">
          {[1, 2].map(s => (
            <div key={s} className="flex items-center gap-2">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold transition-all ${step >= s ? 'bg-brand-500 text-dark-900' : 'bg-white/10 text-white/40'}`}>
                {step > s ? <Check className="w-4 h-4" /> : s}
              </div>
              <span className={`text-sm ${step >= s ? 'text-white' : 'text-white/30'}`}>
                {s === 1 ? 'Your Details' : 'Plan & Charity'}
              </span>
            </div>
          ))}
        </div>

        <div className="card-dark">
          {step === 1 && (
            <form onSubmit={handleNext} className="space-y-5">
              <div className="grid grid-cols-1 gap-5">
                <div>
                  <label className="block text-white/70 text-sm font-medium mb-2">Full Name</label>
                  <input type="text" required className="input-dark" placeholder="John Smith"
                    value={form.full_name} onChange={e => setForm(p => ({ ...p, full_name: e.target.value }))} />
                </div>
                <div>
                  <label className="block text-white/70 text-sm font-medium mb-2">Email Address</label>
                  <input type="email" required className="input-dark" placeholder="john@example.com"
                    value={form.email} onChange={e => setForm(p => ({ ...p, email: e.target.value }))} />
                </div>
                <div>
                  <label className="block text-white/70 text-sm font-medium mb-2">Phone (optional)</label>
                  <input type="tel" className="input-dark" placeholder="+44 7700 900000"
                    value={form.phone} onChange={e => setForm(p => ({ ...p, phone: e.target.value }))} />
                </div>
                <div>
                  <label className="block text-white/70 text-sm font-medium mb-2">Password</label>
                  <div className="relative">
                    <input type={showPassword ? 'text' : 'password'} required minLength={8} className="input-dark pr-12"
                      placeholder="Min. 8 characters"
                      value={form.password} onChange={e => setForm(p => ({ ...p, password: e.target.value }))} />
                    <button type="button" onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-4 top-1/2 -translate-y-1/2 text-white/30 hover:text-white/60 transition-colors">
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>
              </div>
              <button type="submit" className="btn-primary w-full py-3.5">Continue</button>
            </form>
          )}

          {step === 2 && (
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Plan Selection */}
              <div>
                <label className="block text-white/70 text-sm font-medium mb-3">Choose Your Plan</label>
                <div className="grid grid-cols-2 gap-3">
                  {[
                    { value: 'monthly', label: 'Monthly', price: '£19.99/mo' },
                    { value: 'yearly', label: 'Yearly', price: '£179.99/yr', save: 'Save 25%' },
                  ].map(plan => (
                    <button key={plan.value} type="button"
                      onClick={() => setForm(p => ({ ...p, plan_type: plan.value }))}
                      className={`p-4 rounded-xl border text-left transition-all ${form.plan_type === plan.value ? 'border-brand-500/60 bg-brand-500/10' : 'border-white/10 hover:border-white/20'}`}>
                      <div className="font-medium text-white text-sm">{plan.label}</div>
                      <div className="text-brand-400 font-bold">{plan.price}</div>
                      {plan.save && <div className="text-gold-400 text-xs mt-1">{plan.save}</div>}
                    </button>
                  ))}
                </div>
              </div>

              {/* Charity Selection */}
              <div>
                <label className="block text-white/70 text-sm font-medium mb-3">Choose Your Charity</label>
                <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                  {charities.map(c => (
                    <button key={c.id} type="button"
                      onClick={() => setForm(p => ({ ...p, charity_id: c.id }))}
                      className={`w-full p-3 rounded-xl border text-left transition-all ${form.charity_id === c.id ? 'border-brand-500/60 bg-brand-500/10' : 'border-white/10 hover:border-white/20'}`}>
                      <div className="flex items-center justify-between">
                        <div>
                          <div className="font-medium text-white text-sm">{c.name}</div>
                          <div className="text-white/40 text-xs">{c.short_description}</div>
                        </div>
                        {form.charity_id === c.id && <Check className="w-4 h-4 text-brand-400 flex-shrink-0" />}
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Charity Percentage */}
              <div>
                <label className="block text-white/70 text-sm font-medium mb-2">
                  Charity Contribution: <span className="text-brand-400 font-bold">{form.charity_percentage}%</span>
                </label>
                <input type="range" min={10} max={50} step={5} value={form.charity_percentage}
                  onChange={e => setForm(p => ({ ...p, charity_percentage: parseInt(e.target.value) }))}
                  className="w-full accent-brand-500" />
                <div className="flex justify-between text-white/30 text-xs mt-1">
                  <span>10% (min)</span><span>50%</span>
                </div>
              </div>

              <div className="flex gap-3">
                <button type="button" onClick={() => setStep(1)} className="btn-secondary flex-1 py-3">Back</button>
                <button type="submit" disabled={loading || !form.charity_id} className="btn-primary flex-1 py-3 flex items-center justify-center gap-2 disabled:opacity-50">
                  {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
                  {loading ? 'Creating...' : 'Create Account'}
                </button>
              </div>
            </form>
          )}

          <div className="mt-6 text-center">
            <p className="text-white/40 text-sm">
              Already have an account?{' '}
              <Link href="/auth/login" className="text-brand-400 hover:text-brand-300 font-medium transition-colors">Sign in</Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
