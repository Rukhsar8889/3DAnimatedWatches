import Reveal from '../hooks/useScrollReveal'
import WatchGraphic from './WatchGraphic'

const PRESS = [
  'Vogue',
  'Harper\'s Bazaar',
  'ELLE',
  'Forbes',
  'Vanity Fair',
  'W Magazine',
  'Robb Report',
  'Town & Country',
]

export default function Press() {
  return (
    <section className="relative border-y border-gold-300/10 bg-noir-800/60 backdrop-blur-sm py-10 overflow-hidden">
      {/* Floating diamond watch accent — small, decorative, low-opacity */}
      <div className="pointer-events-none absolute inset-0 grid place-items-center opacity-[0.06]">
        <WatchGraphic size={180} withSparkles={false} rotate={false} />
      </div>

      <div className="relative mx-auto max-w-7xl px-6 lg:px-10">
        <Reveal>
          <p className="text-center text-[10px] uppercase tracking-ultra text-diamond-100/50">
            As featured in
          </p>
        </Reveal>

        <div className="mt-8 relative overflow-hidden">
          <div className="pointer-events-none absolute inset-y-0 left-0 w-24 bg-gradient-to-r from-noir-900 to-transparent z-10" />
          <div className="pointer-events-none absolute inset-y-0 right-0 w-24 bg-gradient-to-l from-noir-900 to-transparent z-10" />
          <div className="flex animate-marquee gap-16 whitespace-nowrap">
            {[...PRESS, ...PRESS].map((p, i) => (
              <span
                key={`${p}-${i}`}
                className="font-playfair italic text-2xl lg:text-3xl text-diamond-100/40 hover:text-gold-100 transition-colors"
              >
                {p}
                <span className="mx-8 text-emerald-300/40">✦</span>
              </span>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
