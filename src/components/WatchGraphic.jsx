import { useEffect, useRef, useState } from 'react'
import {
  motion,
  useMotionValue,
  useSpring,
  useTransform,
  useScroll,
  useReducedMotion,
  AnimatePresence,
} from 'framer-motion'

const WATCH_IMAGE = '/assets/diamond-watch.jpg'

/* Pre-computed sparkle positions (around a centered image) for the click burst */
const SPARKLES = Array.from({ length: 14 }, (_, i) => {
  const a = (i / 14) * Math.PI * 2 + Math.random() * 0.3
  const r = 38 + Math.random() * 22 // % distance from center
  return {
    id: i,
    x: `${50 + Math.cos(a) * r}%`,
    y: `${50 + Math.sin(a) * r}%`,
    delay: Math.random() * 0.12,
    scale: 0.7 + Math.random() * 0.7,
    spin: Math.random() > 0.5 ? 1 : -1,
  }
})

/**
 * WatchGraphic — reusable diamond-watch centerpiece used across the site.
 *
 *   <WatchGraphic size="lg" withSparkles withHalo />
 *
 * Animations:
 *   • Continuous slow rotation when at rest (paused on hover)
 *   • Scroll-driven rotation that adds an offset based on scrollYProgress
 *   • Pointer-tracking parallax (springs, desktop only)
 *   • Hover: scale lift, halo glow boost, rotation pauses
 *   • Click: sparkle burst (gold + emerald particles fly outward and fade)
 *
 * Accessibility / responsiveness:
 *   • useReducedMotion() freezes all rotations + parallax + sparkles
 *   • matchMedia('(pointer: coarse)') disables pointer parallax + sparkle
 *     burst on touch; click-to-burst still works.
 */
export default function WatchGraphic({
  src = WATCH_IMAGE,
  alt = 'RWERS Diamond Watch',
  className = '',
  withHalo = true,
  withSparkles = true,
  float = true,
  rotate = true,
  size = 240, // px
}) {
  const ref = useRef(null)
  const reducedMotion = useReducedMotion()

  /* Touch detection */
  const [isCoarsePointer, setIsCoarsePointer] = useState(false)
  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return
    const mq = window.matchMedia('(pointer: coarse)')
    const update = () => setIsCoarsePointer(mq.matches)
    update()
    if (mq.addEventListener) {
      mq.addEventListener('change', update)
      return () => mq.removeEventListener('change', update)
    }
    mq.addListener(update)
    return () => mq.removeListener(update)
  }, [])

  const [hovered, setHovered] = useState(false)
  const [burstKey, setBurstKey] = useState(0)

  /* Scroll-driven rotation offset (additive on top of continuous spin) */
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start end', 'end start'],
  })
  const scrollRotate = useTransform(scrollYProgress, [0, 1], [-10, 10])

  /* Pointer-tracking springs (desktop only) */
  const pointerX = useMotionValue(0)
  const pointerY = useMotionValue(0)
  const sx = useSpring(pointerX, { stiffness: 28, damping: 26, mass: 1.2 })
  const sy = useSpring(pointerY, { stiffness: 28, damping: 26, mass: 1.2 })
  const tiltX = useTransform(sy, [-0.5, 0.5], ['-3%', '3%'])
  const tiltY = useTransform(sx, [-0.5, 0.5], ['3%', '-3%'])

  const handlePointerMove = (e) => {
    if (reducedMotion || isCoarsePointer) return
    const rect = e.currentTarget.getBoundingClientRect()
    pointerX.set((e.clientX - rect.left) / rect.width  - 0.5)
    pointerY.set((e.clientY - rect.top)  / rect.height - 0.5)
  }
  const handlePointerEnter = () => {
    if (!reducedMotion && !isCoarsePointer) setHovered(true)
  }
  const handlePointerLeave = () => {
    setHovered(false)
    pointerX.set(0)
    pointerY.set(0)
  }
  const handleClick = () => {
    if (!withSparkles || reducedMotion) return
    setBurstKey((k) => k + 1) // incrementing key retriggers the AnimatePresence burst
  }

  /* Compose the final rotation:
   *   • Continuous spin (paused on hover so the user can examine)
   *   • Scroll-driven offset is mixed in via a motion value
   * The image element receives `animate.rotate` for the continuous spin AND
   * `style.rotate` for the scroll offset; framer-motion combines them.
   */
  const livePointer = !reducedMotion && !isCoarsePointer
  const canSpin = rotate && float && !reducedMotion
  const continuousRotate = canSpin ? { rotate: 360 } : { rotate: 0 }
  const continuousTransition = canSpin
    ? { duration: 60, repeat: Infinity, ease: 'linear' }
    : { duration: 0.6, ease: [0.16, 1, 0.3, 1] }

  const watchStyle = {
    x: livePointer ? tiltX : 0,
    y: livePointer ? tiltY : 0,
    scale: reducedMotion ? 1 : (hovered && livePointer ? 1.06 : 1),
    rotate: scrollRotate,
    transformOrigin: 'center center',
  }

  return (
    <div
      ref={ref}
      className={`relative inline-block ${className}`}
      style={{ width: size, height: size }}
      onPointerMove={handlePointerMove}
      onPointerEnter={handlePointerEnter}
      onPointerLeave={handlePointerLeave}
      onClick={handleClick}
      role={withSparkles ? 'button' : undefined}
      tabIndex={withSparkles ? 0 : undefined}
      aria-label={withSparkles ? 'Tap for sparkle burst' : undefined}
      onKeyDown={
        withSparkles
          ? (e) => {
              if (e.key === ' ' || e.key === 'Enter') {
                e.preventDefault()
                handleClick()
              }
            }
          : undefined
      }
    >
      {/* Halo glow behind the watch */}
      {withHalo && (
        <motion.div
          aria-hidden="true"
          className="pointer-events-none absolute inset-[-25%] rounded-full blur-3xl"
          style={{
            background:
              'radial-gradient(circle at center, rgba(245,221,184,0.45) 0%, rgba(212,153,85,0.25) 30%, rgba(46,154,110,0.18) 55%, rgba(0,0,0,0) 75%)',
          }}
          animate={{ opacity: hovered && !reducedMotion ? 0.95 : 0.55, scale: hovered && !reducedMotion ? 1.12 : 1 }}
          transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
        />
      )}

      {/* The watch image — spins continuously + scroll offset */}
      <motion.img
        src={src}
        alt={alt}
        className="relative z-10 h-full w-full object-contain drop-shadow-[0_25px_60px_rgba(0,0,0,0.6)] select-none"
        draggable={false}
        animate={continuousRotate}
        transition={continuousTransition}
        style={watchStyle}
      />

      {/* Reflection under the watch */}
      {withHalo && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-1/2 -translate-x-1/2 bottom-[-6%] h-[18%] w-[60%] rounded-full bg-noir-900/70 blur-2xl"
        />
      )}

      {/* Sparkle burst on click */}
      <AnimatePresence>
        {withSparkles && burstKey > 0 && !reducedMotion && (
          <motion.div key={burstKey} className="pointer-events-none absolute inset-0 z-20">
            {SPARKLES.map((s) => (
              <motion.span
                key={s.id}
                initial={{ opacity: 0, scale: 0, x: '-50%', y: '-50%' }}
                animate={{
                  opacity: [0, 1, 0],
                  scale: [0, s.scale * 1.4, 0],
                  rotate: s.spin * 180,
                }}
                transition={{ duration: 1.1, delay: s.delay, ease: [0.16, 1, 0.3, 1] }}
                className="absolute text-gold-200 text-xl"
                style={{ left: s.x, top: s.y }}
                aria-hidden="true"
              >
                {s.id % 2 === 0 ? '✦' : '✧'}
              </motion.span>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
