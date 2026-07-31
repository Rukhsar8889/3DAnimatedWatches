import { motion, useSpring, useTransform } from 'framer-motion'
import useIdleBreath from '../../hooks/useIdleBreath'

/**
 * RockHighlight — subtle moving highlights on the dark stone surface the
 * watch sits on.  Spec says:
 *   • no movement of the rocks themselves
 *   • soft reflections
 *   • subtle moving highlights
 *
 * Implemented as two soft white blobs that drift slowly and re-anchor
 * faintly to the cursor.  Each blob is a radial-gradient ellipse with
 * mix-blend-mode:screen and a heavy blur so it reads as ambient showroom
 * light sliding across the stone, never as a moving element on it.
 */
export default function RockHighlight({ pointerX, pointerY, enabled, reducedMotion }) {
  const breath   = useIdleBreath(11_500)
  const px = useSpring(pointerX, { stiffness: 18, damping: 34, mass: 1.6 })
  const py = useSpring(pointerY, { stiffness: 18, damping: 34, mass: 1.6 })

  // Two soft light pools.  Translation is tiny (≤3%) so the rocks never
  // appear to move — only the highlight on top of them shifts.
  const leftA = useTransform(px, [-0.5, 0.5], ['20%', '52%'])
  const topA  = useTransform(py, [-0.5, 0.5], ['62%', '74%'])
  const leftB = useTransform(px, [-0.5, 0.5], ['58%', '78%'])
  const topB  = useTransform(py, [-0.5, 0.5], ['70%', '60%'])

  const opacityA = 0.10 + breath * 0.05
  const opacityB = 0.07 + (1 - breath) * 0.05

  if (!enabled || reducedMotion) return null

  return (
    <div className="pointer-events-none absolute inset-0 z-15" aria-hidden="true">
      <motion.div
        className="absolute -translate-x-1/2 -translate-y-1/2 rounded-full mix-blend-screen blur-3xl"
        style={{
          left: leftA,
          top: topA,
          width: '36%',
          height: '24%',
          background:
            'radial-gradient(ellipse, rgba(232,222,200,.55) 0%, rgba(180,160,130,.18) 35%, transparent 70%)',
          opacity: opacityA,
        }}
      />
      <motion.div
        className="absolute -translate-x-1/2 -translate-y-1/2 rounded-full mix-blend-screen blur-3xl"
        style={{
          left: leftB,
          top: topB,
          width: '28%',
          height: '20%',
          background:
            'radial-gradient(ellipse, rgba(220,230,238,.4) 0%, rgba(120,140,160,.15) 38%, transparent 72%)',
          opacity: opacityB,
        }}
      />
    </div>
  )
}