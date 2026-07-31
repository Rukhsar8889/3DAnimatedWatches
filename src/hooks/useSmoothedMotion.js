import { useEffect, useRef } from 'react'

/* Damped spring interpolator for raw pointer position. Mimics the smooth
 * easing feel of luxury showrooms without depending on Framer Motion. */
export function useSmoothedValue(getTarget, stiffness = 0.085, damping = 0.78) {
  const value = useRef(0)
  const velocity = useRef(0)
  const target = useRef(0)

  useEffect(() => {
    let frame
    const tick = () => {
      target.current = getTarget()
      const force = (target.current - value.current) * stiffness
      velocity.current = velocity.current * damping + force
      value.current += velocity.current
      frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [getTarget, stiffness, damping])

  return value
}
