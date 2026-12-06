import { useRef, type RefObject } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { Stage, StudioLight } from './Stage'
import { Parts, box, cyl, mats, plate, taper, type PartDef } from './parts'
import { pointer } from '../../lib/store'
import { useFinePointer, useReducedMotion } from '../../hooks/useMedia'

const PI = Math.PI
const clamp = THREE.MathUtils.clamp
const damp = THREE.MathUtils.damp

/* Mechanical hand reaching toward the contact panel. Fingers are real joint chains so they can curl. */

const PALM: PartDef[] = [
  taper([0.5, 0.56, 0.16, 1.12, 1], [0, 0.28, 0], 'gun'),
  plate([0.4, 0.4, 0.04, 0.07], [0, 0.3, 0.09], 'dark'),
  cyl([0.07, 0.07, 0.03, 20], [0, 0.3, 0.115], 'steel', [PI / 2, 0, 0]),
  cyl([0.045, 0.045, 0.035, 20], [0, 0.3, 0.12], 'glow', [PI / 2, 0, 0]),
  box([0.44, 0.03, 0.18], [0, 0.03, 0], 'orange'),
  plate([0.46, 0.5, 0.03, 0.08], [0, 0.29, -0.09], 'gun'),
  box([0.3, 0.02, 0.02], [0, 0.44, -0.11], 'orange'),
  // wrist + forearm
  cyl([0.15, 0.15, 0.1, 12], [0, -0.06, 0], 'steel'),
  cyl([0.1, 0.12, 0.3, 10], [0, -0.24, 0], 'rubber'),
  cyl([0.018, 0.018, 0.34, 6], [0.15, -0.22, 0.06], 'steel', [0, 0, 0.12]),
  cyl([0.018, 0.018, 0.34, 6], [-0.15, -0.22, 0.06], 'steel', [0, 0, -0.12]),
  cyl([0.018, 0.018, 0.34, 6], [0, -0.22, -0.13], 'steel'),
  taper([0.34, 1.0, 0.3, 1.15, 1.1], [0, -0.9, 0], 'gun'),
  plate([0.24, 0.7, 0.04, 0.06], [0, -0.86, 0.17], 'dark'),
  box([0.04, 0.6, 0.02], [0, -0.86, 0.2], 'orange'),
  cyl([0.19, 0.19, 0.08, 12], [0, -0.42, 0], 'steel'),
]

interface FingerProps {
  position: [number, number, number]
  rotation?: [number, number, number]
  lengths: [number, number, number]
  width: number
  index: number
  curls: RefObject<number[]>
}

function Finger({ position, rotation, lengths, width, index, curls }: FingerProps) {
  const j0 = useRef<THREE.Group>(null)
  const j1 = useRef<THREE.Group>(null)
  const j2 = useRef<THREE.Group>(null)
  const M = mats()

  useFrame(() => {
    const c = curls.current[index] ?? 0
    if (j0.current) j0.current.rotation.x = c * 0.9
    if (j1.current) j1.current.rotation.x = c * 1.2
    if (j2.current) j2.current.rotation.x = c * 0.9
  })

  const seg = (len: number, w: number, tip = false) => (
    <>
      <mesh material={M.steel} rotation={[0, 0, PI / 2]}>
        <cylinderGeometry args={[w * 0.55, w * 0.55, w * 1.15, 10]} />
      </mesh>
      <mesh material={M.gun} position={[0, len / 2, 0]}>
        <boxGeometry args={[w, len * 0.82, w * 0.9]} />
      </mesh>
      <mesh material={tip ? M.orange : M.dark} position={[0, len / 2, w * 0.46]}>
        <boxGeometry args={[w * 0.6, len * 0.5, 0.02]} />
      </mesh>
    </>
  )

  return (
    <group position={position} rotation={rotation}>
      <group ref={j0}>
        {seg(lengths[0], width)}
        <group ref={j1} position={[0, lengths[0], 0]}>
          {seg(lengths[1], width * 0.92)}
          <group ref={j2} position={[0, lengths[1], 0]}>
            {seg(lengths[2], width * 0.84, true)}
          </group>
        </group>
      </group>
    </group>
  )
}

function Hand() {
  const root = useRef<THREE.Group>(null)
  const curls = useRef<number[]>([0.15, 0.15, 0.15, 0.15, 0.15])
  const reduced = useReducedMotion()
  const fine = useFinePointer()

  useFrame((state, dt) => {
    if (!root.current || reduced) return
    const t = state.clock.elapsedTime
    const rect = state.gl.domElement.getBoundingClientRect()
    let tx = Math.sin(t * 0.4) * 0.4
    let ty = Math.sin(t * 0.3) * 0.2
    let reach = 0.5 + Math.sin(t * 0.6) * 0.5
    if (fine && pointer.active) {
      const dx = (pointer.x - (rect.left + rect.width * 0.5)) / (window.innerWidth * 0.5)
      const dy = (pointer.y - (rect.top + rect.height * 0.5)) / (window.innerHeight * 0.5)
      tx = clamp(dx, -1, 1)
      ty = clamp(dy, -1, 1)
      // fingers open as the cursor comes closer
      reach = clamp(1.2 - Math.hypot(dx, dy), 0, 1)
    }
    const r = root.current
    r.rotation.y = damp(r.rotation.y, 0.35 + tx * 0.45, 3, dt)
    r.rotation.x = damp(r.rotation.x, 0.1 + ty * 0.25, 3, dt)
    r.rotation.z = damp(r.rotation.z, -0.35 - tx * 0.12, 3, dt)
    r.position.y = Math.sin(t * 0.8) * 0.03

    for (let i = 0; i < 5; i++) {
      const wave = Math.sin(t * 1.4 - i * 0.55) * 0.08
      const target = 0.55 - reach * 0.45 + wave
      curls.current[i] = damp(curls.current[i], target, 5, dt)
    }
  })

  return (
    <group ref={root} rotation={[0.1, 0.35, -0.35]}>
      <Parts defs={PALM} />
      <Finger index={1} curls={curls} position={[-0.21, 0.58, 0]} lengths={[0.3, 0.22, 0.17]} width={0.11} rotation={[0, 0, 0.06]} />
      <Finger index={2} curls={curls} position={[-0.07, 0.6, 0]} lengths={[0.34, 0.25, 0.18]} width={0.115} rotation={[0, 0, 0.02]} />
      <Finger index={3} curls={curls} position={[0.07, 0.59, 0]} lengths={[0.31, 0.23, 0.17]} width={0.11} rotation={[0, 0, -0.03]} />
      <Finger index={4} curls={curls} position={[0.2, 0.55, 0]} lengths={[0.24, 0.18, 0.14]} width={0.095} rotation={[0, 0, -0.1]} />
      {/* thumb */}
      <Finger index={0} curls={curls} position={[-0.3, 0.16, 0.04]} lengths={[0.22, 0.18, 0.15]} width={0.12} rotation={[0.2, -0.7, 0.95]} />
    </group>
  )
}

export default function HandScene({ className }: { className?: string }) {
  return (
    <Stage className={className} camera={{ position: [0, 0.05, 4.5], fov: 30 }}>
      <StudioLight />
      <Hand />
    </Stage>
  )
}
