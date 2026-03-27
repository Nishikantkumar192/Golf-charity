import Link from 'next/link'
import { Heart, Trophy, Target, ArrowRight, Star, Users, DollarSign, Zap } from 'lucide-react'

export default function HomePage() {
  return (
    <main className="min-h-screen bg-dark-900 relative overflow-hidden">
      {/* Background effects */}
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-brand-500/10 rounded-full blur-3xl" />
        <div className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-gold-500/8 rounded-full blur-3xl" />
        <div className="absolute top-1/2 left-0 w-64 h-64 bg-brand-600/5 rounded-full blur-3xl" />
        <div className="absolute inset-0 bg-grid-pattern opacity-30" />
      </div>

      {/* Navigation */}
      <nav className="relative z-10 flex items-center justify-between px-6 md:px-12 py-6">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-brand-500 flex items-center justify-center">
            <Heart className="w-4 h-4 text-dark-900" fill="currentColor" />
          </div>
          <span className="font-display text-xl font-bold text-white">GolfGives</span>
        </div>
        <div className="hidden md:flex items-center gap-8 text-white/60 text-sm">
          <Link href="/charities" className="hover:text-white transition-colors">Charities</Link>
          <Link href="#how-it-works" className="hover:text-white transition-colors">How It Works</Link>
          <Link href="#prizes" className="hover:text-white transition-colors">Prizes</Link>
        </div>
        <div className="flex items-center gap-3">
          <Link href="/auth/login" className="text-white/70 hover:text-white text-sm transition-colors">
            Sign In
          </Link>
          <Link href="/auth/signup" className="btn-primary text-sm py-2.5 px-5">
            Get Started
          </Link>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative z-10 px-6 md:px-12 pt-16 pb-24 text-center">
        <div className="max-w-5xl mx-auto">
          <div className="inline-flex items-center gap-2 glass-green px-4 py-2 rounded-full text-brand-400 text-sm font-medium mb-8">
            <Heart className="w-4 h-4" fill="currentColor" />
            <span>Every swing supports a cause</span>
          </div>

          <h1 className="font-display text-5xl md:text-7xl lg:text-8xl font-bold text-white leading-tight mb-6">
            Play Golf.{' '}
            <span className="gradient-text">Win Big.</span>{' '}
            <br />
            Change{' '}
            <span className="relative">
              Lives
              <span className="absolute -bottom-2 left-0 right-0 h-1 bg-gradient-to-r from-brand-500 to-transparent rounded-full" />
            </span>
            .
          </h1>

          <p className="text-white/60 text-xl md:text-2xl max-w-3xl mx-auto leading-relaxed mb-12">
            The subscription platform that turns your golf scores into monthly prizes — while automatically donating to the charity closest to your heart.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link href="/auth/signup" className="btn-primary flex items-center gap-2 text-lg px-8 py-4 glow-green">
              Start Your Journey
              <ArrowRight className="w-5 h-5" />
            </Link>
            <Link href="#how-it-works" className="btn-secondary flex items-center gap-2 text-lg px-8 py-4">
              See How It Works
            </Link>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mt-20 max-w-3xl mx-auto">
            {[
              { label: 'Active Members', value: '2,400+', icon: Users },
              { label: 'Monthly Prize Pool', value: '£18,500', icon: Trophy },
              { label: 'Donated to Charity', value: '£240K+', icon: Heart },
              { label: 'Charities Supported', value: '12', icon: Star },
            ].map((stat) => (
              <div key={stat.label} className="card-dark text-center">
                <stat.icon className="w-6 h-6 text-brand-400 mx-auto mb-2" />
                <div className="font-display text-2xl font-bold text-white mb-1">{stat.value}</div>
                <div className="text-white/40 text-xs">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="relative z-10 px-6 md:px-12 py-24">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="font-display text-4xl md:text-5xl font-bold text-white mb-4">
              Simple as a birdie putt
            </h2>
            <p className="text-white/50 text-xl">Three steps to play, win, and give</p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                step: '01',
                title: 'Subscribe & Choose',
                description: 'Pick your plan — monthly or yearly. Then select the charity you want to support with every subscription payment.',
                icon: Heart,
                color: 'from-pink-500/20 to-rose-500/20',
                border: 'border-pink-500/20',
              },
              {
                step: '02',
                title: 'Enter Your Scores',
                description: 'After every round, log your Stableford score. We keep your best 5 scores on file — they are your draw entries.',
                icon: Target,
                color: 'from-brand-500/20 to-emerald-500/20',
                border: 'border-brand-500/20',
              },
              {
                step: '03',
                title: 'Win Every Month',
                description: 'Monthly draws match your scores against winning numbers. Match 3, 4, or all 5 to win your share of the prize pool.',
                icon: Trophy,
                color: 'from-gold-500/20 to-amber-500/20',
                border: 'border-gold-500/20',
              },
            ].map((item) => (
              <div key={item.step} className={`relative card-dark border ${item.border} bg-gradient-to-br ${item.color}`}>
                <div className="font-display text-6xl font-bold text-white/5 absolute top-4 right-6">{item.step}</div>
                <item.icon className="w-10 h-10 text-brand-400 mb-4" />
                <h3 className="font-display text-xl font-bold text-white mb-3">{item.title}</h3>
                <p className="text-white/50 leading-relaxed">{item.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Prize Section */}
      <section id="prizes" className="relative z-10 px-6 md:px-12 py-24">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="font-display text-4xl md:text-5xl font-bold text-white mb-4">
              The <span className="gradient-gold">Prize Pool</span>
            </h2>
            <p className="text-white/50 text-xl">Every subscription contributes to the monthly pot</p>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            {[
              { tier: '5-Number Match', share: '40%', prize: 'JACKPOT', description: 'Full jackpot — rolls over monthly if unclaimed', color: 'border-gold-500/40 bg-gold-500/5', textColor: 'text-gold-400', badge: 'JACKPOT' },
              { tier: '4-Number Match', share: '35%', prize: 'MAJOR WIN', description: 'Split equally among all 4-match winners', color: 'border-brand-500/40 bg-brand-500/5', textColor: 'text-brand-400', badge: 'WIN' },
              { tier: '3-Number Match', share: '25%', prize: 'REWARD', description: 'Split equally among all 3-match winners', color: 'border-white/10 bg-white/3', textColor: 'text-white/70', badge: 'WIN' },
            ].map((prize) => (
              <div key={prize.tier} className={`card-dark border ${prize.color} text-center`}>
                <div className={`text-4xl font-display font-bold ${prize.textColor} mb-2`}>{prize.share}</div>
                <div className="text-white/40 text-sm mb-4">of total pool</div>
                <div className={`font-display text-xl font-bold ${prize.textColor} mb-2`}>{prize.tier}</div>
                <p className="text-white/40 text-sm">{prize.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Charity Impact Section */}
      <section className="relative z-10 px-6 md:px-12 py-24">
        <div className="max-w-6xl mx-auto">
          <div className="glass-green rounded-3xl p-10 md:p-16 text-center">
            <Heart className="w-16 h-16 text-brand-400 mx-auto mb-6" fill="currentColor" />
            <h2 className="font-display text-4xl md:text-5xl font-bold text-white mb-4">
              Your game. Their future.
            </h2>
            <p className="text-white/60 text-xl max-w-2xl mx-auto mb-8">
              A minimum of 10% of every subscription automatically goes to your chosen charity. You can give even more if you want to.
            </p>
            <Link href="/charities" className="btn-primary inline-flex items-center gap-2">
              Explore Our Charities
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section className="relative z-10 px-6 md:px-12 py-24">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="font-display text-4xl md:text-5xl font-bold text-white mb-4">
            Simple pricing
          </h2>
          <p className="text-white/50 text-xl mb-12">Choose the plan that works for you</p>

          <div className="grid md:grid-cols-2 gap-8">
            {[
              {
                name: 'Monthly',
                price: '£19.99',
                period: '/month',
                features: ['Full platform access', 'Monthly draw entry', 'Score tracking', 'Charity contribution', 'Winner dashboard'],
                cta: 'Start Monthly',
                highlight: false,
              },
              {
                name: 'Yearly',
                price: '£179.99',
                period: '/year',
                save: 'Save £59.89',
                features: ['Everything in Monthly', 'Save 25% annually', 'Priority support', 'Early draw results', 'Annual charity report'],
                cta: 'Start Yearly',
                highlight: true,
              },
            ].map((plan) => (
              <div key={plan.name} className={`card-dark border ${plan.highlight ? 'border-brand-500/40 bg-brand-500/5' : 'border-white/10'} relative`}>
                {plan.highlight && (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-brand-500 text-dark-900 text-xs font-bold px-4 py-1 rounded-full">
                    BEST VALUE
                  </div>
                )}
                {plan.save && (
                  <div className="text-brand-400 text-sm font-medium mb-2">{plan.save}</div>
                )}
                <div className="font-display text-lg font-bold text-white mb-1">{plan.name}</div>
                <div className="flex items-baseline gap-1 mb-6">
                  <span className="font-display text-4xl font-bold text-white">{plan.price}</span>
                  <span className="text-white/40">{plan.period}</span>
                </div>
                <ul className="space-y-3 mb-8 text-left">
                  {plan.features.map((feature) => (
                    <li key={feature} className="flex items-center gap-2 text-white/70 text-sm">
                      <Zap className="w-4 h-4 text-brand-400 flex-shrink-0" />
                      {feature}
                    </li>
                  ))}
                </ul>
                <Link href="/auth/signup" className={`w-full flex items-center justify-center gap-2 py-3 rounded-xl font-semibold transition-all ${plan.highlight ? 'btn-primary' : 'btn-secondary'}`}>
                  {plan.cta}
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="relative z-10 px-6 md:px-12 py-24">
        <div className="max-w-3xl mx-auto text-center">
          <h2 className="font-display text-4xl md:text-5xl font-bold text-white mb-6">
            Ready to play with purpose?
          </h2>
          <p className="text-white/50 text-xl mb-10">
            Join thousands of golfers who are winning prizes and changing lives with every round.
          </p>
          <Link href="/auth/signup" className="btn-primary text-lg px-10 py-4 glow-green inline-flex items-center gap-2">
            Join GolfGives Today
            <ArrowRight className="w-5 h-5" />
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="relative z-10 border-t border-white/5 px-6 md:px-12 py-10">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded bg-brand-500 flex items-center justify-center">
              <Heart className="w-3 h-3 text-dark-900" fill="currentColor" />
            </div>
            <span className="font-display text-white font-bold">GolfGives</span>
          </div>
          <div className="text-white/30 text-sm">
            © 2026 GolfGives. Built with purpose.
          </div>
          <div className="flex items-center gap-6 text-white/40 text-sm">
            <Link href="/charities" className="hover:text-white transition-colors">Charities</Link>
            <Link href="/auth/login" className="hover:text-white transition-colors">Sign In</Link>
            <Link href="/auth/signup" className="hover:text-white transition-colors">Sign Up</Link>
          </div>
        </div>
      </footer>
    </main>
  )
}
