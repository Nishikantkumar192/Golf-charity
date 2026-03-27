import type { Metadata } from 'next'
import { Playfair_Display, DM_Sans } from 'next/font/google'
import './globals.css'
import { Toaster } from 'sonner'

const playfair = Playfair_Display({
  subsets: ['latin'],
  variable: '--font-display',
  display: 'swap',
})

const dmSans = DM_Sans({
  subsets: ['latin'],
  variable: '--font-body',
  display: 'swap',
})

export const metadata: Metadata = {
  title: 'GolfGives — Play. Win. Give.',
  description: 'The golf subscription platform that combines performance tracking, monthly prize draws, and charitable giving.',
  keywords: 'golf, charity, subscription, prize draw, stableford',
  openGraph: {
    title: 'GolfGives — Play. Win. Give.',
    description: 'Golf subscription platform with monthly draws and charity giving',
    type: 'website',
  },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" className="scroll-smooth">
      <body className={`${playfair.variable} ${dmSans.variable} font-body antialiased`}>
        {children}
        <Toaster
          position="top-right"
          toastOptions={{
            style: {
              background: '#1a1a24',
              border: '1px solid rgba(34,197,94,0.2)',
              color: '#f0fdf4',
            },
          }}
        />
      </body>
    </html>
  )
}
