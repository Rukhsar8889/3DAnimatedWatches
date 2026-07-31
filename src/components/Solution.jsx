import Reveal from '../hooks/useScrollReveal'

const STATS = [
  { v: '0.02mm', l: 'Setting tolerance' },
  { v: '1 of 88', l: 'Numbered editions' },
  { v: '212 hr', l: 'Power reserve' },
  { v: 'Lifetime', l: 'Atelier warranty' },
]

export default function Solution() {
  return (
    <section
      id="craft"
      className="relative py-28 lg:py-40 overflow-hidden bg-gradient-to-b from-noir-900 via-emerald-900/40 to-noir-900"
    >
      <div className="pointer-events-none absolute -top-32 left-1/2 -translate-x-1/2 h-[600px] w-[900px] rounded-full bg-radial-emerald opacity-60 blur-3xl" />

      <div className="relative mx-auto max-w-7xl px-6 lg:px-10">
        <div className="text-center max-w-3xl mx-auto">
          <Reveal>
            <p className="text-[10px] uppercase tracking-ultra text-gold-200/80">
              — Introducing the maison
            </p>
          </Reveal>
          <Reveal delay={0.1}>
            <h2 className="mt-6 font-playfair italic text-5xl lg:text-7xl text-diamond-100 leading-[1.02]">
              One atelier.<br />
              <span className="gold-text">One master craftsman.</span><br />
              One woman at a time.
            </h2>
          </Reveal>
          <Reveal delay={0.2}>
            <p className="mt-8 text-diamond-100/85 leading-relaxed">
              Every RWERS is hand-finished by a single horologer whose
              signature is engraved on the case-back. We don\'t release in
              volume. We release when the piece is ready — and when there\'s a
              wrist that deserves it.
            </p>
          </Reveal>
        </div>

        {/* Stats */}
        <div className="mt-20 grid grid-cols-2 lg:grid-cols-4 gap-px bg-emerald-300/10 rounded-2xl overflow-hidden">
          {STATS.map((s, i) => (
            <Reveal key={s.l} delay={0.1 * i}>
              <div className="bg-noir-900 px-6 py-10 text-center h-full">
                <p className="font-playfair italic text-4xl lg:text-5xl gold-text">
                  {s.v}
                </p>
                <p className="mt-3 text-[10px] uppercase tracking-ultra text-diamond-100/60">
                  {s.l}
                </p>
              </div>
            </Reveal>
          ))}
        </div>

        {/* Pillars */}
        <div className="mt-24 grid md:grid-cols-3 gap-8">
          {[
            {
              t: 'Hand-set emeralds',
              d: 'Colombian Muzo origin, VVS clarity. Each stone is selected under 10× loupe and set by hand in solid 18k rose gold.',
            },
            {
              t: 'Swiss heart',
              d: 'Sellita SW200-1 automatic movement, decorated in our atelier with côtes de Genève and a custom gold rotor.',
            },
            {
              t: 'Made for her wrist',
              d: 'A 32mm case engineered to flatter. 9.4mm thin — slips under any cuff, never catches on silk.',
            },
          ].map((p, i) => (
            <Reveal key={p.t} delay={0.1 * i}>
              <div className="group relative h-full rounded-3xl glass p-8 emerald-border transition-all duration-500 hover:-translate-y-2 hover:shadow-gold-soft">
                <div className="absolute -top-5 left-8 h-10 w-10 grid place-items-center rounded-full bg-noir-900 border border-gold-300/40 font-playfair italic text-gold-100">
                  0{i + 1}
                </div>
                <h3 className="mt-6 text-xl text-diamond-100 tracking-wide">
                  {p.t}
                </h3>
                <p className="mt-4 text-sm text-diamond-100/75 leading-relaxed">
                  {p.d}
                </p>
                <div className="mt-8 h-px bg-gradient-to-r from-emerald-400/60 via-gold-300/30 to-transparent" />
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}
