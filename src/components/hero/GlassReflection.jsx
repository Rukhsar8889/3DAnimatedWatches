import { motion, useSpring, useTransform } from 'framer-motion'
import useIdleBreath from '../../hooks/useIdleBreath'

/* Sapphire-crystal reflection: a slow diagonal white sweep that
 * re-anchors to the cursor with a faint parallax. */
export default function GlassReflection({ pointerX, pointerY, enabled, reducedMotion }) {
  const breath = useIdleBreath(9000)
  const x = useSpring(pointerX, { stiffness: 24, damping: 30, mass: 1.4 })
  const y = useSpring(pointerY, { stiffness: 24, damping: 30, mass: 1.4 })
  const skewX = useTransform(x, [-0.5, 0.5], [-2, 2])
  const translateX = -30 + breath * 60

  if (reducedMotion) return null
  return (
    <motion.div
      className="pointer-events-none absolute inset-0 z-20"
      aria-hidden="true"
      style={{ x: enabled ? x : 0, y: enabled ? y : 0 }}
    >
      <motion.div
        className="hero-sheen absolute -left-[35%] top-[-20%] h-[140%] w-[18%] rotate-[16deg] bg-gradient-to-r from-transparent via-white/[0.07] to-transparent blur-3xl"
        style={{ x: `${translateX}%`, skewX }}
      />
      <div className="hero-sheen-soft absolute inset-0 bg-[linear-gradient(105deg,rgba(255,255,255,0)_45%,rgba(255,255,255,.04)_50%,rgba(255,255,255,0)_55%)]" />
    </motion.div>
  )
}
