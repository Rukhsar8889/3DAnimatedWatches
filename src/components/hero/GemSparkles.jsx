import { useEffect, useRef } from 'react'

/* Tiny randomized glints placed around the watch. Each glint flashes
 * for a brief moment on a randomized cadence using pure CSS keyframes
 * so there is no per-frame work. */
const GEMS = [
  { top: '42%', left: '36%', size: 6, delay: 1200, color: '#52B58A' },
  { top: '46%', left: '44%', size: 4, delay: 2800, color: '#D49955' },
  { top: '52%', left: '40%', size: 5, delay: 4400, color: '#8DCFB0' },
  { top: '38%', left: '54%', size: 5, delay: 6200, color: '#EAC58C' },
  { top: '50%', left: '58%', size: 4, delay: 7600, color: '#52B58A' },
  { top: '44%', left: '60%', size: 6, delay: 9500, color: '#D49955' },
]

export default function GemSparkles({ enabled, reducedMotion }) {
  if (!enabled || reducedMotion) return null
  return (
    <div className="pointer-events-none absolute inset-0 z-30" aria-hidden="true">
      {GEMS.map((g, i) => (
        <span
          key={i}
          className="hero-gem absolute rounded-full"
          style={{
            top: g.top,
            left: g.left,
            width: g.size,
            height: g.size,
            background: `radial-gradient(circle, ${g.color} 0%, rgba(255,255,255,.6) 35%, transparent 70%)`,
            boxShadow: `0 0 ${g.size * 4}px ${g.color}`,
            animation: `heroGem ${6 + (i % 3)}s ease-in-out ${g.delay}ms infinite`,
            opacity: 0.6,
          }}
        />
      ))}
    </div>
  )
}
