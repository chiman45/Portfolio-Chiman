import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { Stage, StudioLight } from './Stage'
import { Parts, box, cyl, mats, mirror, plate, sph, taper, tor, type PartDef } from './parts'
import { pointer } from '../../lib/store'
import { useFinePointer, useReducedMotion } from '../../hooks/useMedia'

const PI = Math.PI

/* Scout-class bust: white ceramic shell over a dark frame, single optic. Deliberately unlike CHIMAN-01. */

const HEAD: PartDef[] = [
  taper([0.46, 0.4, 0.58, 0.8, 0.8], [0, 0.42, -0.04], 'white'), // shell
  taper([0.34, 0.38, 0.1, 0.85, 1], [0, 0.3, 0.26], 'dark'), // face mask
  taper([0.5, 0.1, 0.32, 0.85, 0.55, -0.04], [0, 0.57, 0.18], 'white'), // cowl brow
  taper([0.2, 0.1, 0.14, 1.5, 1.2], [0, 0.08, 0.24], 'white'), // chin
  cyl([0.13, 0.13, 0.1, 20], [0, 0.36, 0.3], 'steel', [PI / 2, 0, 0]), // optic housing
  cyl([0.095, 0.095, 0.12, 20], [0, 0.36, 0.3], 'dark', [PI / 2, 0, 0]),
  tor([0.135, 0.012], [0, 0.36, 0.355], 'gun'),
  box([0.03, 0.14, 0.44], [0, 0.69, -0.06], 'orange'), // sensor fin
  box([0.1, 0.012, 0.02], [0, 0.17, 0.315], 'steel'),
  box([0.1, 0.012, 0.02], [0, 0.2, 0.315], 'steel'),
  taper([0.4, 0.34, 0.16, 0.85, 0.8], [0, 0.36, -0.36], 'dark'),
  ...mirror([
    box([0.05, 0.44, 0.5], [0.25, 0.36, -0.02], 'white', [0, 0, 0.08]), // side shell
    cyl([0.15, 0.15, 0.07, 24], [0.29, 0.32, -0.02], 'steel', [0, 0, PI / 2]), // audio disc
    cyl([0.1, 0.1, 0.09, 24], [0.3, 0.32, -0.02], 'dark', [0, 0, PI / 2]),
    cyl([0.035, 0.035, 0.11, 12], [0.31, 0.32, -0.02], 'orange', [0, 0, PI / 2]),
    box([0.02, 0.1, 0.02], [0.14, 0.22, 0.31], 'steel', [0, 0, 0.3]), // cheek struts
    plate([0.16, 0.2, 0.03, 0.04], [0.2, 0.14, 0.2], 'white', [0, 0.8, 0]),
  ]),
]

const BODY: PartDef[] = [
  // segmented neck
  ...[0, 1, 2, 3, 4].map((i) => cyl([0.1 + i * 0.008, 0.1 + i * 0.008, 0.045, 14], [0, -0.04 - i * 0.065, -0.02], i % 2 ? 'steel' : 'dark')),
  cyl([0.07, 0.07, 0.4, 10], [0, -0.18, -0.02], 'rubber'),
  taper([0.8, 0.5, 0.5, 1.6, 1.15], [0, -0.68, 0], 'dark'), // chest frame
  taper([0.7, 0.12, 0.52, 0.7, 0.8], [0, -0.38, 0], 'white'), // collar
  taper([0.22, 0.4, 0.08, 1.4, 1], [0, -0.66, 0.3], 'white'), // sternum plate
  box([0.14, 0.02, 0.02], [0, -0.56, 0.35], 'orange'),
  cyl([0.05, 0.05, 0.03, 16], [0, -0.7, 0.345], 'glow', [PI / 2, 0, 0]),
  box([0.7, 0.5, 0.2], [0, -0.66, -0.32], 'gun'),
  ...mirror([
    plate([0.42, 0.34, 0.07, 0.09], [0.33, -0.6, 0.28], 'white', [-0.15, 0.3, 0.1]), // chest plates
    box([0.2, 0.02, 0.02], [0.36, -0.52, 0.335], 'dark', [-0.15, 0.3, 0.1]),
    sph(0.16, [0.72, -0.48, 0], 'steel'),
    taper([0.46, 0.3, 0.56, 0.7, 0.8], [0.9, -0.4, 0], 'white', [0, 0, -0.22]), // shoulder shell
    box([0.3, 0.02, 0.4], [0.93, -0.235, 0], 'orange', [0, 0, -0.22]),
    cyl([0.11, 0.1, 0.5, 10], [0.9, -0.9, 0], 'rubber'),
    taper([0.26, 0.4, 0.3, 1.1, 1.1], [0.95, -0.9, 0], 'white'),
    tor([0.26, 0.02, PI * 0.9], [0.2, -0.22, -0.2], 'rubber', [0.3, PI / 2, 0]), // neck cables
    tor([0.2, 0.016, PI * 0.9], [0.12, -0.2, -0.26], 'rubber', [0.5, PI / 2, 0]),
    cyl([0.016, 0.016, 0.3, 6], [0.12, -0.2, 0.08], 'steel', [0.2, 0, -0.35]), // neck pistons
  ]),
]

const clamp = THREE.MathUtils.clamp
const damp = THREE.MathUtils.damp

function Bust() {
  const root = useRef<THREE.Group>(null)
  const head = useRef<THREE.Group>(null)
  const optic = useRef<THREE.Mesh>(null)
  const reduced = useReducedMotion()
  const fine = useFinePointer()
  const M = mats()

  useFrame((state, dt) => {
    if (!root.current || !head.current || reduced) return
    const t = state.clock.elapsedTime
    const rect = state.gl.domElement.getBoundingClientRect()
    let tx = Math.sin(t * 0.45) * 0.5
    let ty = Math.sin(t * 0.3) * 0.15
    if (fine && pointer.active) {
      tx = clamp((pointer.x - (rect.left + rect.width * 0.5)) / (window.innerWidth * 0.5), -1, 1)
      ty = clamp((pointer.y - (rect.top + rect.height * 0.35)) / (window.innerHeight * 0.6), -1, 1)
    }
    // parallax: bust swings slightly as the section scrolls through the viewport
    const s = clamp((rect.top + rect.height / 2 - window.innerHeight / 2) / window.innerHeight, -1, 1)

    head.current.rotation.y = damp(head.current.rotation.y, tx * 0.5 - 0.15, 4, dt)
    head.current.rotation.x = damp(head.current.rotation.x, ty * 0.35 + Math.sin(t * 0.8) * 0.02, 4, dt)
    head.current.rotation.z = damp(head.current.rotation.z, tx * -0.1, 4, dt)
    root.current.rotation.y = damp(root.current.rotation.y, 0.4 + tx * 0.15 + s * 0.45, 3, dt)
    root.current.position.y = 0.1 + Math.sin(t * 0.8) * 0.012
    if (optic.current) optic.current.scale.setScalar(1 + Math.sin(t * 2.4) * 0.07 - (Math.sin(t * 0.9) > 0.985 ? 0.6 : 0))
  })

  return (
    <group ref={root} position={[0, 0.1, 0]} rotation={[0, 0.55, 0]}>
      <Parts defs={BODY} />
      <group ref={head}>
        <Parts defs={HEAD} />
        <mesh ref={optic} material={M.glow} position={[0, 0.36, 0.362]} rotation={[PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.06, 0.06, 0.01, 24]} />
        </mesh>
      </group>
    </group>
  )
}

export default function BustScene({ className }: { className?: string }) {
  return (
    <Stage className={className} camera={{ position: [0, 0.12, 4.1], fov: 28 }}>
      <StudioLight />
      <Bust />
    </Stage>
  )
}
