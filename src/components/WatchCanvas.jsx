import { Suspense } from 'react'
import { Canvas } from '@react-three/fiber'
import {
  Environment,
  ContactShadows,
  PerspectiveCamera,
} from '@react-three/drei'
import Watch3D from './Watch3D'

/**
 * Wraps Watch3D in a Canvas with luxury lighting.
 * Pass `scroll` (0..1) to drive camera tilt or skip for static hero.
 */
export default function WatchCanvas({
  cameraPosition = [0, 0, 4.5],
  cameraFov = 35,
  withEnvironment = true,
  className = '',
}) {
  return (
    <div className={`absolute inset-0 ${className}`}>
      <Canvas shadows dpr={[1, 2]} gl={{ antialias: true, alpha: true }}>
        <PerspectiveCamera makeDefault position={cameraPosition} fov={cameraFov} />

        {/* Lighting rig */}
        <ambientLight intensity={0.35} />
        <directionalLight
          position={[5, 5, 5]}
          intensity={1.2}
          color="#F5E8C7"
          castShadow
        />
        <directionalLight
          position={[-5, -2, 3]}
          intensity={0.6}
          color="#F4D4D4"
        />
        <pointLight position={[0, 0, 3]} intensity={0.8} color="#D4AF7A" />

        <Suspense fallback={null}>
          {withEnvironment && (
            <Environment preset="studio" environmentIntensity={0.6} />
          )}
          <Watch3D />
          <ContactShadows
            position={[0, -2.4, 0]}
            opacity={0.55}
            scale={8}
            blur={2.4}
            far={4}
            color="#000000"
          />
        </Suspense>
      </Canvas>
    </div>
  )
}
