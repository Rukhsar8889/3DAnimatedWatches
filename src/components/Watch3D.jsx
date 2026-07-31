import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { Float, Sparkles } from '@react-three/drei'

/**
 * Diamond-studded lady's watch, built from primitives so we never
 * depend on external assets. Replace this component with a
 * <Gltf src="/watch.glb" /> once the customer supplies a model.
 */
export default function Watch3D({
  position = [0, 0, 0],
  scale = 1,
  autoRotate = true,
  float = true,
}) {
  const group = useRef()

  useFrame((state, delta) => {
    if (autoRotate && group.current) {
      group.current.rotation.y += delta * 0.35
    }
  })

  const Watch = (
    <group ref={group} position={position} scale={scale}>
      {/* Watch case — rose gold torus */}
      <mesh castShadow receiveShadow>
        <torusGeometry args={[1.0, 0.18, 32, 96]} />
        <meshStandardMaterial
          color="#D4AF7A"
          metalness={1}
          roughness={0.18}
        />
      </mesh>

      {/* Inner bezel */}
      <mesh>
        <torusGeometry args={[0.92, 0.06, 24, 80]} />
        <meshStandardMaterial
          color="#F5E8C7"
          metalness={1}
          roughness={0.25}
        />
      </mesh>

      {/* Watch face */}
      <mesh position={[0, 0, 0]}>
        <cylinderGeometry args={[0.9, 0.9, 0.06, 64]} />
        <meshStandardMaterial
          color="#0A0A0A"
          metalness={0.6}
          roughness={0.25}
        />
      </mesh>

      {/* Mother-of-pearl face shimmer */}
      <mesh position={[0, 0, 0.04]}>
        <cylinderGeometry args={[0.78, 0.78, 0.005, 64]} />
        <meshStandardMaterial
          color="#F4D4D4"
          metalness={0.5}
          roughness={0.4}
          emissive="#F4D4D4"
          emissiveIntensity={0.08}
        />
      </mesh>

      {/* Diamond markers around the bezel */}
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
              emissive="#F5E8C7"
              emissiveIntensity={0.6}
              metalness={0.9}
              roughness={0.05}
            />
          </mesh>
        )
      })}

      {/* Watch hands */}
      <mesh position={[0, 0, 0.06]} rotation={[0, 0, -Math.PI / 4]}>
        <boxGeometry args={[0.04, 0.5, 0.01]} />
        <meshStandardMaterial color="#F5E8C7" metalness={1} roughness={0.2} />
      </mesh>
      <mesh position={[0, 0, 0.07]} rotation={[0, 0, Math.PI / 6]}>
        <boxGeometry args={[0.025, 0.7, 0.01]} />
        <meshStandardMaterial color="#D4AF7A" metalness={1} roughness={0.2} />
      </mesh>

      {/* Center pin */}
      <mesh position={[0, 0, 0.085]}>
        <sphereGeometry args={[0.05, 24, 24]} />
        <meshStandardMaterial color="#D4AF7A" metalness={1} roughness={0.15} />
      </mesh>

      {/* Crown (winding knob) */}
      <mesh position={[1.18, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.08, 0.08, 0.1, 24]} />
        <meshStandardMaterial color="#D4AF7A" metalness={1} roughness={0.2} />
      </mesh>

      {/* Strap links — top */}
      {Array.from({ length: 5 }).map((_, i) => (
        <mesh key={`t-${i}`} position={[0, 1.2 + i * 0.18, 0]}>
          <boxGeometry args={[0.7, 0.18, 0.12]} />
          <meshStandardMaterial color="#A8884A" metalness={0.9} roughness={0.4} />
        </mesh>
      ))}
      {/* Strap links — bottom */}
      {Array.from({ length: 5 }).map((_, i) => (
        <mesh key={`b-${i}`} position={[0, -1.2 - i * 0.18, 0]}>
          <boxGeometry args={[0.7, 0.18, 0.12]} />
          <meshStandardMaterial color="#A8884A" metalness={0.9} roughness={0.4} />
        </mesh>
      ))}
    </group>
  )

  if (float) {
    return (
      <Float speed={1.2} rotationIntensity={0.15} floatIntensity={0.6}>
        <Sparkles
          count={40}
          scale={6}
          size={3}
          speed={0.4}
          color="#F5E8C7"
          opacity={0.7}
        />
        {Watch}
      </Float>
    )
  }
  return Watch
}
