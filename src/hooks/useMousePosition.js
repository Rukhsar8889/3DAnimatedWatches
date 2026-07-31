import { useEffect, useRef, useState } from 'react'

/* Returns pointer position in normalized (-0.5..0.5) coordinates relative
 * to the listening element, throttled with rAF for cursor-driven effects. */
export default function useMousePosition(enabled = true) {
  const [position, setPosition] = useState({ x: 0, y: 0, active: false })
  const frame = useRef(null)
  const latest = useRef({ x: 0, y: 0 })
  const lastEmitted = useRef({ x: 0, y: 0 })
  const ref = useRef(null)

  useEffect(() => {
    if (!enabled) return undefined
    const node = ref.current
    if (!node) return undefined

    const flush = () => {
      frame.current = null
      const { x, y } = latest.current
      if (Math.abs(x - lastEmitted.current.x) > 0.001 || Math.abs(y - lastEmitted.current.y) > 0.001) {
        lastEmitted.current = { x, y }
        setPosition({ x, y, active: true })
      }
    }
    const handleMove = (event) => {
      const rect = node.getBoundingClientRect()
      latest.current = {
        x: Math.max(-0.5, Math.min(0.5, (event.clientX - rect.left) / rect.width - 0.5)),
        y: Math.max(-0.5, Math.min(0.5, (event.clientY - rect.top) / rect.height - 0.5)),
      }
      if (frame.current === null) frame.current = requestAnimationFrame(flush)
    }
    const handleLeave = () => {
      latest.current = { x: 0, y: 0 }
      if (frame.current === null) frame.current = requestAnimationFrame(flush)
    }

    node.addEventListener('pointermove', handleMove, { passive: true })
    node.addEventListener('pointerleave', handleLeave, { passive: true })
    return () => {
      node.removeEventListener('pointermove', handleMove)
      node.removeEventListener('pointerleave', handleLeave)
      if (frame.current !== null) cancelAnimationFrame(frame.current)
    }
  }, [enabled])

  return { ref, position }
}
