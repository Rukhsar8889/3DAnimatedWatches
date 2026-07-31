import { motion, useSpring, useTransform } from 'framer-motion'

/* Soft white cursor halo. Only rendered when a fine pointer is detected;
 * on those devices we also hide the default cursor via a sibling class
 * on <section>, so the halo IS the cursor. Touch devices skip this and
 * keep the native cursor for accessibility. */
export default function CursorGlow({ pointerX, pointerY, enabled, boosted }) {
  const x = useSpring(pointerX, { stiffness: 95, damping: 22, mass: 0.7 })
  const y = useSpring(pointerY, { stiffness: 95, damping: 22, mass: 0.7 })
  const left = useTransform(x, [-0.5, 0.5], ['0%', '100%'])
  const top = useTransform(y, [-0.5, 0.5], ['0%', '100%'])
  const size = useSpring(boosted ? 96 : 64, { stiffness: 130, damping: 22 })

  if (!enabled) return null
  return (
    <motion.div
      className="pointer-events-none absolute left-0 top-0 z-40 -translate-x-1/2 -translate-y-1/2 rounded-full mix-blend-screen"
      style={{
        left,
        top,
        width: size,
        height: size,
        background:
          'radial-gradient(circle, rgba(255,250,235,.55) 0%, rgba(255,250,235,.18) 28%, transparent 70%)',
        filter: 'blur(40px)',
      }}
      aria-hidden="true"
    />
  )
}
