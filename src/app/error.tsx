'use client'

import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'

export default function Error({ error, reset }: { error: Error; reset: () => void }) {
  return (
    <div className="min-h-screen bg-dark-900 flex items-center justify-center px-6">
      <div className="text-center">
        <div className="font-display text-6xl font-bold text-red-400 mb-4">Oops</div>
        <h1 className="font-display text-2xl font-bold text-white mb-4">Something went wrong</h1>
        <p className="text-white/40 mb-8">{error.message || 'An unexpected error occurred.'}</p>
        <div className="flex gap-4 justify-center">
          <button onClick={reset} className="btn-primary">Try Again</button>
          <Link href="/" className="btn-secondary inline-flex items-center gap-2">
            <ArrowLeft className="w-4 h-4" />Home
          </Link>
        </div>
      </div>
    </div>
  )
}
