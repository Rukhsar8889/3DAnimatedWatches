import { Suspense, useEffect, useRef, useState } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import {
  Environment,
  ContactShadows,
  PerspectiveCamera,
  Float,
  Sparkles,
} from '@react-three/drei'
import {
  motion,
  useScroll,
  useTransform,
  useMotionValue,
  useSpring,
  useReducedMotion,
  AnimatePresence,
} from 'framer-motion'
import Reveal from '../hooks/useScrollReveal'

/* Asset paths — drop product photos here when ready */
const ASSETS = {
  etoile:  '/assets/etoile.jpg',
  aurore:  '/assets/aurore.jpg',
  minuit:  '/assets/minuit.jpg',
  bespoken:'/assets/bespoken.jpg',
}

const SHOWCASE_VIDEO = '/assets/showcase-video.mp4'

const PIECES = [
  {
    id: 'etoile',
    name: 'Étoile',
    ref: 'Ref. 001',
    price: '$18,800',
    caseColor: '#D49955',
    bezel: '#2E9A6E',
    dial: '#093524',
    detail:
      'Hand-set Colombian emeralds circle the bezel — forty-six stones, each chosen under 10× loupe. The first piece we ever released. The piece we still measure ourselves against.',
    specs: ['2.40ct emerald bezel', '1.82ct diamond crown', '18k rose gold', '32mm · Swiss auto'],
  },
  {
    id: 'aurore',
    name: 'Aurore',
    ref: 'Ref. 007',
    price: '$22,400',
    caseColor: '#F5DDB8',
    bezel: '#52B58A',
    dial: '#0E4A33',
    detail:
      'Mother-of-pearl dial lit from beneath. Yellow-gold case. The piece you wear when the room needs to know you arrived before it.',
    specs: ['0.94ct diamond bezel', '0.62ct emerald crown', '18k yellow gold', '30mm · Sapphire back'],
  },
  {
    id: 'minuit',
    name: 'Minuit',
    ref: 'Ref. 014',
    price: '$26,200',
    caseColor: '#E8DDC2',
    bezel: '#8DCFB0',
    dial: '#04201A',
    detail:
      'Black-lacquered dial, diamond-set lugs, deep emerald bezel. For the woman who likes her time quiet — and her entrance loud.',
    specs: ['1.20ct diamond lugs', '1.40ct emerald bezel', '18k white gold', '34mm · Onyx dial'],
  },
]

function ShowcaseWatch({ caseColor, bezel, dial }) {
  const ref = useRef()
  useFrame((_, dt) => { if (ref.current) ref.current.rotation.y += dt * 0.5 })
  return (
    <Float speed={1.5} rotationIntensity={0.25} floatIntensity={0.7}>
      <Sparkles count={60} scale={7} size={2.4} speed={0.5} color="#F5DDB8" opacity={0.8} />
      <group ref={ref}>
        {/* Case */}
        <mesh>
          <torusGeometry args={[1.0, 0.18, 32, 96]} />
          <meshStandardMaterial color={caseColor} metalness={1} roughness={0.18} />
        </mesh>
        <mesh>
          <torusGeometry args={[0.92, 0.06, 24, 80]} />
          <meshStandardMaterial color={bezel} metalness={0.6} roughness={0.25} />
        </mesh>
        {/* Dial */}
        <mesh>
          <cylinderGeometry args={[0.9, 0.9, 0.06, 64]} />
          <meshStandardMaterial color={dial} metalness={0.5} roughness={0.35} />
        </mesh>
        <mesh position={[0, 0, 0.04]}>
          <cylinderGeometry args={[0.78, 0.78, 0.005, 64]} />
          <meshStandardMaterial
            color={dial}
            metalness={0.4}
            roughness={0.4}
            emissive={bezel}
            emissiveIntensity={0.18}
          />
        </mesh>
        {/* Hour markers — diamonds */}
        {Array.from({ length: 12 }).map((_, i) => {
          const a = (i / 12) * Math.PI * 2
          return (
            <mesh
              key={i}
              position={[Math.cos(a) * 0.95, Math.sin(a) * 0.95, 0.08]}
              rotation={[0, 0, a]}
            >
              <octahedronGeometry args={[0.06, 0]} />
              <meshStandardMaterial
                color="#FFFFFF"
                emissive="#F5DDB8"
                emissiveIntensity={0.7}
                metalness={0.9}
                roughness={0.05}
              />
            </mesh>
          )
        })}
        {/* Hands */}
        <mesh position={[0, 0, 0.06]} rotation={[0, 0, -Math.PI / 4]}>
          <boxGeometry args={[0.04, 0.5, 0.01]} />
          <meshStandardMaterial color="#F5DDB8" metalness={1} roughness={0.2} />
        </mesh>
        <mesh position={[0, 0, 0.07]} rotation={[0, 0, Math.PI / 6]}>
          <boxGeometry args={[0.025, 0.7, 0.01]} />
          <meshStandardMaterial color={caseColor} metalness={1} roughness={0.2} />
        </mesh>
        {/* Crown */}
        <mesh position={[1.18, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.08, 0.08, 0.1, 24]} />
          <meshStandardMaterial color={caseColor} metalness={1} roughness={0.2} />
        </mesh>
      </group>
    </Float>
  )
}

function supportsWebGL() {
  if (typeof window === 'undefined') return false
  try {
    const canvas = document.createElement('canvas')
    const context =
      canvas.getContext('webgl2') ||
      canvas.getContext('webgl') ||
      canvas.getContext('experimental-webgl')
    if (!context) return false
    context.getExtension('WEBGL_lose_context')?.loseContext()
    return true
  } catch {
    return false
  }
}

function PieceCanvas({ caseColor, bezel, dial }) {
  return (
    <Canvas shadows dpr={[1, 2]} gl={{ antialias: true, alpha: true }}>
      <PerspectiveCamera makeDefault position={[0, 0, 5]} fov={30} />
      <ambientLight intensity={0.35} />
      <directionalLight position={[5, 5, 5]} intensity={1.2} color="#F5DDB8" />
      <directionalLight position={[-5, -2, 3]} intensity={0.6} color={bezel} />
      <pointLight position={[0, 0, 3]} intensity={0.8} color={caseColor} />
      <Suspense fallback={null}>
        <Environment preset="studio" environmentIntensity={0.6} />
        <ShowcaseWatch caseColor={caseColor} bezel={bezel} dial={dial} />
        <ContactShadows
          position={[0, -1.6, 0]}
          opacity={0.55}
          scale={8}
          blur={2.4}
          far={4}
          color="#000000"
        />
      </Suspense>
    </Canvas>
  )
}

function useImg(src) {
  const [ok, setOk] = useState(false)
  useEffect(() => {
    if (!src) { setOk(false); return }
    const img = new Image()
    img.onload = () => setOk(true)
    img.onerror = () => setOk(false)
    img.src = src
  }, [src])
  return ok
}

function PiecePhoto({ piece }) {
  const src = ASSETS[piece.id]
  const ok = useImg(src)
  if (!ok) return null
  return (
    <img
      src={src}
      alt={piece.name}
      className="absolute inset-0 h-full w-full object-cover"
    />
  )
}

/* Interactive feature video for the Showcase section.
 *   - Hover: subtle parallax + scale lift + playback speeds up from 0.5x → 1x
 *   - Click: toggle play / pause (icon overlay reveals state)
 *   - Tab change (parent updates `resetKey`): the video seeks back to 0 so
 *     each piece selection restarts the cinematic
 *   - Touch / reduced-motion: pointer parallax + speed-up are skipped */
function ShowcaseVideo({ resetKey }) {
  const videoRef = useRef(null)
  const [isPlaying, setIsPlaying] = useState(true)
  const [hovered, setHovered] = useState(false)
  const reducedMotion = useReducedMotion()

  /* Detect coarse pointer (touch) — same approach as Hero */
  const [isCoarsePointer, setIsCoarsePointer] = useState(false)
  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return
    const mq = window.matchMedia('(pointer: coarse)')
    const update = () => setIsCoarsePointer(mq.matches)
    update()
    if (mq.addEventListener) {
      mq.addEventListener('change', update)
      return () => mq.removeEventListener('change', update)
    }
    mq.addListener(update)
    return () => mq.removeListener(update)
  }, [])

  /* Pointer-tracking parallax (desktop only) */
  const pointerX = useMotionValue(0)
  const pointerY = useMotionValue(0)
  const sx = useSpring(pointerX, { stiffness: 28, damping: 26, mass: 1.2 })
  const sy = useSpring(pointerY, { stiffness: 28, damping: 26, mass: 1.2 })
  const tiltX = useTransform(sy, [-0.5, 0.5], ['-2%', '2%'])
  const tiltY = useTransform(sx, [-0.5, 0.5], ['2%', '-2%'])

  const handlePointerMove = (e) => {
    if (reducedMotion || isCoarsePointer) return
    const rect = e.currentTarget.getBoundingClientRect()
    pointerX.set((e.clientX - rect.left) / rect.width  - 0.5)
    pointerY.set((e.clientY - rect.top)  / rect.height - 0.5)
  }
  const handlePointerEnter = () => {
    if (!reducedMotion && !isCoarsePointer) setHovered(true)
  }
  const handlePointerLeave = () => {
    setHovered(false)
    pointerX.set(0)
    pointerY.set(0)
  }

  /* Click anywhere on the card toggles play / pause */
  const togglePlay = () => {
    const v = videoRef.current
    if (!v) return
    if (v.paused) { v.play().catch(() => {}); setIsPlaying(true) }
    else          { v.pause();                       setIsPlaying(false) }
  }

  /* When the active piece changes, rewind the video to 0 for a fresh loop */
  useEffect(() => {
    const v = videoRef.current
    if (!v) return
    v.currentTime = 0
    if (!v.paused) v.play().catch(() => {})
    else            v.play().catch(() => {})
    setIsPlaying(true)
  }, [resetKey])

  /* Playback rate reacts to hover (cinematic 0.5x at rest, 1x when interacting) */
  useEffect(() => {
    const v = videoRef.current
    if (!v || reducedMotion) return
    v.playbackRate = hovered && !isCoarsePointer ? 1 : 0.5
  }, [hovered, isCoarsePointer, reducedMotion])

  /* Compose final transform values; freeze on reduced motion / touch */
  const livePointer = !reducedMotion && !isCoarsePointer
  const mediaStyle = {
    scale: reducedMotion ? 1 : (hovered && livePointer ? 1.04 : 1),
    x:     livePointer ? tiltX : 0,
    y:     livePointer ? tiltY : 0,
    transformOrigin: 'center center',
  }

  return (
    <div
      className="group/vid relative h-[280px] sm:h-[360px] lg:h-[440px] rounded-3xl glass-dark overflow-hidden emerald-border"
      onPointerMove={handlePointerMove}
      onPointerEnter={handlePointerEnter}
      onPointerLeave={handlePointerLeave}
      onClick={togglePlay}
      role="button"
      tabIndex={0}
      aria-label={isPlaying ? 'Pause feature video' : 'Play feature video'}
      onKeyDown={(e) => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); togglePlay() } }}
    >
      <motion.video
        ref={videoRef}
        src={SHOWCASE_VIDEO}
        autoPlay
        muted
        loop
        playsInline
        className="absolute inset-0 h-full w-full object-cover"
        style={mediaStyle}
      />

      {/* Soft vignettes so overlaid text always reads */}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-noir-900/55 via-noir-900/0 to-noir-900/35" />

      {/* Top label — always visible */}
      <div className="pointer-events-none absolute top-5 left-5 right-5 z-10 flex items-start justify-between text-[10px] uppercase tracking-ultra text-diamond-100/85">
        <span className="inline-flex items-center gap-2">
          <span className="relative flex h-1.5 w-1.5">
            <span className={`absolute inline-flex h-full w-full rounded-full bg-emerald-300 ${isPlaying ? 'animate-ping opacity-75' : 'opacity-0'}`} />
            <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-emerald-400" />
          </span>
          Live · In Motion
        </span>
        <span className="text-diamond-100/60">Click to {isPlaying ? 'pause' : 'play'}</span>
      </div>

      {/* Play / pause overlay icon — visible when paused, fades out when playing */}
      <AnimatePresence>
        {!isPlaying && (
          <motion.div
            key="pause-icon"
            initial={{ opacity: 0, scale: 0.85 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            className="pointer-events-none absolute inset-0 z-20 grid place-items-center"
          >
            <div className="grid place-items-center h-20 w-20 rounded-full glass-dark border border-gold-300/30 shadow-gold-soft">
              <svg viewBox="0 0 24 24" width="28" height="28" fill="currentColor" className="text-gold-200 ml-1">
                <path d="M8 5v14l11-7z" />
              </svg>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Bottom hover-reveal label */}
      <div className="pointer-events-none absolute bottom-5 left-5 right-5 z-10 flex items-end justify-between opacity-60 group-hover/vid:opacity-100 transition-opacity duration-500">
        <span className="font-playfair italic text-2xl lg:text-3xl gold-text text-shadow-strong">
          RWERS · In Motion
        </span>
        <span className="text-[10px] uppercase tracking-ultra text-diamond-100/70">
          {hovered && livePointer ? 'Hover · 1×' : 'Rest · 0.5×'}
        </span>
      </div>
    </div>
  )
}

export default function Showcase() {
  const [active, setActive] = useState(0)
  const containerRef = useRef(null)
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start end', 'end start'],
  })
  const sectionOpacity = useTransform(scrollYProgress, [0, 0.2, 0.9, 1], [0, 1, 1, 0])
  const piece = PIECES[active]

  return (
    <section
      ref={containerRef}
      id="collection"
      className="relative py-28 lg:py-40 overflow-hidden"
    >
      <div className="pointer-events-none absolute inset-0 bg-emerald-grain" />

      <div className="relative mx-auto max-w-7xl px-6 lg:px-10">
        {/* Heading */}
        <div className="max-w-3xl">
          <Reveal>
            <p className="text-[10px] uppercase tracking-ultra text-gold-200/80">
              — The Collection · 2026
            </p>
          </Reveal>
          <Reveal delay={0.1}>
            <h2 className="mt-6 font-playfair italic text-5xl lg:text-7xl text-diamond-100 leading-[1.02]">
              Three pieces.<br />
              <span className="gold-text">Three women.</span><br />
              One standard.
            </h2>
          </Reveal>
          <Reveal delay={0.2}>
            <p className="mt-6 text-diamond-100/80 leading-relaxed max-w-xl">
              Choose the one that matches the room you walk into. Each ships
              with a hand-stamped certificate, lifetime servicing, and a
              numbered leather vault.
            </p>
          </Reveal>
        </div>

        {/* Interactive feature video — hover, click, and tab-change all react */}
        <Reveal delay={0.25}>
          <div className="mt-12">
            <ShowcaseVideo resetKey={piece.id} />
          </div>
        </Reveal>

        {/* Tabs */}
        <Reveal delay={0.3}>
          <div className="mt-12 flex flex-wrap gap-3">
            {PIECES.map((p, i) => (
              <button
                key={p.id}
                onClick={() => setActive(i)}
                className={`group relative rounded-full px-6 py-3 text-xs uppercase tracking-widest transition-all ${
                  active === i
                    ? 'bg-gold-shine text-noir-900 shadow-gold-soft'
                    : 'border border-gold-300/30 text-gold-100 hover:border-gold-300/60 hover:text-diamond-100'
                }`}
              >
                <span className="mr-2 font-playfair italic text-base">
                  {String(i + 1).padStart(2, '0')}
                </span>
                {p.name}
              </button>
            ))}
          </div>
        </Reveal>

        {/* Active piece */}
        <motion.div style={{ opacity: sectionOpacity }} className="mt-16 grid lg:grid-cols-12 gap-10 lg:gap-16 items-center">
          {/* 3D / image viewer */}
          <div className="lg:col-span-7 relative h-[420px] sm:h-[520px] lg:h-[600px] rounded-3xl glass-dark overflow-hidden emerald-border">
            <div className="absolute inset-0 grid place-items-center">
              <div className="h-[70%] w-[70%] rounded-full bg-radial-emerald animate-pulse-emerald" />
            </div>
            <PiecePhoto piece={piece} />
            {webglAvailable ? (
              <PieceCanvas
                caseColor={piece.caseColor}
                bezel={piece.bezel}
                dial={piece.dial}
              />
            ) : (
              <div
                className="absolute inset-0 z-[1] grid place-items-center p-8 text-center"
                role="img"
                aria-label={`${piece.name} watch preview`}
              >
                <img
                  src="/assets/diamond-watch.jpg"
                  alt=""
                  className="h-full w-full object-contain drop-shadow-[0_24px_60px_rgba(0,0,0,0.45)]"
                />
                <p className="absolute bottom-20 left-6 right-6 text-xs uppercase tracking-widest text-diamond-100/60">
                  3D preview unavailable · showing product image
                </p>
              </div>
            )}

            {/* Corner specs */}
            <div className="absolute top-6 left-6 right-6 flex items-start justify-between text-[10px] uppercase tracking-ultra text-diamond-100/70 z-10">
              <span>{piece.ref}</span>
              <span>Live · 3D View</span>
            </div>
            <div className="absolute bottom-6 left-6 right-6 flex items-end justify-between z-10">
              <span className="font-playfair italic text-3xl lg:text-4xl gold-text text-shadow-strong">
                {piece.name}
              </span>
              <span className="text-[10px] uppercase tracking-ultra text-diamond-100/50">
                Drag to rotate
              </span>
            </div>
          </div>

          {/* Copy column */}
          <div className="lg:col-span-5">
            <Reveal key={piece.id}>
              <div>
                <p className="text-[10px] uppercase tracking-ultra text-gold-200/80">
                  {piece.ref}
                </p>
                <h3 className="mt-3 font-playfair italic text-5xl lg:text-6xl text-diamond-100">
                  {piece.name}
                </h3>
                <p className="mt-6 text-diamond-100/80 leading-relaxed">
                  {piece.detail}
                </p>

                {/* Specs */}
                <ul className="mt-8 grid grid-cols-2 gap-3">
                  {piece.specs.map((s) => (
                    <li
                      key={s}
                      className="rounded-xl border border-gold-300/15 bg-noir-800/60 px-4 py-3 text-xs uppercase tracking-widest text-diamond-100/85"
                    >
                      <span className="text-gold-200 mr-2">✦</span>
                      {s}
                    </li>
                  ))}
                </ul>

                {/* Price + CTA */}
                <div className="mt-10 flex flex-wrap items-end justify-between gap-4">
                  <div>
                    <p className="text-[10px] uppercase tracking-ultra text-diamond-100/60">
                      From
                    </p>
                    <p className="font-playfair italic text-4xl gold-text">
                      {piece.price}
                    </p>
                  </div>
                  <a
                    href="#cta"
                    className="group inline-flex items-center gap-3 rounded-full bg-gold-shine bg-[length:200%_auto] px-6 py-3 text-xs font-semibold uppercase tracking-widest text-noir-900 shadow-gold-soft transition-all hover:bg-[position:100%_0]"
                  >
                    Reserve this piece
                    <span className="transition-transform group-hover:translate-x-1">→</span>
                  </a>
                </div>
              </div>
            </Reveal>
          </div>
        </motion.div>
      </div>
    </section>
  )
}
