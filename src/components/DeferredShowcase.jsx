import { lazy, Suspense, useEffect, useRef, useState } from 'react'

const Showcase = lazy(() => import('./Showcase'))

export default function DeferredShowcase() {
  const [ready, setReady] = useState(false)
  const sectionRef = useRef(null)

  useEffect(() => {
    const section = sectionRef.current
    if (!section) return undefined
    if (!('IntersectionObserver' in window)) {
      setReady(true)
      return undefined
    }
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setReady(true)
        observer.disconnect()
      }
    }, { rootMargin: '700px 0px' })
    observer.observe(section)
    return () => observer.disconnect()
  }, [])

  return (
    <div ref={sectionRef} className="min-h-[520px]" aria-busy={!ready}>
      {ready ? (
        <Suspense fallback={<div className="min-h-[520px]" role="status">Loading collection…</div>}>
          <Showcase />
        </Suspense>
      ) : (
        <div className="min-h-[520px]" aria-hidden="true" />
      )}
    </div>
  )
}
