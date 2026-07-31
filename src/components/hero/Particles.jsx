import { useEffect, useRef } from 'react'
import * as THREE from 'three'
import { useReducedMotion } from 'framer-motion'

const DESKTOP_DUST = 110
const MOBILE_DUST = 42
const SPARKLES = 10

function createField(count, aspect, sparkle = false) {
  const positions = new Float32Array(count * 3)
  const colors = new Float32Array(count * 3)
  const velocities = new Float32Array(count)
  const palette = sparkle
    ? [[0.45, 0.82, 0.66], [0.88, 0.72, 0.42], [0.82, 0.9, 0.96]]
    : [[0.76, 0.82, 0.77], [0.54, 0.72, 0.62], [0.92, 0.78, 0.55]]

  for (let i = 0; i < count; i += 1) {
    positions[i * 3] = (Math.random() - 0.5) * aspect * 7
    positions[i * 3 + 1] = (Math.random() - 0.5) * 6
    positions[i * 3 + 2] = sparkle ? Math.random() * 0.8 : Math.random() * -1.5
    velocities[i] = 0.0008 + Math.random() * (sparkle ? 0.0012 : 0.0018)
    const color = palette[i % palette.length]
    colors[i * 3] = color[0]
    colors[i * 3 + 1] = color[1]
    colors[i * 3 + 2] = color[2]
  }

  return { positions, colors, velocities }
}

export default function Particles({ enabled = true }) {
  const canvasRef = useRef(null)
  const reducedMotion = useReducedMotion()

  useEffect(() => {
    if (!enabled || reducedMotion || !canvasRef.current) return undefined

    const canvas = canvasRef.current
    const scene = new THREE.Scene()
    const camera = new THREE.OrthographicCamera(-4, 4, 3, -3, 0.1, 20)
    camera.position.z = 10
    const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: false, powerPreference: 'low-power' })
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5))
    renderer.setClearColor(0x000000, 0)

    const dustGeometry = new THREE.BufferGeometry()
    const sparkleGeometry = new THREE.BufferGeometry()
    const dustMaterial = new THREE.PointsMaterial({ size: 0.025, transparent: true, opacity: 0.3, depthWrite: false, vertexColors: true, blending: THREE.AdditiveBlending })
    const sparkleMaterial = new THREE.PointsMaterial({ size: 0.07, transparent: true, opacity: 0.65, depthWrite: false, vertexColors: true, blending: THREE.AdditiveBlending })
    const dust = new THREE.Points(dustGeometry, dustMaterial)
    const sparkles = new THREE.Points(sparkleGeometry, sparkleMaterial)
    scene.add(dust, sparkles)

    const coarse = window.matchMedia?.('(pointer: coarse), (hover: none)').matches
    const dustCount = coarse ? MOBILE_DUST : DESKTOP_DUST
    let aspect = 1
    let dustField
    let sparkleField

    const resize = () => {
      const rect = canvas.parentElement?.getBoundingClientRect()
      const width = rect?.width || window.innerWidth
      const height = rect?.height || window.innerHeight
      aspect = width / Math.max(height, 1)
      camera.left = -aspect * 3.5
      camera.right = aspect * 3.5
      camera.top = 3
      camera.bottom = -3
      camera.updateProjectionMatrix()
      renderer.setSize(width, height, false)
      dustField = createField(dustCount, aspect)
      sparkleField = createField(SPARKLES, aspect, true)
      dustGeometry.setAttribute('position', new THREE.BufferAttribute(dustField.positions, 3))
      dustGeometry.setAttribute('color', new THREE.BufferAttribute(dustField.colors, 3))
      sparkleGeometry.setAttribute('position', new THREE.BufferAttribute(sparkleField.positions, 3))
      sparkleGeometry.setAttribute('color', new THREE.BufferAttribute(sparkleField.colors, 3))
    }

    resize()
    window.addEventListener('resize', resize, { passive: true })
    let frame = 0
    let lastTime = 0
    const render = (time) => {
      frame = requestAnimationFrame(render)
      const delta = Math.min(time - lastTime, 34)
      lastTime = time
      if (dustField && delta) {
        for (let i = 0; i < dustCount; i += 1) {
          const yIndex = i * 3 + 1
          dustField.positions[yIndex] += dustField.velocities[i] * delta
          if (dustField.positions[yIndex] > 3) dustField.positions[yIndex] = -3
        }
        dustGeometry.attributes.position.needsUpdate = true
      }
      if (sparkleField) {
        sparkleMaterial.opacity = 0.42 + (Math.sin(time * 0.0014) + 1) * 0.14
        sparkleGeometry.attributes.position.needsUpdate = false
      }
      renderer.render(scene, camera)
    }
    frame = requestAnimationFrame(render)

    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('resize', resize)
      dustGeometry.dispose()
      sparkleGeometry.dispose()
      dustMaterial.dispose()
      sparkleMaterial.dispose()
      renderer.dispose()
      renderer.forceContextLoss?.()
    }
  }, [enabled, reducedMotion])

  return <canvas ref={canvasRef} className="pointer-events-none absolute inset-0 h-full w-full" aria-hidden="true" />
}
