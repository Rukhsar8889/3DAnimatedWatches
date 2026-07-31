import Reveal from '../hooks/useScrollReveal'

const TIERS = [
  {
    name: 'Heritage',
    price: '$12,800',
    period: 'one-time',
    pitch: 'Begin the maison.',
    features: [
      'Choice of 3 dial colors',
      '0.45ct emerald crown',
      '32mm rose-gold case',
      'Lifetime warranty',
      'Insured delivery',
    ],
    cta: 'Start with Heritage',
    featured: false,
  },
  {
    name: 'Atelier',
    price: '$22,400',
    period: 'one-time',
    pitch: 'Where most clients land.',
    features: [
      'Mother-of-pearl dial',
      '2.40ct hand-set emeralds',
      '32mm rose-gold case',
      'Bespoke engraving',
      'Annual servicing included',
      'Geneva atelier visit',
    ],
    cta: 'Choose Atelier',
    featured: true,
  },
  {
    name: 'Maison Privée',
    price: 'From $68,000',
    period: 'commission',
    pitch: 'For the woman who waits for nothing.',
    features: [
      'Fully bespoke design',
      'Choose your own emeralds',
      'Named after you',
      'Lifetime buyback guarantee',
      'Private viewing suite',
      'Geneva weekend hosted',
    ],
    cta: 'Request a private call',
    featured: false,
  },
]

export default function Tiers() {
  return (
    <section className="relative py-28 lg:py-40 overflow-hidden bg-gradient-to-b from-noir-900 via-emerald-900/30 to-noir-900">
      <div className="pointer-events-none absolute inset-0 bg-emerald-grain opacity-30" />

      <div className="relative mx-auto max-w-7xl px-6 lg:px-10">
        <div className="text-center max-w-2xl mx-auto">
          <Reveal>
            <p className="text-[10px] uppercase tracking-ultra text-gold-200/80">
              — Three ways in
            </p>
          </Reveal>
          <Reveal delay={0.1}>
            <h2 className="mt-6 font-playfair italic text-5xl lg:text-6xl text-diamond-100 leading-[1.05]">
              Pick the door you<br />
              <span className="gold-text">want to open.</span>
            </h2>
          </Reveal>
          <Reveal delay={0.2}>
            <p className="mt-6 text-diamond-100/80 leading-relaxed">
              Every tier ships in 14 days. Every tier includes the same
              white-glove service. The only difference is how much of our
              craftsman\'s year you want to claim.
            </p>
          </Reveal>
        </div>

        <div className="mt-20 grid lg:grid-cols-3 gap-6 lg:gap-8">
          {TIERS.map((t, i) => (
            <Reveal key={t.name} delay={i * 0.1}>
              <article
                className={`group relative h-full rounded-3xl p-10 transition-all duration-500 hover:-translate-y-2 ${
                  t.featured
                    ? 'bg-gradient-to-b from-gold-300/20 via-emerald-900/40 to-noir-800 border border-gold-300/50 shadow-gold-glow'
                    : 'glass emerald-border'
                }`}
              >
                {t.featured && (
                  <div className="absolute -top-4 left-1/2 -translate-x-1/2 px-4 py-1 rounded-full bg-gold-shine text-[10px] uppercase tracking-ultra text-noir-900 font-semibold shadow-gold-soft">
                    Most chosen
                  </div>
                )}

                <p className="text-[10px] uppercase tracking-ultra text-gold-200/80">
                  {t.name}
                </p>
                <p className="mt-2 font-playfair italic text-diamond-100 text-lg">
                  {t.pitch}
                </p>

                <div className="mt-8 pb-8 border-b border-gold-300/10">
                  <span className="font-playfair italic text-5xl lg:text-6xl gold-text">
                    {t.price}
                  </span>
                  <span className="ml-2 text-xs uppercase tracking-widest text-diamond-100/60">
                    {t.period}
                  </span>
                </div>

                <ul className="mt-8 space-y-3">
                  {t.features.map((f) => (
                    <li
                      key={f}
                      className="flex items-start gap-3 text-sm text-diamond-100/85"
                    >
                      <span className="mt-1 text-emerald-300">✦</span>
                      {f}
                    </li>
                  ))}
                </ul>

                <a
                  href="#cta"
                  className={`mt-10 inline-flex w-full items-center justify-center gap-2 rounded-full px-6 py-4 text-xs font-semibold uppercase tracking-widest transition-all ${
                    t.featured
                      ? 'bg-gold-shine text-noir-900 shadow-gold-soft hover:shadow-gold-glow'
                      : 'border border-gold-300/40 text-gold-100 hover:bg-gold-300/10'
                  }`}
                >
                  {t.cta}
                  <span className="transition-transform group-hover:translate-x-1">
                    →
                  </span>
                </a>
              </article>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}
