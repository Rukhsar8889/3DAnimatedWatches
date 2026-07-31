import useIdleBreath from '../../hooks/useIdleBreath'

/* Metallic shimmer — extremely low-opacity, slow, premium. */
export default function GoldShimmer({ enabled, reducedMotion }) {
  const breath = useIdleBreath(11_000)
  if (!enabled || reducedMotion) return null
  const opacity = 0.06 + breath * 0.05
  return (
    <div className="pointer-events-none absolute inset-0 z-20" aria-hidden="true">
      <div
        className="hero-gold absolute -left-[30%] top-[-20%] h-[140%] w-[20%] rotate-[18deg] blur-3xl"
        style={{
          background: 'linear-gradient(90deg, transparent 0%, rgba(234,197,140,.4) 50%, transparent 100%)',
          opacity,
        }}
      />
    </div>
  )
}
