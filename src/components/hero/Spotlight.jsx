import { motion, useSpring, useTransform } from 'framer-motion'
import useIdleBreath from '../../hooks/useIdleBreath'

/* Dynamic radial spotlight that follows the cursor with a slower,
 * more luxurious follow. Mix-blend-mode:screen keeps the watch
 * readable. Disabled on coarse pointers and reduced motion. */
export default function Spotlight({ pointerX, pointerY, enabled, targetRef }) {
  const breath = useIdleBreath(7200)
  const x = useSpring(pointerX, { stiffness: 38, damping: 28, mass: 1.2 })
  const y = useSpring(pointerY, { stiffness: 38, damping: 28, mass: 1.2 })
  const left = useTransform(x, [-0.5, 0.5], ['12%', '88%'])
  const top = useTransform(y, [-0.5, 0.5], ['18%', '82%'])
  const scale = 0.92 + breath * 0.13

  if (!enabled) return null
  return (
    <motion.div
      className="pointer-events-none absolute left-0 top-0 z-30 h-[44rem] w-[44rem] -translate-x-1/2 -translate-y-1/2 rounded-full mix-blend-screen"
      style={{
        left,
        top,
        scale,
        background:
          'radial-gradient(circle, rgba(245,235,210,.18) 0%, rgba(212,184,140,.08) 26%, rgba(70,40,20,0) 62%)',
        filter: 'blur(8px)',
      }}
      aria-hidden="true"
    />
  )
}
