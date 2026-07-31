import { useEffect, useState } from 'react'
import Reveal from '../hooks/useScrollReveal'

/* Drop your product photos into /public/assets/ — they're loaded automatically.
 * Missing files render a graceful emerald placeholder. */
const CATEGORIES = [
  {
    id: 'noir',
    label: ['Noir', 'Onyx'],
    image: '/assets/category-noir.jpg',
    filter: 'contrast-110',
  },
  {
    id: 'or',
    label: ['Or', 'Rose Gold'],
    image: '/assets/category-or.jpg',
    filter: 'contrast-105 saturate-110',
  },
  {
    id: 'all',
    label: ['All', 'Watches'],
    image: '/assets/category-all.jpg',
    filter: 'contrast-105',
  },
]

function useImg(src) {
  const [ok, setOk] = useState(false)
  useEffect(() => {
    if (!src) { setOk(false); return }
    const img = new Image()
    img.onload  = () => setOk(true)
    img.onerror = () => setOk(false)
    img.src = src
  }, [src])
  return ok
}

function CategoryPhoto({ src, alt, filter }) {
  const ok = useImg(src)
  if (!ok) {
    /* Placeholder: emerald gradient + subtle watch silhouette */
    return (
      <div
        className={`absolute inset-0 bg-gradient-to-br from-emerald-900 via-noir-800 to-noir-900 ${filter || ''}`}
      >
        <div className="absolute inset-0 grid place-items-center opacity-25">
          <svg viewBox="0 0 100 100" className="w-1/2 h-1/2">
            <circle cx="50" cy="50" r="34" fill="none" stroke="#D4AF7A" strokeWidth="2.5" />
            <circle cx="50" cy="50" r="28" fill="none" stroke="#D4AF7A" strokeWidth="1" opacity="0.6" />
            <line x1="50" y1="50" x2="50" y2="30" stroke="#D4AF7A" strokeWidth="2" strokeLinecap="round" />
            <line x1="50" y1="50" x2="64" y2="56" stroke="#D4AF7A" strokeWidth="2" strokeLinecap="round" />
            <circle cx="50" cy="50" r="2" fill="#D4AF7A" />
          </svg>
        </div>
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-noir-900/40" />
      </div>
    )
  }
  return (
    <>
      <img
        src={src}
        alt={alt}
        className={`absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105 ${filter || ''}`}
      />
      {/* Soft top + bottom gradient so the white text + arrow always read */}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-noir-900/40 via-transparent to-noir-900/55" />
    </>
  )
}

export default function Browse() {
  return (
    <section
      id="browse"
      className="relative py-20 lg:py-28 overflow-hidden bg-[#5C7A6E]"
    >
      {/* Subtle paper grain so the page never looks flat */}
      <div className="pointer-events-none absolute inset-0 opacity-[0.06] bg-noise" />

      <div className="relative mx-auto max-w-7xl px-6 lg:px-10">
        {/* Heading */}
        <div className="mb-10 lg:mb-14">
          <Reveal>
            <p className="text-[10px] uppercase tracking-ultra text-diamond-100/70">
              — Shop by finish
            </p>
          </Reveal>
          <Reveal delay={0.1}>
            <h2 className="mt-3 font-playfair italic text-3xl lg:text-5xl text-diamond-100 leading-[1.05]">
              Find the one<br />
              <span className="text-diamond-100/85">that finds you.</span>
            </h2>
          </Reveal>
        </div>

        {/* Three-card grid — middle card slightly elevated */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 lg:gap-5 items-stretch">
          {CATEGORIES.map((cat, i) => (
            <Reveal key={cat.id} delay={i * 0.08}>
              <a
                href={`#${cat.id}`}
                className="group relative block aspect-[4/5] md:aspect-[3/4] lg:aspect-[4/5] overflow-hidden rounded-2xl ring-1 ring-diamond-100/10 hover:ring-gold-300/40 transition-all duration-500 hover:-translate-y-1 hover:shadow-gold-soft"
              >
                {/* Photo */}
                <CategoryPhoto
                  src={cat.image}
                  alt={`${cat.label.join(' ')} collection`}
                  filter={cat.filter}
                />

                {/* Title — top left, white serif, multi-line */}
                <div className="absolute top-5 left-5 lg:top-7 lg:left-7 z-10">
                  {cat.label.map((word, idx) => (
                    <p
                      key={idx}
                      className="font-playfair italic text-2xl lg:text-3xl leading-tight text-diamond-100 text-shadow-strong"
                    >
                      {word}
                    </p>
                  ))}
                </div>

                {/* Arrow — bottom left */}
                <div className="absolute bottom-5 left-5 lg:bottom-7 lg:left-7 z-10">
                  <span className="inline-flex h-9 w-9 lg:h-10 lg:w-10 items-center justify-center rounded-full border border-diamond-100/40 text-diamond-100 transition-all duration-500 group-hover:border-gold-300 group-hover:bg-gold-300/10 group-hover:translate-x-1">
                    <span className="text-lg leading-none">→</span>
                  </span>
                </div>

                {/* Hover-reveal count */}
                <div className="absolute bottom-5 right-5 lg:bottom-7 lg:right-7 z-10 text-[10px] uppercase tracking-ultra text-diamond-100/70 opacity-0 translate-y-2 transition-all duration-500 group-hover:opacity-100 group-hover:translate-y-0">
                  {cat.id === 'all' ? '12 pieces' : cat.id === 'noir' ? '4 pieces' : '5 pieces'}
                </div>
              </a>
            </Reveal>
          ))}
        </div>

        {/* Footer link under the row */}
        <Reveal delay={0.3}>
          <div className="mt-10 flex items-center justify-center gap-3">
            <a
              href="#collection"
              className="group inline-flex items-center gap-3 text-xs uppercase tracking-ultra text-diamond-100 hover:text-gold-200 transition-colors"
            >
              View the full atelier
              <span className="transition-transform group-hover:translate-x-1">→</span>
            </a>
          </div>
        </Reveal>
      </div>
    </section>
  )
}
