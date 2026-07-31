export default function ShimmerLayer({ enabled = true }) {
  if (!enabled) return null

  return (
    <div className="pointer-events-none absolute inset-0 z-20 overflow-hidden" aria-hidden="true">
      <div className="hero-sheen absolute -left-[35%] top-[-20%] h-[145%] w-[22%] rotate-[18deg] bg-gradient-to-r from-transparent via-gold-100/[0.14] to-transparent blur-2xl" />
      <div className="hero-sapphire-sheen absolute -left-[30%] top-[-15%] hidden h-[140%] w-[16%] rotate-[18deg] bg-gradient-to-r from-transparent via-sky-100/[0.08] to-transparent blur-3xl sm:block" />
    </div>
  )
}
