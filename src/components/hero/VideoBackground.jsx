import { useEffect, useRef, useState } from 'react'
import { useSpring, useTransform } from 'framer-motion'

const VIDEO_SRC = '/assets/hero/luxury-watch-rocks.mp4'

/* Native looping video. The element itself is never transformed: only
 * the wrapper receives the ≤5px pointer parallax and the dark cinematic
 * grade. This preserves the "watch must not move" constraint. */
export default function VideoBackground({ pointerX, pointerY, interactive, reducedMotion, onReady }) {
  const videoRef = useRef(null)
  const [ready, setReady] = useState(false)

  const offsetX = useSpring(useTransform(pointerX, [-0.5, 0.5], [-4, 4]), { stiffness: 60, damping: 32, mass: 0.9 })
  const offsetY = useSpring(useTransform(pointerY, [-0.5, 0.5], [-4, 4]), { stiffness: 60, damping: 32, mass: 0.9 })

  useEffect(() => {
    const video = videoRef.current
    if (!video) return undefined

    if (reducedMotion) {
      video.pause()
      video.currentTime = 0
      onReady?.()
      return undefined
    }

    video.muted = true
    video.play().catch(() => {})
    return undefined
  }, [reducedMotion, onReady])

  useEffect(() => {
    const video = videoRef.current
    if (!video) return undefined

    const pauseIfHidden = () => {
      if (document.hidden || reducedMotion) video.pause()
      else video.play().catch(() => {})
    }
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting && !document.hidden && !reducedMotion) video.play().catch(() => {})
      else video.pause()
    }, { rootMargin: '10% 0px' })

    document.addEventListener('visibilitychange', pauseIfHidden)
    observer.observe(video)
    return () => {
      document.removeEventListener('visibilitychange', pauseIfHidden)
      observer.disconnect()
    }
  }, [reducedMotion])

  return (
    <div className="absolute inset-0 z-0 overflow-hidden bg-noir-900">
      <div
        className="absolute -inset-[6px] will-change-transform"
        style={{ x: interactive ? offsetX : 0, y: interactive ? offsetY : 0, opacity: 1 }}
      >
        <video
          ref={videoRef}
          src={VIDEO_SRC}
          muted
          loop
          playsInline
          preload="metadata"
          poster="/assets/diamond-watch.jpg"
          onLoadedData={() => {
            setReady(true)
            onReady?.()
          }}
          onError={() => {
            setReady(true)
            onReady?.()
          }}
          className="absolute inset-0 h-full w-full object-cover"
          style={{ transform: 'none', opacity: 1 }}
          aria-label="Luxury watch resting on dark stone"
        />
      </div>

      <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgba(3,9,7,0)_0%,rgba(3,9,7,0)_100%)]" />
    </div>
  )
}
