import { useState } from 'react'
import Reveal from '../hooks/useScrollReveal'

export default function CTA() {
  const [email, setEmail] = useState('')
  const [sent, setSent] = useState(false)

  const submit = (e) => {
    e.preventDefault()
    if (!email.includes('@')) return
    setSent(true)
  }

  return (
    <section
      id="cta"
      className="relative py-32 lg:py-48 overflow-hidden bg-gradient-to-b from-noir-900 to-emerald-900/50"
    >
      {/* Soft radial emerald glow as ambient backdrop */}
      <div className="pointer-events-none absolute inset-0 grid place-items-center -z-10">
        <div className="h-[800px] w-[800px] rounded-full bg-radial-emerald opacity-50 blur-3xl" />
      </div>

      <div className="relative mx-auto max-w-4xl px-6 lg:px-10 text-center">
        <Reveal>
          <p className="text-[10px] uppercase tracking-ultra text-gold-200/80">
            — The next release
          </p>
        </Reveal>
        <Reveal delay={0.1}>
          <h2 className="mt-6 font-playfair italic text-5xl lg:text-8xl text-diamond-100 leading-[1.0] text-shadow-strong">
            The 2026 Atelier release<br />
            <span className="gold-text">opens in 14 days.</span>
          </h2>
        </Reveal>
        <Reveal delay={0.2}>
          <p className="mt-8 text-lg lg:text-xl text-diamond-100/85 leading-relaxed max-w-2xl mx-auto">
            88 numbered pieces. 88 wrists. Join the private list to see the
            collection first and choose your number before the maison opens
            to the public.
          </p>
        </Reveal>

        <Reveal delay={0.3}>
          <form
            onSubmit={submit}
            className="mt-12 mx-auto max-w-xl flex flex-col sm:flex-row gap-3"
          >
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="your.email@private.com"
              className="flex-1 rounded-full bg-noir-900/80 border border-gold-300/20 px-6 py-4 text-sm text-diamond-100 placeholder:text-diamond-100/40 focus:outline-none focus:border-gold-300/60 focus:ring-2 focus:ring-gold-300/20 transition-all"
            />
            <button
              type="submit"
              className="group inline-flex items-center justify-center gap-3 rounded-full bg-gold-shine bg-[length:200%_auto] px-7 py-4 text-xs font-semibold uppercase tracking-widest text-noir-900 shadow-gold-glow transition-all hover:bg-[position:100%_0]"
            >
              {sent ? 'You\'re on the list' : 'Reserve my number'}
              <span className="transition-transform group-hover:translate-x-1">→</span>
            </button>
          </form>
        </Reveal>

        <Reveal delay={0.4}>
          <p className="mt-6 text-[10px] uppercase tracking-ultra text-diamond-100/40">
            No spam. Unsubscribe with one click. We never share your address.
          </p>
        </Reveal>

        <Reveal delay={0.5}>
          <div className="mt-20 flex flex-wrap items-center justify-center gap-8 text-sm">
            <a
              href="mailto:atelier@rwers.com"
              className="group flex items-center gap-3 text-diamond-100/85 hover:text-gold-100 transition-colors"
            >
              <span className="grid h-10 w-10 place-items-center rounded-full border border-gold-300/30">
                ✉
              </span>
              atelier@rwers.com
            </a>
            <a
              href="tel:+41223456789"
              className="group flex items-center gap-3 text-diamond-100/85 hover:text-gold-100 transition-colors"
            >
              <span className="grid h-10 w-10 place-items-center rounded-full border border-gold-300/30">
                ☏
              </span>
              +41 22 345 67 89
            </a>
          </div>
        </Reveal>
      </div>
    </section>
  )
}
