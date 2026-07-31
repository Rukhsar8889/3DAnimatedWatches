import { useRef } from 'react'
import { usePage } from '../../context/PageContext'

/* Editorial hero copy, brand mark, primary CTA, and meta strip.
 * No transforms applied to the watch layer; everything is overlaid
 * via z-stack. The text is rendered last so entrance staggering
 * applies cleanly. */
export default function HeroContent({ onHover }) {
  const { navigate } = usePage()
  const buttonRef = useRef(null)

  return (
    <div className="relative z-50 mx-auto flex h-full w-full max-w-[1440px] flex-col justify-end px-6 pb-14 pt-32 sm:px-10 sm:pb-20 lg:px-16 lg:pb-28 lg:pt-40">
      <div className="max-w-2xl">
        <p className="hero-kicker text-[10px] uppercase tracking-[0.42em] text-gold-200/85">
          RWERS · Maison de Horlogerie
        </p>
        <h1 className="hero-title mt-5 font-playfair text-5xl leading-[0.95] text-diamond-100 text-shadow-strong sm:text-7xl lg:text-[7rem]">
          Time, cut in <span className="gold-text italic">light.</span>
        </h1>
        <p className="hero-copy mt-6 max-w-md text-sm leading-7 text-diamond-100/70 sm:text-base sm:leading-8">
          A quiet study in sapphire, emerald and rose gold. Crafted for the moments that deserve to last beyond the hour.
        </p>
        <div className="hero-actions mt-9 flex flex-wrap items-center gap-4">
          <button
            ref={buttonRef}
            type="button"
            onClick={() => navigate('/shop')}
            onPointerEnter={() => onHover?.(true)}
            onPointerLeave={() => onHover?.(false)}
            className="rounded-full bg-gold-shine px-7 py-3.5 text-[10px] font-semibold uppercase tracking-[0.28em] text-noir-900 shadow-gold-glow transition-transform duration-300 hover:-translate-y-0.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-gold-100 focus-visible:ring-offset-2 focus-visible:ring-offset-noir-900"
          >
            Discover the collection
          </button>
          <a
            href="#collection"
            onPointerEnter={() => onHover?.(true)}
            onPointerLeave={() => onHover?.(false)}
            className="rounded-full border border-diamond-100/30 px-7 py-3.5 text-[10px] uppercase tracking-[0.28em] text-diamond-100/85 transition-colors hover:border-gold-200/70 hover:text-gold-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-gold-100"
          >
            The maison
          </a>
        </div>
      </div>

      <div className="hero-meta mt-16 flex items-end justify-between border-t border-diamond-100/15 pt-5 text-[9px] uppercase tracking-[0.3em] text-diamond-100/50 sm:mt-24">
        <span>Étoile No. 01</span>
        <span className="hidden sm:inline">Swiss movement · Sapphire crystal · Limited edition</span>
        <span className="text-gold-200/80">Scroll to explore ↓</span>
      </div>
    </div>
  )
}
