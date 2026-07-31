import { useState } from 'react'

/**
 * PlaceholderMedia
 * ----------------
 * Drop-in slot for the customer's hero/product images & videos.
 * Drop a file at the matching `src` path (under /public) later and it
 * automatically swaps in without touching this component.
 *
 * Props:
 *   type: 'image' | 'video'
 *   src:  string  (path under /public, e.g. "/hero-watch.jpg")
 *   label: string (visible caption)
 *   aspect: tailwind aspect ratio class
 *   overlay: 'gold' | 'dark' | 'none'
 *   rounded: tailwind rounded class
 *   className: extra classes
 */
export default function PlaceholderMedia({
  type = 'image',
  src,
  label = 'Replace with your asset',
  aspect = 'aspect-[4/5]',
  overlay = 'gold',
  rounded = 'rounded-3xl',
  className = '',
}) {
  const [loaded, setLoaded] = useState(false)
  const showPlaceholder = !src

  return (
    <div
      className={`relative overflow-hidden ${rounded} ${aspect} ${className} bg-noir-700`}
    >
      {/* Real asset */}
      {!showPlaceholder && type === 'image' && (
        <img
          src={src}
          alt={label}
          onLoad={() => setLoaded(true)}
          className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-700 ${
            loaded ? 'opacity-100' : 'opacity-0'
          }`}
        />
      )}
      {!showPlaceholder && type === 'video' && (
        <video
          src={src}
          autoPlay
          muted
          loop
          playsInline
          onLoadedData={() => setLoaded(true)}
          className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-700 ${
            loaded ? 'opacity-100' : 'opacity-0'
          }`}
        />
      )}

      {/* Placeholder state — visible until real asset is provided */}
      {showPlaceholder && (
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-6 bg-grain">
          {/* Decorative diamond */}
          <div className="relative mb-5">
            <div className="h-14 w-14 rotate-45 border border-gold-400/60 bg-gradient-to-br from-gold-200/30 to-transparent shadow-gold-glow" />
            <div className="absolute inset-0 m-auto h-3 w-3 rotate-45 bg-gold-300/80" />
          </div>
          <p className="text-[10px] uppercase tracking-ultra text-gold-300/80 mb-2">
            Placeholder
          </p>
          <p className="text-sm text-diamond-200/80 max-w-[18ch] leading-snug">
            {label}
          </p>
          <p className="mt-3 text-[10px] tracking-widest text-diamond-300/40">
            drop file into /public
          </p>
        </div>
      )}

      {/* Overlay */}
      {overlay === 'gold' && (
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-tr from-noir-900/70 via-noir-900/20 to-transparent" />
      )}
      {overlay === 'dark' && (
        <div className="pointer-events-none absolute inset-0 bg-noir-900/40" />
      )}

      {/* Inner gold ring on hover */}
      <div className="pointer-events-none absolute inset-0 rounded-[inherit] ring-1 ring-inset ring-gold-400/10 transition-all duration-700 group-hover:ring-gold-400/30" />
    </div>
  )
}
