import { useMemo, useRef, type ReactNode, type RefObject } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { Stage, StudioLight } from './Stage'
import { Parts, box, cyl, mats, plate, taper, type PartDef } from './parts'
import { pointer } from '../../lib/store'
import { useFinePointer, useReducedMotion } from '../../hooks/useMedia'

const PI = Math.PI
const clamp = THREE.MathUtils.clamp
const damp = THREE.MathUtils.damp

/*
 * Mechanical hand reaching toward the contact panel — and how it gets built.
 *
 * It does not simply appear. Three everyday devices float in first: a phone, a tablet and a laptop.
 * They converge and transform, each becoming a different part of the hand:
 *   phone   → splits into five strips, which become the thumb and four fingers
 *   tablet  → becomes the palm
 *   laptop  → folds shut, stands on end and becomes the forearm
 * As the shells arrive in position they break up into the hand's mechanical parts, and the fingers
 * unfurl from a fist. `progress` (0 = devices, 1 = hand) drives the whole sequence.
 */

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

type V3 = [number, number, number]

interface FingerDef {
  index: number
  position: V3
  rotation: V3
  lengths: V3
  width: number
}

/** index 0 is the thumb; 1–4 run index finger → little finger. */
const FINGERS: FingerDef[] = [
  { index: 0, position: [-0.3, 0.16, 0.04], lengths: [0.22, 0.18, 0.15], width: 0.12, rotation: [0.2, -0.7, 0.95] },
  { index: 1, position: [-0.21, 0.58, 0], lengths: [0.3, 0.22, 0.17], width: 0.11, rotation: [0, 0, 0.06] },
  { index: 2, position: [-0.07, 0.6, 0], lengths: [0.34, 0.25, 0.18], width: 0.115, rotation: [0, 0, 0.02] },
  { index: 3, position: [0.07, 0.59, 0], lengths: [0.31, 0.23, 0.17], width: 0.11, rotation: [0, 0, -0.03] },
  { index: 4, position: [0.2, 0.55, 0], lengths: [0.24, 0.18, 0.14], width: 0.095, rotation: [0, 0, -0.1] },
]

/* ---------- timeline helpers ---------- */
const smooth = (a: number, b: number, x: number) => {
  const k = clamp((x - a) / (b - a), 0, 1)
  return k * k * (3 - 2 * k)
}
/** When device shells hand over to the real hand parts. */
const swapAt = (t: number) => smooth(0.6, 0.8, t)
/** When the fingers open out of a fist. */
const unfurlAt = (t: number) => smooth(0.76, 1, t)

function Finger({ def, pose, progress }: { def: FingerDef; pose: RefObject<number[]>; progress: RefObject<number> }) {
  const outer = useRef<THREE.Group>(null)
  const j0 = useRef<THREE.Group>(null)
  const j1 = useRef<THREE.Group>(null)
  const j2 = useRef<THREE.Group>(null)
  const M = mats()
  const { lengths, width } = def

  useFrame(() => {
    const c = pose.current[def.index] ?? 0
    if (j0.current) j0.current.rotation.x = c * 0.9
    if (j1.current) j1.current.rotation.x = c * 1.2
    if (j2.current) j2.current.rotation.x = c * 0.9
    // each finger grows out of its own knuckle as the phone strip hands over to it
    if (outer.current) outer.current.scale.setScalar(Math.max(swapAt(progress.current), 0.001))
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
    <group ref={outer} position={def.position} rotation={def.rotation}>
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

/* ---------- the three devices ---------- */
const STRIP_W = 0.084
const PHONE_H = 0.8

/** One of the five vertical strips the phone is built from. */
const phoneStrip = (i: number): PartDef[] => [
  box([STRIP_W - 0.002, PHONE_H, 0.04], [0, 0, 0], 'gun'),
  box([STRIP_W, PHONE_H - 0.1, 0.006], [0, 0, 0.021], 'dark'), // screen
  box([STRIP_W, 0.025, 0.008], [0, 0.26 - (i % 3) * 0.09, 0.025], i % 2 ? 'steel' : 'glow'), // UI rows
  box([STRIP_W, 0.018, 0.008], [0, 0.02 - ((i + 1) % 3) * 0.08, 0.025], 'steel'),
  ...(i === 2 ? [box([STRIP_W, 0.07, 0.008], [0, -0.26, 0.025], 'orange')] : []),
  ...(i === 4 ? [cyl([0.022, 0.022, 0.012, 12], [0, 0.33, -0.024], 'steel', [PI / 2, 0, 0])] : []), // camera
]

const TABLET: PartDef[] = [
  box([0.7, 0.9, 0.04], [0, 0, 0], 'gun'),
  box([0.62, 0.82, 0.006], [0, 0, 0.021], 'dark'), // screen
  box([0.4, 0.03, 0.008], [-0.08, 0.3, 0.025], 'glow'),
  box([0.28, 0.02, 0.008], [-0.14, 0.23, 0.025], 'steel'),
  plate([0.5, 0.3, 0.008, 0.04], [0, 0.0, 0.025], 'orange'),
  box([0.22, 0.02, 0.008], [-0.14, -0.24, 0.025], 'steel'),
  box([0.34, 0.02, 0.008], [-0.08, -0.3, 0.025], 'steel'),
  cyl([0.02, 0.02, 0.01, 12], [0, 0.425, 0.021], 'steel', [PI / 2, 0, 0]),
]

const LAPTOP_BASE: PartDef[] = [
  box([1.1, 0.05, 0.7], [0, 0, 0], 'gun'),
  box([0.94, 0.008, 0.36], [0, 0.028, -0.1], 'dark'), // keyboard well
  ...[0, 1, 2, 3].map((i) => box([0.88, 0.012, 0.055], [0, 0.034, -0.23 + i * 0.085], 'steel')), // key rows
  box([0.3, 0.008, 0.17], [0, 0.028, 0.22], 'steel'), // trackpad
  box([0.12, 0.012, 0.012], [0.42, 0.03, 0.3], 'glow'), // status light
]
/** Lid, modelled standing up from the hinge so it can fold forward onto the base. */
const LAPTOP_LID: PartDef[] = [
  box([1.1, 0.7, 0.03], [0, 0.35, 0], 'gun'),
  box([1.0, 0.6, 0.006], [0, 0.36, 0.016], 'dark'), // display
  box([0.5, 0.025, 0.008], [-0.2, 0.56, 0.02], 'glow'),
  box([0.34, 0.02, 0.008], [-0.28, 0.48, 0.02], 'steel'),
  box([0.56, 0.02, 0.008], [-0.17, 0.42, 0.02], 'steel'),
  box([0.26, 0.02, 0.008], [-0.32, 0.36, 0.02], 'orange'),
  box([0.44, 0.02, 0.008], [-0.23, 0.3, 0.02], 'steel'),
  box([0.3, 0.02, 0.008], [-0.3, 0.24, 0.02], 'steel'),
  plate([0.26, 0.26, 0.008, 0.04], [0.3, 0.38, 0.02], 'orange'),
  cyl([0.03, 0.03, 0.9, 8], [0, 0, 0], 'steel', [0, 0, PI / 2]), // hinge
]

interface Pose {
  p: V3
  r: V3
  s: V3 | number
}
const vec = (s: V3 | number) => (typeof s === 'number' ? new THREE.Vector3(s, s, s) : new THREE.Vector3(...s))

/**
 * A device shell that travels from where the device floats (`from`) to the hand part it becomes (`to`),
 * then shrinks away as the real mechanical parts take over.
 */
function Shell({
  from,
  to,
  delay,
  phase = 0,
  progress,
  children,
}: {
  from: Pose
  to: Pose
  delay: number
  /** Offset of the idle float, so separate devices bob out of step (strips of one device share it). */
  phase?: number
  progress: RefObject<number>
  children: ReactNode
}) {
  const ref = useRef<THREE.Group>(null)
  const k = useMemo(
    () => ({
      p0: new THREE.Vector3(...from.p),
      p1: new THREE.Vector3(...to.p),
      q0: new THREE.Quaternion().setFromEuler(new THREE.Euler(...from.r)),
      q1: new THREE.Quaternion().setFromEuler(new THREE.Euler(...to.r)),
      s0: vec(from.s),
      s1: vec(to.s),
    }),
    [from, to],
  )

  useFrame(({ clock }) => {
    const g = ref.current
    if (!g) return
    const t = progress.current
    const move = smooth(delay, delay + 0.5, t)
    const swap = swapAt(t)
    g.visible = swap < 0.995
    if (!g.visible) return
    g.position.lerpVectors(k.p0, k.p1, move)
    // idle float while it is still a device
    g.position.y += Math.sin(clock.elapsedTime * 0.9 + phase) * 0.03 * (1 - move)
    g.quaternion.slerpQuaternions(k.q0, k.q1, move)
    g.scale.lerpVectors(k.s0, k.s1, move).multiplyScalar(1 - swap)
  })

  return <group ref={ref}>{children}</group>
}

function Laptop({ progress }: { progress: RefObject<number> }) {
  const lid = useRef<THREE.Group>(null)
  useFrame(() => {
    // open and leaning back → folded flat onto the keyboard
    if (lid.current) lid.current.rotation.x = THREE.MathUtils.lerp(-0.35, PI / 2, smooth(0, 0.3, progress.current))
  })
  return (
    <>
      <Parts defs={LAPTOP_BASE} />
      <group ref={lid} position={[0, 0.025, -0.35]}>
        <Parts defs={LAPTOP_LID} />
      </group>
    </>
  )
}

/* Where each device floats before the transformation, and what it turns into. */
const PHONE_FROM: Pose = { p: [-0.82, 0.58, 0], r: [0, 0.25, 0.06], s: 0.9 }
const TABLET_FROM: Pose = { p: [0.1, 0.56, 0], r: [0, -0.3, -0.06], s: 0.72 }
const TABLET_TO: Pose = { p: [0, 0.28, 0], r: [0, 0, 0], s: [0.71, 0.62, 4] }
const LAPTOP_FROM: Pose = { p: [-0.34, -0.5, 0], r: [0.5, -0.35, 0], s: 0.66 }
const LAPTOP_TO: Pose = { p: [0, -0.9, 0], r: [0, 0, PI / 2], s: [0.9, 4, 0.43] }

/** Each phone strip starts in its slot in the phone and ends lying along one finger. */
const STRIPS = FINGERS.map((f, i) => {
  const length = f.lengths[0] + f.lengths[1] + f.lengths[2]
  const centre = new THREE.Vector3(0, length / 2, 0).applyEuler(new THREE.Euler(...f.rotation))
  return {
    defs: phoneStrip(i),
    from: {
      p: new THREE.Vector3((i - 2) * STRIP_W * 0.9, 0, 0)
        .applyEuler(new THREE.Euler(...PHONE_FROM.r))
        .add(new THREE.Vector3(...PHONE_FROM.p))
        .toArray() as V3,
      r: PHONE_FROM.r,
      s: PHONE_FROM.s,
    },
    to: {
      p: [f.position[0] + centre.x, f.position[1] + centre.y, f.position[2] + centre.z] as V3,
      r: f.rotation,
      s: [f.width / STRIP_W, length / PHONE_H, (f.width * 0.9) / 0.04] as V3,
    },
    delay: 0.08 + i * 0.02,
  }
})

/** Seconds for a full transformation. */
const DURATION = 3.4
/** Seconds the devices are left on show before the first transformation starts. */
const HOLD = 1.1

function Hand() {
  const root = useRef<THREE.Group>(null)
  const hand = useRef<THREE.Group>(null)
  const curls = useRef<number[]>([0.15, 0.15, 0.15, 0.15, 0.15])
  const pose = useRef<number[]>([1.4, 1.4, 1.4, 1.4, 1.4])
  const progress = useRef(0)
  const explode = useRef(0.5)
  const goal = useRef(0) // 0 = devices, 1 = hand
  const started = useRef(false)
  const hold = useRef(HOLD)
  const reduced = useReducedMotion()
  const fine = useFinePointer()
  const invalidate = useThree((s) => s.invalidate)
  const hit = useMemo(() => new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false }), [])

  useFrame((state, dt) => {
    if (!root.current) return
    const t = state.clock.elapsedTime
    const rect = state.gl.domElement.getBoundingClientRect()

    // the build starts by itself the first time the scene is properly on screen
    if (!started.current && rect.top < window.innerHeight * 0.62) {
      started.current = true
      goal.current = 1
    }
    if (reduced) progress.current = started.current ? goal.current : 1
    else if (started.current && hold.current > 0) hold.current -= dt
    else progress.current = clamp(progress.current + ((goal.current > progress.current ? 1 : -1) * dt) / DURATION, 0, 1)
    if (Math.abs(progress.current - goal.current) < 1e-3) progress.current = goal.current

    const p = progress.current
    const swap = swapAt(p)
    const built = unfurlAt(p)
    explode.current = (1 - swap) * 0.28
    if (hand.current) hand.current.visible = swap > 0.004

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
    if (reduced) {
      tx = 0
      ty = 0
      reach = 0.6
    }

    // the devices face the camera; the finished hand takes its reaching pose and follows the cursor
    const turn = smooth(0.35, 0.9, p)
    const r = root.current
    r.rotation.y = damp(r.rotation.y, (0.35 + tx * 0.45) * turn + tx * 0.08 * (1 - turn), 3, dt)
    r.rotation.x = damp(r.rotation.x, (0.1 + ty * 0.25) * turn, 3, dt)
    r.rotation.z = damp(r.rotation.z, (-0.35 - tx * 0.12) * turn, 3, dt)
    r.position.y = reduced ? 0 : Math.sin(t * 0.8) * 0.03 * turn

    for (let i = 0; i < 5; i++) {
      const wave = reduced ? 0 : Math.sin(t * 1.4 - i * 0.55) * 0.08
      const target = 0.55 - reach * 0.45 + wave
      curls.current[i] = reduced ? target : damp(curls.current[i], target, 5, dt)
      // closed fist until the hand is built, opening finger by finger
      const open = smooth(i * 0.08, 0.6 + i * 0.08, built)
      pose.current[i] = curls.current[i] + (1 - open) * 1.25
    }
  })

  const toggle = (e: { stopPropagation: () => void }) => {
    e.stopPropagation()
    started.current = true
    hold.current = 0
    goal.current = goal.current > 0.5 ? 0 : 1
    invalidate()
  }

  return (
    <group ref={root}>
      {/* device shells */}
      {STRIPS.map((s, i) => (
        <Shell key={i} from={s.from} to={s.to} delay={s.delay} progress={progress}>
          <Parts defs={s.defs} />
        </Shell>
      ))}
      <Shell from={TABLET_FROM} to={TABLET_TO} delay={0.05} phase={2.1} progress={progress}>
        <Parts defs={TABLET} />
      </Shell>
      <Shell from={LAPTOP_FROM} to={LAPTOP_TO} delay={0} phase={4.2} progress={progress}>
        <Laptop progress={progress} />
      </Shell>

      {/* the hand they become */}
      <group ref={hand} visible={false}>
        <Parts defs={PALM} explode={explode} />
        {FINGERS.map((f) => (
          <Finger key={f.index} def={f} pose={pose} progress={progress} />
        ))}
      </group>

      {/* click anywhere on the build to run it backwards / forwards again */}
      <mesh material={hit} onClick={toggle}>
        <boxGeometry args={[2.6, 3.2, 0.6]} />
      </mesh>
    </group>
  )
}

export default function HandScene({ className }: { className?: string }) {
  return (
    <Stage className={className} camera={{ position: [0, 0.05, 4.5], fov: 30 }} interactive>
      <StudioLight />
      <Hand />
    </Stage>
  )
}
