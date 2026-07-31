import { useEffect, useRef } from 'react'
import * as THREE from 'three'

/* Floating dust implemented with direct Three.js Points. Pre-computed
 * positions, single geometry, additive blending, no per-frame allocations.
 * Pauses when the canvas is hidden or reduced-motion is requested. */
function makeField(count, aspect) {
  const positions = new Float32Array(count * 3)
  const colors = new Float32Array(count * 3)
  const drift = new Float32Array(count)
  const palette = [[0.78, 0.74, 0.62], [0.55, 0.7, 0.6], [0.86, 0.78, 0.62]]
  for (let i = 0; i < count; i += 1) {
    positions[i * 3] = (Math.random() - 0.5) * aspect * 6
    positions[i * 3 + 1] = (Math.random() - 0.5) * 4
    positions[i * 3 + 2] = -Math.random() * 2
    drift[i] = 0.0006 + Math.random() * 0.0014
    const c = palette[i % palette.length]
    colors[i * 3] = c[0]
    colors[i * 3 + 1] = c[1]
    colors[i * 3 + 2] = c[2]
  }
  return { positions, colors, drift }
}

export default function DustParticles({ enabled, reducedMotion, coarse }) {
  const canvasRef = useRef(null)

  useEffect(() => {
    if (!enabled || reducedMotion || !canvasRef.current) return undefined

    const canvas = canvasRef.current
    const scene = new THREE.Scene()
    const camera = new THREE.OrthographicCamera(-4, 4, 3, -3, 0.1, 20)
    camera.position.z = 10

    let renderer
    try {
      renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: false, powerPreference: 'low-power' })
    } catch {
      return undefined
    }

    if (!renderer?.domElement) {
      return undefined
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5))
    renderer.setClearColor(0x000000, 0)

    const geometry = new THREE.BufferGeometry()
    const material = new THREE.PointsMaterial({ size: 0.022, transparent: true, opacity: 0.22, depthWrite: false, vertexColors: true, blending: THREE.AdditiveBlending })
    const points = new THREE.Points(geometry, material)
    scene.add(points)

    const count = coarse ? 36 : 90
    let field
    let aspect = 1

    const resize = () => {
      const rect = canvas.parentElement?.getBoundingClientRect()
      const width = rect?.width || window.innerWidth
      const height = rect?.height || window.innerHeight
      aspect = width / Math.max(height, 1)
      camera.left = -aspect * 3
      camera.right = aspect * 3
      camera.updateProjectionMatrix()
      renderer.setSize(width, height, false)
      field = makeField(count, aspect)
      geometry.setAttribute('position', new THREE.BufferAttribute(field.positions, 3))
      geometry.setAttribute('color', new THREE.BufferAttribute(field.colors, 3))
    }

    resize()
    window.addEventListener('resize', resize, { passive: true })
    let frame = 0
    let last = 0
    let visible = true
    const onVisibility = () => {
      visible = !document.hidden
    }
    document.addEventListener('visibilitychange', onVisibility)
    const tick = (time) => {
      frame = requestAnimationFrame(tick)
      if (!visible) return
      const delta = Math.min(time - last, 32)
      last = time
      if (field && delta) {
        for (let i = 0; i < count; i += 1) {
          const y = i * 3 + 1
          field.positions[y] += field.drift[i] * delta
          if (field.positions[y] > 2.5) field.positions[y] = -2.5
        }
        geometry.attributes.position.needsUpdate = true
      }
      material.opacity = 0.18 + Math.sin(time * 0.0005) * 0.04
      renderer.render(scene, camera)
    }
    frame = requestAnimationFrame(tick)

    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('resize', resize)
      document.removeEventListener('visibilitychange', onVisibility)
      geometry.dispose()
      material.dispose()
      renderer.dispose()
      renderer.forceContextLoss?.()
    }
  }, [enabled, reducedMotion, coarse])

  return <canvas ref={canvasRef} className="pointer-events-none absolute inset-0 h-full w-full" aria-hidden="true" />
}
