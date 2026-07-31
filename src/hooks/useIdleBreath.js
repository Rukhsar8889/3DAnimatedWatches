import { useEffect, useRef, useState } from 'react'

/* Lightweight idle breath: a slow 0..1 oscillation on a configurable
 * duration. Used by the spotlight, light rays, and shimmer layers to
 * feel alive without mouse input. */
export default function useIdleBreath(periodMs = 6000) {
  const [value, setValue] = useState(0)
  const start = useRef(performance.now())
  const frame = useRef(null)

  useEffect(() => {
    const tick = (time) => {
      const t = ((time - start.current) % periodMs) / periodMs
      setValue(0.5 - 0.5 * Math.cos(t * Math.PI * 2))
      frame.current = requestAnimationFrame(tick)
    }
    frame.current = requestAnimationFrame(tick)
    return () => {
      if (frame.current !== null) cancelAnimationFrame(frame.current)
    }
  }, [periodMs])

  return value
}
