import { useLayoutEffect, useRef, useState } from 'react'
import { useMotionValue, useReducedMotion, useScroll, useTransform } from 'framer-motion'
import { gsap } from 'gsap'
import useCoarsePointer from '../../hooks/useCoarsePointer'
import VideoBackground from './VideoBackground'
import Overlay from './Overlay'

export default function Hero() {
  const sectionRef = useRef(null)
  const stageRef = useRef(null)
  const coarse = useCoarsePointer()
  const reducedMotion = useReducedMotion()
  const interactive = !coarse && !reducedMotion
  const pointerX = useMotionValue(0)
  const pointerY = useMotionValue(0)
  const [videoReady, setVideoReady] = useState(false)
  const { scrollYProgress } = useScroll({ target: sectionRef, offset: ['start start', 'end start'] })
  const stageOpacity = useTransform(scrollYProgress, [0, 0.7, 1], [1, 1, 0.5])

  /* ----------------------------------------------------------------------
   *  Entrance choreography — the full reveal finishes inside 2 seconds.
   *
   *    t=0.00s   black veil covers everything
   *    t=0.10s   video starts to fade in (cinematic grade lifts)
   *    t=0.45s   light rays + glass reflection enter
   *    t=0.65s   spotlight + gold shimmer breathe in
   *    t=0.85s   dust particles + gem sparkles ignite
   *    t=1.05s   headline kicker blurs in
   *    t=1.20s   headline title reveals (Playfair scale)
   *    t=1.55s   copy + CTAs fade up
   *    t=1.85s   meta strip
   * -------------------------------------------------------------------- */
  useLayoutEffect(() => {
    if (!stageRef.current) return undefined
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ defaults: { ease: 'power3.out' } })

      // Keep the stage as a direct video presentation. Any extra
      // atmospheric layer is removed so nothing appears after the first
      // few hundred milliseconds.
      tl.set('.hero-video-wrap', { autoAlpha: 1 }, 0)
    }, stageRef)
    return () => ctx.revert()
  }, [coarse, reducedMotion, videoReady])

  const handlePointerMove = (event) => {
    if (!interactive) return
    const rect = event.currentTarget.getBoundingClientRect()
    pointerX.set(Math.max(-0.5, Math.min(0.5, (event.clientX - rect.left) / rect.width - 0.5)))
    pointerY.set(Math.max(-0.5, Math.min(0.5, (event.clientY - rect.top) / rect.height - 0.5)))
  }
  const handlePointerLeave = () => {
    pointerX.set(0)
    pointerY.set(0)
  }

  return (
    <section
      ref={sectionRef}
      id="top"
      className={`relative min-h-[600px] h-[100svh] sm:min-h-[680px] lg:min-h-[760px] w-full overflow-hidden bg-noir-900 ${
        interactive ? 'hero-cursor-hidden' : ''
      }`}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
    >
      <div ref={stageRef} className="hero-stage relative h-full w-full">
        {/* Video background — wrapped so GSAP can target it independently */}
        <div className="hero-video-wrap absolute inset-0">
          <VideoBackground
            pointerX={pointerX}
            pointerY={pointerY}
            interactive={interactive}
            reducedMotion={reducedMotion}
            onReady={() => setVideoReady(true)}
          />
        </div>

        <Overlay />

      </div>
    </section>
  )
}