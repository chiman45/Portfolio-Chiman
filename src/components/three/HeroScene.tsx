import { useEffect, useMemo, useRef, type RefObject } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { Stage, StudioLight } from './Stage'
import { Parts, box, cyl, mats, mirror, plate, sph, taper, tor, type PartDef } from './parts'
import { armour, heroState, pointer } from '../../lib/store'
import { useFinePointer, useReducedMotion } from '../../hooks/useMedia'

const PI = Math.PI

/* ------------------------------------------------------------------ */
/*  UNIT CHIMAN-01 — original procedural mech                          */
/* ------------------------------------------------------------------ */

const TORSO: PartDef[] = [
  taper([0.74, 0.62, 0.5, 1.5, 1.2], [0, 0.84, 0], 'gun'), // chest core
  taper([0.2, 0.46, 0.1, 1.5, 1], [0, 0.86, 0.33], 'dark'), // sternum
  cyl([0.14, 0.14, 0.08, 8], [0, 0.92, 0.38], 'steel', [PI / 2, 0, 0]), // reactor housing
  cyl([0.1, 0.1, 0.1, 24], [0, 0.92, 0.39], 'dark', [PI / 2, 0, 0]),
  ...mirror([
    plate([0.46, 0.34, 0.08, 0.09], [0.31, 0.96, 0.31], 'gun', [-0.2, 0.28, 0.08]), // pectoral armour
    box([0.3, 0.035, 0.02], [0.33, 1.05, 0.365], 'orange', [-0.2, 0.28, 0.08]),
    box([0.12, 0.02, 0.02], [0.4, 0.88, 0.37], 'steel', [-0.2, 0.28, 0.08]),
    box([0.2, 0.03, 0.05], [0.27, 0.66, 0.27], 'steel', [0, 0.3, 0.15]), // rib vents
    box([0.18, 0.03, 0.05], [0.26, 0.6, 0.27], 'steel', [0, 0.3, 0.15]),
    box([0.16, 0.03, 0.05], [0.25, 0.54, 0.27], 'steel', [0, 0.3, 0.15]),
    plate([0.34, 0.22, 0.05, 0.07], [0.31, 1.25, 0.1], 'gun', [-0.5, 0.35, 0.3]), // collar guard
    taper([0.14, 0.5, 0.4, 1.3, 1], [0.5, 0.8, -0.02], 'dark'), // flank
    cyl([0.022, 0.022, 0.42, 8], [0.31, 0.3, 0.12], 'steel', [0.1, 0, 0.18]), // waist piston
    cyl([0.035, 0.035, 0.1, 8], [0.34, 0.14, 0.12], 'dark', [0.1, 0, 0.18]),
    cyl([0.16, 0.16, 0.16, 10], [0.36, -0.1, 0], 'steel', [0, 0, PI / 2]), // hip joint
    cyl([0.09, 0.09, 0.2, 10], [0.38, -0.1, 0], 'orange', [0, 0, PI / 2]),
    taper([0.3, 0.9, 0.36, 1.2, 1.1], [0.31, -0.7, 0.02], 'gun'), // thigh
    plate([0.2, 0.5, 0.05, 0.05], [0.31, -0.62, 0.22], 'dark'),
    box([0.03, 0.4, 0.02], [0.31, -0.62, 0.25], 'orange'),
    cyl([0.07, 0.085, 0.62, 10], [0.26, 1.22, -0.42], 'steel', [-0.25, 0, -0.12]), // exhaust stack
    cyl([0.052, 0.052, 0.03, 10], [0.298, 1.525, -0.497], 'glow', [-0.25, 0, -0.12]),
    box([0.04, 0.6, 0.34], [0.46, 1.02, -0.4], 'gun', [0.15, 0, -0.2]), // dorsal fin
    tor([0.2, 0.022, PI], [0.17, 1.2, -0.12], 'rubber', [0, PI / 2, 0]), // neck cable
  ]),
  ...[0, 1, 2, 3].flatMap((i) => [
    box([0.54 - i * 0.03, 0.075, 0.36 - i * 0.01], [0, 0.47 - i * 0.1, 0.02], 'dark'), // abdomen segments
    box([0.58 - i * 0.03, 0.016, 0.38], [0, 0.42 - i * 0.1, 0.02], 'steel'),
  ]),
  cyl([0.03, 0.03, 0.42, 8], [0, 0.3, 0.2], 'rubber'), // spine cable
  taper([0.62, 0.22, 0.44, 1.1, 1], [0, -0.02, 0], 'gun'), // pelvis
  taper([0.18, 0.26, 0.1, 1.7, 1], [0, -0.04, 0.24], 'orange'),
  cyl([0.11, 0.14, 0.26, 10], [0, 1.3, -0.02], 'rubber'), // neck
  tor([0.135, 0.014], [0, 1.24, -0.02], 'steel', [PI / 2, 0, 0]),
  tor([0.128, 0.014], [0, 1.31, -0.02], 'steel', [PI / 2, 0, 0]),
  tor([0.12, 0.014], [0, 1.38, -0.02], 'steel', [PI / 2, 0, 0]),
  taper([0.66, 0.1, 0.5, 0.75, 0.8], [0, 1.17, 0], 'dark'), // collar
  box([0.72, 0.66, 0.26], [0, 0.86, -0.34], 'dark'), // power pack
  plate([0.44, 0.44, 0.06, 0.08], [0, 0.9, -0.49], 'gun'),

  /* ---- detail pass ---- */
  plate([0.14, 0.05, 0.02, 0.018], [0, 1.09, 0.365], 'orange'), // chest insignia
  plate([0.08, 0.03, 0.02, 0.01], [0, 1.04, 0.37], 'steel'),
  tor([0.158, 0.01], [0, 0.92, 0.425], 'dark'), // reactor bezel
  taper([0.3, 0.1, 0.06, 0.8, 1], [0, 1.24, 0.22], 'gun', [-0.3, 0, 0]), // throat guard
  plate([0.16, 0.12, 0.03, 0.03], [0, 0.13, 0.22], 'steel'), // waist buckle
  box([0.07, 0.015, 0.02], [0, 0.13, 0.24], 'glow'),
  box([0.66, 0.07, 0.06], [0, 0.07, 0.25], 'dark'), // front bumper
  box([0.3, 0.012, 0.02], [0, 0.085, 0.285], 'steel'),
  box([0.3, 0.012, 0.02], [0, 0.06, 0.285], 'steel'),
  box([0.5, 0.04, 0.03], [0, 1.2, -0.48], 'steel'), // pack handle
  box([0.34, 0.02, 0.02], [0, 0.78, -0.525], 'orange'),
  ...[0, 1, 2, 3].map((i) => box([0.3, 0.016, 0.03], [0, 1.02 - i * 0.05, -0.525], 'steel')), // pack radiator
  ...mirror([
    // pectoral vent slats
    box([0.17, 0.014, 0.02], [0.3, 0.985, 0.362], 'dark', [-0.2, 0.28, 0.08]),
    box([0.17, 0.014, 0.02], [0.3, 0.955, 0.366], 'dark', [-0.2, 0.28, 0.08]),
    box([0.17, 0.014, 0.02], [0.3, 0.925, 0.37], 'dark', [-0.2, 0.28, 0.08]),
    cyl([0.02, 0.02, 0.03, 6], [0.47, 1.06, 0.31], 'steel', [PI / 2, 0, 0]), // armour bolts
    cyl([0.02, 0.02, 0.03, 6], [0.15, 0.84, 0.36], 'steel', [PI / 2, 0, 0]),
    box([0.1, 0.05, 0.03], [0.23, 0.07, 0.285], 'glow'), // headlights
    box([0.12, 0.07, 0.02], [0.23, 0.07, 0.275], 'steel'),
    cyl([0.016, 0.016, 0.36, 6], [0.2, 0.45, 0.21], 'rubber', [0.15, 0, -0.22]), // hydraulic lines
    cyl([0.012, 0.012, 0.3, 6], [0.24, 0.42, 0.19], 'steel', [0.15, 0, -0.3]),
    plate([0.26, 0.3, 0.04, 0.06], [0.36, -0.2, 0.2], 'gun', [0.15, 0.2, 0]), // hip skirts
    box([0.18, 0.02, 0.02], [0.36, -0.1, 0.228], 'orange', [0.15, 0.2, 0]),
    box([0.05, 0.34, 0.36], [0.53, -0.2, 0], 'gun', [0, 0, 0.12]),
    box([0.02, 0.03, 0.2], [0.475, -0.5, 0.02], 'steel'), // thigh vents
    box([0.02, 0.03, 0.2], [0.482, -0.57, 0.02], 'steel'),
    box([0.02, 0.03, 0.2], [0.489, -0.64, 0.02], 'steel'),
    // back-mounted wing binders: read as a silhouette behind the shoulders
    plate([0.32, 0.86, 0.03, 0.09], [0.66, 1.16, -0.52], 'gun', [0.1, -0.45, -0.38]),
    plate([0.07, 0.6, 0.04, 0.012], [0.66, 1.16, -0.52], 'orange', [0.1, -0.45, -0.38]),
    box([0.02, 0.05, 0.02], [0.84, 1.52, -0.6], 'glow'),
    cyl([0.03, 0.03, 0.36, 8], [0.46, 1.0, -0.47], 'steel', [0, 0, -1.0]), // wing strut
    // thrusters
    cyl([0.06, 0.095, 0.2, 10], [0.22, 0.6, -0.52], 'steel', [PI / 2, 0, 0]),
    cyl([0.045, 0.045, 0.02, 10], [0.22, 0.6, -0.63], 'glow', [PI / 2, 0, 0]),
    // stowed wheels: alt-mode hardware carried on the pack
    cyl([0.19, 0.19, 0.11, 16], [0.47, 0.58, -0.34], 'rubber', [0, 0, PI / 2]),
    cyl([0.1, 0.1, 0.13, 8], [0.475, 0.58, -0.34], 'steel', [0, 0, PI / 2]),
    cyl([0.04, 0.04, 0.15, 8], [0.48, 0.58, -0.34], 'orange', [0, 0, PI / 2]),
  ]),
]

const HEAD: PartDef[] = [
  taper([0.44, 0.34, 0.5, 0.82, 0.86], [0, 0.33, -0.02], 'gun'), // cranium
  taper([0.34, 0.3, 0.1, 0.92, 1], [0, 0.25, 0.25], 'dark'), // face
  taper([0.46, 0.07, 0.24, 0.86, 0.6, -0.03], [0, 0.41, 0.2], 'gun'), // brow
  taper([0.26, 0.13, 0.16, 1.3, 1.1], [0, 0.06, 0.2], 'gun'), // jaw
  box([0.15, 0.012, 0.02], [0, 0.1, 0.305], 'steel'),
  box([0.15, 0.012, 0.02], [0, 0.13, 0.305], 'steel'),
  box([0.15, 0.012, 0.02], [0, 0.16, 0.305], 'steel'),
  taper([0.4, 0.3, 0.18, 0.85, 0.8], [0, 0.3, -0.3], 'dark'), // occiput
  taper([0.09, 0.16, 0.62, 0.5, 0.85, -0.04], [0, 0.57, -0.04], 'orange'), // crest
  ...mirror([
    plate([0.2, 0.26, 0.035, 0.05], [0.21, 0.2, 0.2], 'gun', [0, 0.75, 0.1]), // cheek guard
    cyl([0.11, 0.11, 0.07, 8], [0.25, 0.3, -0.02], 'steel', [0, 0, PI / 2]), // ear disc
    cyl([0.06, 0.06, 0.1, 8], [0.26, 0.3, -0.02], 'orange', [0, 0, PI / 2]),
    box([0.014, 0.42, 0.014], [0.29, 0.6, -0.1], 'steel', [-0.25, 0, -0.12]), // antenna
    box([0.04, 0.08, 0.06], [0.27, 0.42, -0.08], 'dark'),
    box([0.15, 0.028, 0.5], [0.13, 0.535, -0.05], 'orange', [0, 0, -0.3]), // crest plates
    box([0.03, 0.2, 0.3], [0.2, 0.48, -0.3], 'gun', [0.5, 0, 0.15]), // rear fin
  ]),

  /* ---- detail pass ---- */
  box([0.34, 0.012, 0.03], [0, 0.356, 0.305], 'steel'), // visor frame
  box([0.34, 0.012, 0.03], [0, 0.294, 0.305], 'steel'),
  taper([0.05, 0.11, 0.05, 0.6, 1], [0, 0.225, 0.31], 'gun'), // nasal ridge
  plate([0.16, 0.06, 0.02, 0.02], [0, 0.462, 0.212], 'orange', [-0.62, 0, 0]), // forehead plate
  box([0.03, 0.02, 0.02], [0, 0.462, 0.226], 'glow', [-0.62, 0, 0]),
  ...[0, 1, 2].map((i) => box([0.28, 0.02, 0.03], [0, 0.22 + i * 0.055, -0.395], 'steel')), // rear vents
  box([0.05, 0.1, 0.26], [0, 0.5, -0.34], 'orange', [0.5, 0, 0]), // crest tail
  ...mirror([
    box([0.07, 0.012, 0.02], [0.105, 0.245, 0.305], 'steel'), // cheek vents
    box([0.06, 0.012, 0.02], [0.1, 0.22, 0.305], 'steel'),
    taper([0.07, 0.16, 0.14, 1.3, 1], [0.165, 0.075, 0.2], 'dark'), // mandibles
    box([0.02, 0.1, 0.02], [0.115, 0.09, 0.275], 'steel', [0, 0, 0.2]),
    tor([0.125, 0.012], [0.292, 0.3, -0.02], 'dark', [0, PI / 2, 0]), // ear ring
    cyl([0.022, 0.022, 0.12, 8], [0.27, 0.3, -0.02], 'glow', [0, 0, PI / 2]),
    plate([0.2, 0.12, 0.02, 0.03], [0.228, 0.42, 0.02], 'dark', [0, PI / 2, 0]), // temple panels
    box([0.012, 0.02, 0.14], [0.238, 0.42, 0.02], 'orange'),
    box([0.022, 0.03, 0.022], [0.315, 0.802, -0.152], 'glow'), // antenna tips
    box([0.03, 0.12, 0.03], [0.28, 0.5, -0.09], 'steel', [-0.25, 0, -0.12]), // antenna mount
    box([0.04, 0.03, 0.2], [0.2, 0.52, 0.02], 'gun', [0, 0, -0.3]), // crest rails
  ]),
]

/** Right arm, relative to the shoulder joint. The left arm is the same group mirrored. */
const ARM: PartDef[] = [
  sph(0.17, [0, 0, 0], 'steel'),
  taper([0.52, 0.34, 0.62, 0.72, 0.8], [0.2, 0.1, 0], 'gun', [0, 0, -0.2]), // pauldron
  box([0.4, 0.035, 0.5], [0.235, 0.29, 0], 'orange', [0, 0, -0.2]),
  box([0.05, 0.34, 0.54], [0.47, -0.02, 0], 'gun', [0, 0, -0.28]), // outer skirt
  box([0.02, 0.05, 0.3], [0.5, 0, 0], 'glow', [0, 0, -0.28]),
  plate([0.5, 0.3, 0.04, 0.07], [0.2, 0.02, 0.32], 'dark', [0.1, 0, -0.2]), // front skirt
  cyl([0.03, 0.03, 0.05, 6], [0.06, 0.08, 0.345], 'steel', [PI / 2, 0, 0]),
  cyl([0.03, 0.03, 0.05, 6], [0.34, 0.02, 0.345], 'steel', [PI / 2, 0, 0]),
  cyl([0.11, 0.095, 0.5, 10], [0.2, -0.42, 0], 'rubber'), // upper arm
  taper([0.26, 0.38, 0.3, 1.15, 1.1], [0.26, -0.4, 0], 'gun'),
  cyl([0.02, 0.02, 0.46, 6], [0.1, -0.42, 0.13], 'steel'), // piston
  cyl([0.125, 0.125, 0.28, 12], [0.22, -0.74, 0], 'steel', [0, 0, PI / 2]), // elbow
  cyl([0.07, 0.07, 0.3, 12], [0.22, -0.74, 0], 'orange', [0, 0, PI / 2]),
  taper([0.3, 0.6, 0.36, 0.78, 0.8], [0.24, -1.12, 0.08], 'gun', [-0.2, 0, 0]), // forearm
  box([0.31, 0.2, 0.05], [0.24, -1.05, 0.27], 'orange', [-0.2, 0, 0]),
  box([0.1, 0.5, 0.1], [0.36, -1.1, -0.05], 'dark', [-0.2, 0, 0]),

  /* ---- detail pass ---- */
  box([0.03, 0.1, 0.42], [0.34, 0.31, 0], 'gun', [0, 0, -0.2]), // pauldron fins
  box([0.03, 0.07, 0.3], [0.14, 0.34, 0], 'gun', [0, 0, -0.2]),
  ...[0, 1, 2].map((i) => box([0.2, 0.014, 0.02], [0.21, 0.07 - i * 0.045, 0.345], 'steel', [0.1, 0, -0.2])), // skirt vents
  plate([0.56, 0.06, 0.05, 0.02], [0.2, -0.13, 0.31], 'gun', [0.1, 0, -0.2]), // skirt rim
  tor([0.14, 0.018, PI], [0.03, -0.14, 0.08], 'rubber', [0, 0, -PI / 2]), // shoulder hose
  box([0.2, 0.014, 0.02], [0.26, -0.3, 0.165], 'steel'), // upper-arm panel lines
  box([0.2, 0.014, 0.02], [0.26, -0.36, 0.16], 'steel'),
  box([0.1, 0.03, 0.02], [0.26, -0.5, 0.155], 'orange'),
  box([0.02, 0.26, 0.2], [0.405, -0.4, 0], 'dark'), // outer arm plate
  taper([0.2, 0.14, 0.1, 0.8, 1], [0.22, -0.74, 0.17], 'gun'), // elbow guard
  cyl([0.045, 0.045, 0.52, 8], [0.43, -1.08, 0.12], 'steel', [-0.2, 0, 0]), // forearm barrel
  cyl([0.03, 0.03, 0.04, 8], [0.43, -1.34, 0.065], 'glow', [-0.2, 0, 0]),
  cyl([0.06, 0.06, 0.08, 8], [0.43, -0.92, 0.15], 'dark', [-0.2, 0, 0]),
  box([0.31, 0.014, 0.05], [0.24, -1.2, 0.235], 'steel', [-0.2, 0, 0]), // forearm vents
  box([0.31, 0.014, 0.05], [0.24, -1.26, 0.222], 'steel', [-0.2, 0, 0]),
]

/** The arm that sits under the headline stays neutral so the blended type never crosses orange. */
const ARM_PLAIN: PartDef[] = ARM.map((d) =>
  d.p[1] > -0.2 && (d.m === 'orange' || d.m === 'glow') ? { ...d, m: 'dark' as const } : d,
)

/* ---------- internals: hidden inside the armour until the unit is opened ---------- */
const SKELETON: PartDef[] = [
  // spine: alternating vertebrae and discs from pelvis to neck
  ...Array.from({ length: 11 }, (_, i) =>
    cyl([i % 2 ? 0.035 : 0.055, i % 2 ? 0.035 : 0.055, 0.1, 8], [0, 0.0 + i * 0.125, -0.07], i % 2 ? 'dark' : 'steel'),
  ),
  cyl([0.03, 0.03, 0.74, 8], [0, 1.02, 0], 'steel', [0, 0, PI / 2]), // shoulder axle
  cyl([0.03, 0.03, 0.6, 8], [0, -0.1, 0], 'steel', [0, 0, PI / 2]), // hip axle
  ...mirror([
    box([0.02, 0.34, 0.26], [0.3, 0.84, -0.02], 'dark'), // logic boards
    box([0.024, 0.02, 0.2], [0.3, 0.94, -0.02], 'glow'),
    box([0.024, 0.02, 0.14], [0.3, 0.86, -0.02], 'glow'),
    box([0.024, 0.02, 0.2], [0.3, 0.78, -0.02], 'glow'),
    cyl([0.06, 0.06, 0.3, 10], [0.12, 0.3, 0], 'orange'), // power cells
    cyl([0.045, 0.045, 0.34, 10], [0.12, 0.3, 0], 'steel'),
    cyl([0.02, 0.02, 0.36, 6], [0.2, 0.6, -0.04], 'steel', [0, 0, 0.5]), // struts
    tor([0.16, 0.012, PI], [0.12, 0.58, 0.02], 'rubber', [0, PI / 2, 0]), // coolant loop
  ]),
]

/** Reactor gyroscope, skeleton and (in the head) the processor core. */
function Internals({ open }: { open: RefObject<number> }) {
  const gyro = useRef<THREE.Group>(null)
  const ringA = useRef<THREE.Mesh>(null)
  const ringB = useRef<THREE.Mesh>(null)
  const coreRef = useRef<THREE.Mesh>(null)
  const M = mats()

  useFrame((state, dt) => {
    const o = open.current
    const speed = 0.8 + o * 3
    if (ringA.current) ringA.current.rotation.x += dt * speed
    if (ringB.current) ringB.current.rotation.y += dt * speed * 1.3
    if (gyro.current) gyro.current.scale.setScalar(1 + o * 0.5)
    if (coreRef.current) coreRef.current.scale.setScalar(1 + Math.sin(state.clock.elapsedTime * 3) * 0.07)
  })

  return (
    <group>
      <Parts defs={SKELETON} />
      <group ref={gyro} position={[0, 0.86, 0.02]}>
        <mesh ref={coreRef} material={M.glow}>
          <icosahedronGeometry args={[0.1, 1]} />
        </mesh>
        <mesh ref={ringA} material={M.steel}>
          <torusGeometry args={[0.19, 0.014, 8, 48]} />
        </mesh>
        <mesh ref={ringB} material={M.orange} rotation={[PI / 2, 0, 0]}>
          <torusGeometry args={[0.155, 0.012, 8, 48]} />
        </mesh>
      </group>
    </group>
  )
}

/** Processor core that lives inside the head. */
function Processor({ open }: { open: RefObject<number> }) {
  const cage = useRef<THREE.Mesh>(null)
  const M = mats()
  const wire = useMemo(() => new THREE.MeshBasicMaterial({ color: '#080808', wireframe: true }), [])
  useFrame((_, dt) => {
    if (!cage.current) return
    cage.current.rotation.y += dt * (0.6 + open.current * 2)
    cage.current.rotation.x += dt * 0.3
  })
  return (
    <group position={[0, 0.33, -0.02]}>
      <mesh material={M.glow}>
        <octahedronGeometry args={[0.075, 0]} />
      </mesh>
      <mesh ref={cage} material={wire}>
        <icosahedronGeometry args={[0.14, 1]} />
      </mesh>
      <mesh material={M.dark} position={[0, -0.16, 0]}>
        <boxGeometry args={[0.22, 0.02, 0.26]} />
      </mesh>
      <mesh material={M.steel} position={[0, -0.25, 0]}>
        <cylinderGeometry args={[0.04, 0.05, 0.18, 8]} />
      </mesh>
    </group>
  )
}

/** "CHIMAN" lettering across the visor, drawn to a texture in the site's display face. */
function NamePlate() {
  const invalidate = useThree((s) => s.invalidate)
  const { texture, material } = useMemo(() => {
    const canvas = document.createElement('canvas')
    canvas.width = 1024
    canvas.height = 152
    const texture = new THREE.CanvasTexture(canvas)
    texture.colorSpace = THREE.SRGBColorSpace
    texture.anisotropy = 8
    const material = new THREE.MeshBasicMaterial({ map: texture, transparent: true, toneMapped: false })
    return { texture, material }
  }, [])

  useEffect(() => {
    const font = '800 112px "Unbounded Variable", "Arial Black", sans-serif'
    const draw = () => {
      const canvas = texture.image as HTMLCanvasElement
      const ctx = canvas.getContext('2d')
      if (!ctx) return
      ctx.clearRect(0, 0, canvas.width, canvas.height)
      ctx.font = font
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      ctx.fillStyle = '#0a0a0a'
      ctx.fillText('CHIMAN', canvas.width / 2, canvas.height / 2 + 6, canvas.width - 60)
      texture.needsUpdate = true
      invalidate()
    }
    draw()
    // redraw once the display face has loaded, so the plate never keeps the fallback font
    document.fonts.load(font, 'CHIMAN').then(draw, () => {})
    return () => {
      texture.dispose()
      material.dispose()
    }
  }, [texture, material, invalidate])

  // a child of the visor, so it flickers and goes dark with it
  return (
    <mesh material={material} position={[0, 0, 0.0105]}>
      <planeGeometry args={[0.28, 0.0416]} />
    </mesh>
  )
}

const BASE_YAW = -0.5
const clamp = THREE.MathUtils.clamp
const damp = THREE.MathUtils.damp

function Mech() {
  const root = useRef<THREE.Group>(null)
  const head = useRef<THREE.Group>(null)
  const armR = useRef<THREE.Group>(null)
  const armL = useRef<THREE.Group>(null)
  const visor = useRef<THREE.Mesh>(null)
  const core = useRef<THREE.Group>(null)
  const halo = useRef<THREE.Group>(null)
  const explode = useRef(heroState.explode)
  const open = useRef(0)
  const invalidate = useThree((s) => s.invalidate)
  const hit = useMemo(() => new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false }), [])

  // under reduced motion the canvas renders on demand, so ask for a frame when the armour toggles
  useEffect(() => armour.subscribe(() => invalidate()), [invalidate])
  const reduced = useReducedMotion()
  const fine = useFinePointer()
  const M = mats()

  useFrame((state, dt) => {
    if (!root.current || !head.current) return
    const t = state.clock.elapsedTime
    const rect = state.gl.domElement.getBoundingClientRect()
    // 0 while the hero fills the screen → 1 once it has scrolled away
    // (measured from page scroll, because the hero stays pinned while the next section slides over it)
    const p = clamp(window.scrollY / Math.max(rect.height, 1), 0, 1)
    const target = armour.open ? 1 : 0
    open.current = reduced ? target : damp(open.current, target, 3.2, dt)
    const o = open.current
    explode.current = reduced ? 0 : heroState.explode + p * p * 0.18
    // the chest light and visor are mounted on the armour, so they go dark as it lifts away
    const lit = 1 - o
    // head lifts clear of the neck and the arms slide off the shoulder axle
    head.current.position.y = 1.36 + o * 0.42
    if (armR.current) armR.current.position.x = 0.7 + o * 0.55
    if (armL.current) armL.current.position.x = -0.7 - o * 0.55
    if (reduced) {
      visor.current?.scale.set(lit, lit, 1)
      core.current?.scale.setScalar(lit)
    }

    // Where is the cursor relative to the mech's head on screen?
    let tx = 0
    let ty = 0
    if (!reduced) {
      if (fine && pointer.active) {
        tx = clamp((pointer.x - (rect.left + rect.width * 0.5)) / (window.innerWidth * 0.5), -1, 1)
        ty = clamp((pointer.y - (rect.top + rect.height * 0.3)) / (window.innerHeight * 0.6), -1, 1)
      } else {
        tx = Math.sin(t * 0.5) * 0.55
        ty = Math.sin(t * 0.37) * 0.2
      }
    }

    const h = head.current
    h.rotation.y = damp(h.rotation.y, tx * 0.6, 4.5, dt)
    h.rotation.x = damp(h.rotation.x, ty * 0.38, 4.5, dt)
    h.rotation.z = damp(h.rotation.z, -tx * 0.07, 4.5, dt)

    const r = root.current
    r.rotation.y = damp(r.rotation.y, BASE_YAW + tx * 0.16 + p * 0.9, 3, dt)
    r.rotation.x = damp(r.rotation.x, ty * 0.04, 3, dt)

    if (!reduced) {
      // idle servo motion
      r.position.y = Math.sin(t * 0.9) * 0.014
      if (armR.current) armR.current.rotation.x = Math.sin(t * 0.7) * 0.03 + ty * 0.04
      if (armL.current) armL.current.rotation.x = Math.sin(t * 0.7 + 1.3) * 0.03 - ty * 0.04
      if (visor.current) {
        visor.current.scale.x = (0.94 + Math.sin(t * 3.1) * 0.03 + (Math.sin(t * 17) > 0.96 ? -0.4 : 0)) * lit
        visor.current.scale.y = lit
      }
      if (core.current) core.current.scale.setScalar((1 + Math.sin(t * 2.2) * 0.08) * lit)
      if (halo.current) halo.current.rotation.z = t * 0.12
    }

    const cam = state.camera
    cam.position.x = damp(cam.position.x, -p * 1.7 + tx * 0.12, 3, dt)
    cam.position.y = damp(cam.position.y, 1.28 + p * 0.7 - ty * 0.08, 3, dt)
    // pull back when the unit is open so the separated armour stays in frame
    cam.position.z = damp(cam.position.z, 4.9 - p * 1.0 + o * 1.0, 3, dt)
    cam.lookAt(0, 1.2 + p * 0.25 - o * 0.1, 0)
  })

  const toggle = (e: { stopPropagation: () => void }) => {
    e.stopPropagation()
    armour.toggle()
  }

  return (
    <>
      {/* targeting halo behind the unit */}
      <group ref={halo} position={[0.05, 1.35, -1.2]} scale={0.84}>
        <mesh material={M.dark}>
          <torusGeometry args={[1.62, 0.005, 6, 96]} />
        </mesh>
        <mesh material={M.glow}>
          <torusGeometry args={[1.62, 0.014, 6, 48, 0.8]} />
        </mesh>
        <mesh material={M.dark} rotation={[0, 0, 2.4]}>
          <torusGeometry args={[1.74, 0.012, 6, 48, 0.4]} />
        </mesh>
      </group>

      <group ref={root} rotation={[0, BASE_YAW, 0]}>
        <Parts defs={TORSO} explode={explode} open={open} center={0.8} reach={1.05} />
        <Internals open={open} />
        {/* invisible click targets: body and head */}
        <mesh material={hit} position={[0, 0.6, 0]} onClick={toggle}>
          <boxGeometry args={[2.5, 2.1, 0.9]} />
        </mesh>
        <mesh material={hit} position={[0, 1.8, 0]} onClick={toggle}>
          <boxGeometry args={[0.8, 0.9, 0.8]} />
        </mesh>
        {/* chest reactor: a lit disc behind a dark frame — inverted triangle, inner triangle and struts to the rim */}
        <group ref={core} position={[0, 0.92, 0.44]}>
          <mesh material={M.glow} rotation={[PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.136, 0.136, 0.016, 40]} />
          </mesh>
          <group position={[0, 0, 0.012]}>
            {[0, 1, 2].map((i) => (
              <group key={i} rotation={[0, 0, (i * 2 * PI) / 3]}>
                <mesh material={M.dark} position={[0, 0.055, 0]}>
                  <boxGeometry args={[0.2, 0.013, 0.012]} />
                </mesh>
                <mesh material={M.dark} position={[0, 0.025, 0]}>
                  <boxGeometry args={[0.092, 0.011, 0.012]} />
                </mesh>
                <mesh material={M.dark} position={[0.036, 0.094, 0]}>
                  <boxGeometry args={[0.012, 0.078, 0.012]} />
                </mesh>
                <mesh material={M.dark} position={[-0.036, 0.094, 0]}>
                  <boxGeometry args={[0.012, 0.078, 0.012]} />
                </mesh>
              </group>
            ))}
            <mesh material={M.dark} position={[0, -0.08, 0]}>
              <boxGeometry args={[0.012, 0.06, 0.012]} />
            </mesh>
          </group>
        </group>

        <group ref={head} position={[0, 1.36, 0]} scale={1.2}>
          <Parts defs={HEAD} explode={explode} open={open} center={0.33} reach={0.42} />
          <Processor open={open} />
          <mesh ref={visor} material={M.glow} position={[0, 0.325, 0.303]}>
            <boxGeometry args={[0.3, 0.045, 0.02]} />
            <NamePlate />
          </mesh>
        </group>

        <group ref={armR} position={[0.7, 1.02, 0]}>
          <Parts defs={ARM} explode={explode} open={open} center={-0.4} reach={0.22} />
        </group>
        <group ref={armL} position={[-0.7, 1.02, 0]} scale={[-1, 1, 1]}>
          <Parts defs={ARM_PLAIN} explode={explode} open={open} center={-0.4} reach={0.22} />
        </group>
      </group>
    </>
  )
}

export default function HeroScene({ className, paused }: { className?: string; paused?: boolean }) {
  return (
    <Stage className={className} camera={{ position: [0, 1.28, 4.9], fov: 30 }} interactive paused={paused}>
      <StudioLight />
      <Mech />
    </Stage>
  )
}
