import { useCallback, useEffect, useRef } from 'react'
import { useMotionValue } from 'framer-motion'

/* One shared, frame-throttled pointer source for every hero light layer. */
export default function usePointerPosition(enabled = true) {
  const pointerX = useMotionValue(0)
  const pointerY = useMotionValue(0)
  const frame = useRef(null)
  const latest = useRef({ x: 0, y: 0 })

  const flush = useCallback(() => {
    frame.current = null
    pointerX.set(latest.current.x)
    pointerY.set(latest.current.y)
  }, [pointerX, pointerY])

  const handlePointerMove = useCallback((event) => {
    if (!enabled) return
    const bounds = event.currentTarget.getBoundingClientRect()
    latest.current = {
      x: Math.max(-0.5, Math.min(0.5, (event.clientX - bounds.left) / bounds.width - 0.5)),
      y: Math.max(-0.5, Math.min(0.5, (event.clientY - bounds.top) / bounds.height - 0.5)),
    }
    if (frame.current === null) frame.current = requestAnimationFrame(flush)
  }, [enabled, flush])

  const handlePointerLeave = useCallback(() => {
    latest.current = { x: 0, y: 0 }
    if (frame.current === null) frame.current = requestAnimationFrame(flush)
  }, [flush])

  useEffect(() => () => {
    if (frame.current !== null) cancelAnimationFrame(frame.current)
  }, [])

  return { pointerX, pointerY, handlePointerMove, handlePointerLeave }
}
