import { useRef, useMemo, Suspense } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import {
  Float,
  Environment,
  Lightformer,
  MeshDistortMaterial,
  Icosahedron,
  Torus,
  Stars,
  AdaptiveDpr,
  AdaptiveEvents,
} from '@react-three/drei'
import * as THREE from 'three'

const isMobile =
  typeof navigator !== 'undefined' &&
  /iPhone|iPad|iPod|Android/i.test(navigator.userAgent)

/**
 * The central morphing "core" — a distorted icosahedron with a neon,
 * slightly metallic material. Rotates slowly and reacts to the pointer.
 */
function Core({ scroll }) {
  const ref = useRef()

  useFrame((state, delta) => {
    if (!ref.current) return
    ref.current.rotation.y += delta * 0.18
    ref.current.rotation.x += delta * 0.05
    // Subtle parallax toward the pointer
    const { x, y } = state.pointer
    ref.current.rotation.y += x * delta * 0.4
    ref.current.rotation.x += -y * delta * 0.2
    // Gentle scale pulse tied to scroll depth
    const s = 1 + scroll.current * 0.12
    ref.current.scale.setScalar(THREE.MathUtils.lerp(ref.current.scale.x, s, 0.05))
  })

  return (
    <Float speed={1.4} rotationIntensity={0.4} floatIntensity={0.8}>
      <Icosahedron ref={ref} args={[1.35, isMobile ? 4 : 16]}>
        <MeshDistortMaterial
          color="#7f5bff"
          emissive="#22e1ff"
          emissiveIntensity={0.35}
          roughness={0.15}
          metalness={0.9}
          distort={0.38}
          speed={1.6}
        />
      </Icosahedron>
    </Float>
  )
}

/** Orbiting neon rings around the core. */
function Rings() {
  const g = useRef()
  useFrame((state, delta) => {
    if (g.current) g.current.rotation.z += delta * 0.12
  })
  return (
    <group ref={g} rotation={[Math.PI / 3, 0, 0]}>
      <Torus args={[2.6, 0.012, 16, 120]}>
        <meshStandardMaterial
          color="#22e1ff"
          emissive="#22e1ff"
          emissiveIntensity={2}
          toneMapped={false}
        />
      </Torus>
      <Torus args={[3.15, 0.008, 16, 120]} rotation={[0.5, 0.3, 0]}>
        <meshStandardMaterial
          color="#ff4ecd"
          emissive="#ff4ecd"
          emissiveIntensity={1.6}
          toneMapped={false}
        />
      </Torus>
    </group>
  )
}

/** Drifting particle field for depth. */
function Particles({ count = isMobile ? 800 : 2200 }) {
  const ref = useRef()
  const positions = useMemo(() => {
    const arr = new Float32Array(count * 3)
    for (let i = 0; i < count; i++) {
      // Distribute in a spherical shell around the core
      const r = 6 + Math.random() * 10
      const theta = Math.random() * Math.PI * 2
      const phi = Math.acos(2 * Math.random() - 1)
      arr[i * 3] = r * Math.sin(phi) * Math.cos(theta)
      arr[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta)
      arr[i * 3 + 2] = r * Math.cos(phi)
    }
    return arr
  }, [count])

  useFrame((state, delta) => {
    if (ref.current) ref.current.rotation.y += delta * 0.02
  })

  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          count={count}
          array={positions}
          itemSize={3}
        />
      </bufferGeometry>
      <pointsMaterial
        size={0.02}
        color="#9a9aff"
        transparent
        opacity={0.7}
        sizeAttenuation
        depthWrite={false}
      />
    </points>
  )
}

/** Camera that eases with scroll to add a sense of travel. */
function ScrollCamera({ scroll }) {
  useFrame((state) => {
    const t = scroll.current
    state.camera.position.z = THREE.MathUtils.lerp(state.camera.position.z, 6 - t * 1.5, 0.05)
    state.camera.position.y = THREE.MathUtils.lerp(state.camera.position.y, t * 0.8, 0.05)
    state.camera.lookAt(0, 0, 0)
  })
  return null
}

export default function Scene({ scroll, onCreated }) {
  return (
    <div className="scene-layer">
    <Canvas
      dpr={isMobile ? 1 : [1, 2]}
      gl={{ antialias: !isMobile, alpha: true, powerPreference: 'high-performance' }}
      camera={{ position: [0, 0, 6], fov: 45 }}
      performance={{ min: 0.5 }}
      onCreated={onCreated}
    >
      <color attach="background" args={['#05050a']} />
      <fog attach="fog" args={['#05050a', 8, 22]} />

      <ambientLight intensity={0.35} />
      <directionalLight position={[5, 5, 5]} intensity={1.1} color="#ffffff" />
      <pointLight position={[-6, -3, -4]} intensity={40} color="#7f5bff" />
      <pointLight position={[6, 2, 4]} intensity={30} color="#22e1ff" />

      <Suspense fallback={null}>
        {/* Offset the hero composition toward the right so it clears the
            left-aligned copy and isn't clipped by the fixed nav. Push it
            further out and scale it down on mobile to keep text readable. */}
        <group
          position={isMobile ? [2.4, -0.6, -0.5] : [1.6, -0.35, 0]}
          scale={isMobile ? 0.8 : 1}
        >
          <Core scroll={scroll} />
          <Rings />
        </group>
        <Particles />
        {!isMobile && <Stars radius={40} depth={30} count={1200} factor={3} fade speed={0.5} />}
        {/* Procedural environment for reflections — no external HDR fetch. */}
        <Environment resolution={256}>
          <Lightformer intensity={2} color="#7f5bff" position={[-4, 2, 4]} scale={[6, 6, 1]} />
          <Lightformer intensity={2.4} color="#22e1ff" position={[4, -1, 3]} scale={[6, 6, 1]} />
          <Lightformer intensity={1.2} color="#ff4ecd" position={[0, 4, -4]} scale={[8, 3, 1]} />
        </Environment>
      </Suspense>

      <ScrollCamera scroll={scroll} />

      <AdaptiveDpr pixelated />
      <AdaptiveEvents />
    </Canvas>
    </div>
  )
}
