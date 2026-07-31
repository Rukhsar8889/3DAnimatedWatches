/* No added light wash. Keep only a faint bottom shadow for polish. */
export default function Overlay() {
  return (
    <div className="pointer-events-none absolute inset-0 z-10" aria-hidden="true">
      <div className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-noir-900/35 to-transparent" />
    </div>
  )
}
