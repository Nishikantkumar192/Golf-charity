'use client'

import { useState } from 'react'
import { toast } from 'sonner'
import { Loader2, Save } from 'lucide-react'

interface SettingsPanelProps {
  user: {
    full_name: string
    email: string
    phone?: string
    handicap?: number
  }
  onUpdate: () => void
}

export function SettingsPanel({ user, onUpdate }: SettingsPanelProps) {
  const [loading, setLoading] = useState(false)
  const [pwLoading, setPwLoading] = useState(false)
  const [profile, setProfile] = useState({
    full_name: user.full_name || '',
    phone: user.phone || '',
    handicap: user.handicap?.toString() || '',
  })
  const [passwords, setPasswords] = useState({
    current_password: '',
    new_password: '',
    confirm_password: '',
  })

  const handleProfileSave = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    try {
      const res = await fetch('/api/profile', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...profile,
          handicap: profile.handicap ? parseFloat(profile.handicap) : null,
        }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error)
      toast.success('Profile updated!')
      onUpdate()
    } catch (err: any) {
      toast.error(err.message)
    } finally {
      setLoading(false)
    }
  }

  const handlePasswordSave = async (e: React.FormEvent) => {
    e.preventDefault()
    if (passwords.new_password !== passwords.confirm_password) {
      toast.error('New passwords do not match')
      return
    }
    if (passwords.new_password.length < 8) {
      toast.error('Password must be at least 8 characters')
      return
    }
    setPwLoading(true)
    try {
      const res = await fetch('/api/profile', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          current_password: passwords.current_password,
          new_password: passwords.new_password,
        }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error)
      toast.success('Password changed successfully!')
      setPasswords({ current_password: '', new_password: '', confirm_password: '' })
    } catch (err: any) {
      toast.error(err.message)
    } finally {
      setPwLoading(false)
    }
  }

  return (
    <div className="space-y-6">
      {/* Profile */}
      <div className="card-dark">
        <h3 className="font-display text-xl font-bold text-white mb-5">Profile Settings</h3>
        <form onSubmit={handleProfileSave} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-white/60 text-sm mb-1.5">Full Name</label>
              <input type="text" className="input-dark" value={profile.full_name}
                onChange={e => setProfile(p => ({ ...p, full_name: e.target.value }))} />
            </div>
            <div>
              <label className="block text-white/60 text-sm mb-1.5">Phone</label>
              <input type="tel" className="input-dark" value={profile.phone}
                onChange={e => setProfile(p => ({ ...p, phone: e.target.value }))} />
            </div>
            <div>
              <label className="block text-white/60 text-sm mb-1.5">Email (read-only)</label>
              <input type="email" className="input-dark opacity-50" value={user.email} readOnly />
            </div>
            <div>
              <label className="block text-white/60 text-sm mb-1.5">Handicap</label>
              <input type="number" step="0.1" min="-10" max="54" className="input-dark" value={profile.handicap}
                onChange={e => setProfile(p => ({ ...p, handicap: e.target.value }))} placeholder="e.g. 12.4" />
            </div>
          </div>
          <button type="submit" disabled={loading} className="btn-primary flex items-center gap-2 py-2.5">
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
            {loading ? 'Saving...' : 'Save Profile'}
          </button>
        </form>
      </div>

      {/* Password */}
      <div className="card-dark">
        <h3 className="font-display text-xl font-bold text-white mb-5">Change Password</h3>
        <form onSubmit={handlePasswordSave} className="space-y-4 max-w-md">
          {[
            { label: 'Current Password', key: 'current_password' },
            { label: 'New Password', key: 'new_password' },
            { label: 'Confirm New Password', key: 'confirm_password' },
          ].map(field => (
            <div key={field.key}>
              <label className="block text-white/60 text-sm mb-1.5">{field.label}</label>
              <input
                type="password"
                className="input-dark"
                value={passwords[field.key as keyof typeof passwords]}
                onChange={e => setPasswords(p => ({ ...p, [field.key]: e.target.value }))}
                minLength={field.key !== 'current_password' ? 8 : undefined}
              />
            </div>
          ))}
          <button type="submit" disabled={pwLoading} className="btn-secondary flex items-center gap-2 py-2.5">
            {pwLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
            {pwLoading ? 'Updating...' : 'Update Password'}
          </button>
        </form>
      </div>
    </div>
  )
}
