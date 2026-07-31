import Reveal from '../hooks/useScrollReveal'

const PROBLEMS = [
  {
    n: '01',
    title: 'The ordinary watch',
    body:
      'Mass-produced pieces stamped out by the thousand. Every boardroom, every gala, the same logo on the same wrist. You stop being seen — you start being background.',
  },
  {
    n: '02',
    title: 'The cheap "luxury" trap',
    body:
      'Glass stones that cloud in months. Plating that peels by the second summer. You paid for the engraving on the dial, and got nothing on the wrist.',
  },
  {
    n: '03',
    title: 'The 5-year regret',
    body:
      'You wear it less each year. It sits in a drawer next to the receipts. A purchase you can\'t return, can\'t wear, can\'t forget.',
  },
]

export default function Problem() {
  return (
    <section className="relative py-28 lg:py-40 overflow-hidden">
      <div className="pointer-events-none absolute inset-0 bg-emerald-grain opacity-50" />

      <div className="relative mx-auto max-w-7xl px-6 lg:px-10">
        <div className="grid lg:grid-cols-12 gap-12 lg:gap-20">
          <div className="lg:col-span-5 lg:sticky lg:top-32 self-start">
            <Reveal>
              <p className="text-[10px] uppercase tracking-ultra text-gold-200/80">
                — The truth nobody tells you
              </p>
            </Reveal>
            <Reveal delay={0.1}>
              <h2 className="mt-6 font-playfair italic text-4xl lg:text-6xl text-diamond-100 leading-[1.05]">
                You already own <span className="gold-text">three watches.</span>
                <br />
                None of them feel like yours.
              </h2>
            </Reveal>
            <Reveal delay={0.2}>
              <p className="mt-6 max-w-md text-diamond-100/75 leading-relaxed">
                A woman of taste can tell in three seconds whether a piece was
                chosen or inherited-by-default. Here is what the industry
                doesn\'t want you to notice.
              </p>
            </Reveal>
          </div>

          <div className="lg:col-span-7 space-y-10 lg:space-y-14">
            {PROBLEMS.map((p, i) => (
              <Reveal key={p.n} delay={i * 0.1}>
                <article className="group relative grid grid-cols-[auto,1fr] gap-6 lg:gap-10 pb-10 border-b border-gold-300/10 last:border-b-0">
                  <span className="font-playfair italic text-5xl lg:text-7xl text-emerald-300/50 group-hover:text-emerald-300 transition-colors">
                    {p.n}
                  </span>
                  <div>
                    <h3 className="text-2xl lg:text-3xl text-diamond-100 font-light tracking-wide">
                      {p.title}
                    </h3>
                    <p className="mt-4 text-diamond-100/75 leading-relaxed max-w-xl">
                      {p.body}
                    </p>
                  </div>
                </article>
              </Reveal>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
