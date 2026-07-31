import Reveal from '../hooks/useScrollReveal'

const TESTIMONIALS = [
  {
    quote:
      '"I have owned nine watches. None of them have been opened as many times as my RWERS. My husband says the box on my dresser is worth more than the emerald on the dial — he is not wrong."',
    name: 'Isabelle M.',
    role: 'Founder, Maison Reverdy · Paris',
    piece: 'Étoile · Ref. 001',
  },
  {
    quote:
      '"A friend asked me where I got it. I told her the same place she would never find. That is the point of the maison."',
    name: 'Adaeze O.',
    role: 'Investor · Lagos',
    piece: 'Aurore · Ref. 007',
  },
  {
    quote:
      '"I commissioned a bespoke piece for our 10-year anniversary. The craftsman sent weekly photos of the emerald being set. My husband cried. I cried harder."',
    name: 'Sarah L.',
    role: 'Architect · New York',
    piece: 'Bespoke · Ref. 022',
  },
]

export default function Testimonials() {
  return (
    <section
      id="testimonials"
      className="relative py-28 lg:py-40 overflow-hidden"
    >
      <div className="pointer-events-none absolute -top-32 right-0 h-[500px] w-[500px] rounded-full bg-radial-emerald opacity-40 blur-3xl" />

      <div className="relative mx-auto max-w-7xl px-6 lg:px-10">
        <div className="text-center max-w-2xl mx-auto">
          <Reveal>
            <p className="text-[10px] uppercase tracking-ultra text-gold-200/80">
              — Words from our clients
            </p>
          </Reveal>
          <Reveal delay={0.1}>
            <h2 className="mt-6 font-playfair italic text-5xl lg:text-6xl text-diamond-100 leading-[1.05]">
              Women who don't ask<br />
              <span className="gold-text">for permission.</span>
            </h2>
          </Reveal>
        </div>

        <div className="mt-20 grid lg:grid-cols-3 gap-6 lg:gap-8">
          {TESTIMONIALS.map((t, i) => (
            <Reveal key={t.name} delay={i * 0.1}>
              <article className="group relative h-full rounded-3xl glass p-8 lg:p-10 transition-all duration-500 hover:-translate-y-2 hover:shadow-gold-soft gold-border">
                <span className="absolute -top-4 left-8 font-playfair italic text-7xl text-gold-200/40 group-hover:text-gold-100 transition-colors">
                  &ldquo;
                </span>

                <p className="mt-4 text-diamond-100 leading-relaxed">
                  {t.quote}
                </p>

                <div className="mt-8 pt-6 border-t border-gold-300/10">
                  <p className="font-playfair italic text-lg text-gold-100">
                    {t.name}
                  </p>
                  <p className="mt-1 text-xs text-diamond-100/60">
                    {t.role}
                  </p>
                  <p className="mt-3 text-[10px] uppercase tracking-ultra text-emerald-300/70">
                    {t.piece}
                  </p>
                </div>
              </article>
            </Reveal>
          ))}
        </div>

        <Reveal delay={0.4}>
          <div className="mt-24 flex flex-wrap items-center justify-center gap-x-12 gap-y-6">
            {[
              { v: '4.97 / 5', l: 'Client rating' },
              { v: '1,243', l: 'Pieces delivered' },
              { v: '88', l: 'Cities served' },
              { v: '0', l: 'Returns · ever' },
            ].map((s) => (
              <div key={s.l} className="text-center">
                <p className="font-playfair italic text-3xl lg:text-4xl gold-text">
                  {s.v}
                </p>
                <p className="mt-1 text-[10px] uppercase tracking-ultra text-diamond-100/60">
                  {s.l}
                </p>
              </div>
            ))}
          </div>
        </Reveal>
      </div>
    </section>
  )
}
