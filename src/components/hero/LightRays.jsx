import { motion, useSpring, useTransform } from 'framer-motion'
import useIdleBreath from '../../hooks/useIdleBreath'

/* Volumetric light rays — two large soft beams that drift slowly
 * and tilt gently toward the cursor. */
export default function LightRays({ pointerX, pointerY, enabled, reducedMotion }) {
  const breath = useIdleBreath(12_000)
  const x = useSpring(pointerX, { stiffness: 18, damping: 32, mass: 1.6 })
  const y = useSpring(pointerY, { stiffness: 18, damping: 32, mass: 1.6 })
  const skewX = useTransform(x, [-0.5, 0.5], [-3, 3])
  const skewY = useTransform(y, [-0.5, 0.5], [-1.5, 1.5])
  const opacityA = 0.22 + breath * 0.08
  const opacityB = 0.16 + (1 - breath) * 0.06

  if (!enabled || reducedMotion) return null
  return (
    <motion.div
      className="pointer-events-none absolute inset-0 z-20"
      aria-hidden="true"
      style={{ skewX, skewY, transformOrigin: '50% 0%' }}
    >
      <div
        className="absolute -left-[18%] -top-[12%] h-[140%] w-[60%] blur-3xl"
        style={{ background: 'radial-gradient(ellipse, rgba(245,225,190,.32) 0%, rgba(245,225,190,0) 65%)', opacity: opacityA }}
      />
      <div
        className="absolute -right-[18%] -top-[6%] h-[120%] w-[55%] blur-3xl"
        style={{ background: 'radial-gradient(ellipse, rgba(120,200,170,.18) 0%, rgba(120,200,170,0) 65%)', opacity: opacityB }}
      />
    </motion.div>
  )
}
