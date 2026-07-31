import { motion, useSpring, useTransform } from 'framer-motion'

export default function SpotlightOverlay({ pointerX, pointerY, enabled }) {
  const x = useSpring(pointerX, { stiffness: 38, damping: 28, mass: 1.3 })
  const y = useSpring(pointerY, { stiffness: 38, damping: 28, mass: 1.3 })
  const left = useTransform(x, [-0.5, 0.5], ['0%', '100%'])
  const top = useTransform(y, [-0.5, 0.5], ['0%', '100%'])

  if (!enabled) return null
  return (
    <motion.div
      className="pointer-events-none absolute z-40 h-[42rem] w-[42rem] -translate-x-1/2 -translate-y-1/2 rounded-full mix-blend-screen"
      style={{ left, top, background: 'radial-gradient(circle, rgba(224,239,255,.13) 0%, rgba(183,220,255,.06) 28%, transparent 68%)' }}
      aria-hidden="true"
    />
  )
}
