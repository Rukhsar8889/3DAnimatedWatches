import { motion, useInView } from 'framer-motion'
import { useRef } from 'react'

/**
 * Re-usable fade/translate reveal wrapper.
 * Pass `delay` (seconds) and `y` for fine-grained control.
 */
export default function Reveal({
  children,
  delay = 0,
  y = 28,
  duration = 0.9,
  className = '',
  once = true,
  amount = 0.25,
}) {
  const ref = useRef(null)
  const inView = useInView(ref, { once, amount })

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y, filter: 'blur(8px)' }}
      animate={inView ? { opacity: 1, y: 0, filter: 'blur(0px)' } : {}}
      transition={{
        duration,
        delay,
        ease: [0.16, 1, 0.3, 1],
      }}
      className={className}
    >
      {children}
    </motion.div>
  )
}
