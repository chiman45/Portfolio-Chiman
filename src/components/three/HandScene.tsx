import { useEffect, useMemo, useRef, type RefObject } from 'react'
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
 * Mechanical hand reaching toward the contact panel.
 *
 * It is built the same way as the hero mech: a flat list of mechanical parts that start scattered and
 * fly together into place (`progress` 0 = loose parts, 1 = assembled), after which the fingers unfurl
 * from a fist. Once built it can be dragged to rotate freely about any axis, with a little inertia;
 * double-click puts it back in its starting pose and replays the assembly.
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

const smooth = (a: number, b: number, x: number) => {
  const k = clamp((x - a) / (b - a), 0, 1)
  return k * k * (3 - 2 * k)
}
/** Seconds for the parts to assemble and the fingers to open. */
const DURATION = 3
/** Seconds the loose parts drift before they start to assemble. */
const HOLD = 0.7
/** Radians of rotation per pixel dragged. */
const DRAG_SPEED = 0.0075
/** Starting orientation: palm toward the viewer, leaning in to the contact panel. */
const HOME = new THREE.Quaternion().setFromEuler(new THREE.Euler(0.1, 0.35, -0.35))

/** Deterministic pseudo-random 0..1, so every finger scatters the same way each time. */
const hash = (n: number) => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453
  return x - Math.floor(x)
}

function Finger({ def, pose, progress }: { def: FingerDef; pose: RefObject<number[]>; progress: RefObject<number> }) {
  const outer = useRef<THREE.Group>(null)
  const j0 = useRef<THREE.Group>(null)
  const j1 = useRef<THREE.Group>(null)
  const j2 = useRef<THREE.Group>(null)
  const M = mats()
  const { lengths, width, index } = def
  // where this finger drifts before assembly, and how it tumbles on the way in
  const scatter = useMemo(
    () => ({
      offset: new THREE.Vector3(def.position[0] * 1.2 + (hash(index) - 0.5) * 0.3, 0.12 + hash(index + 9) * 0.22, (hash(index + 5) - 0.5) * 0.9),
      spin: new THREE.Vector3((hash(index + 2) - 0.5) * 3, (hash(index + 3) - 0.5) * 3, (hash(index + 4) - 0.5) * 3),
    }),
    [def, index],
  )

  useFrame(() => {
    const c = pose.current[index] ?? 0
    if (j0.current) j0.current.rotation.x = c * 0.9
    if (j1.current) j1.current.rotation.x = c * 1.2
    if (j2.current) j2.current.rotation.x = c * 0.9
    // fingers arrive one after another, after the palm has started to come together
    const k = 1 - smooth(0.12 + index * 0.05, 0.62 + index * 0.05, progress.current)
    const g = outer.current
    if (!g) return
    g.position.set(def.position[0] + scatter.offset.x * k, def.position[1] + scatter.offset.y * k, def.position[2] + scatter.offset.z * k)
    g.rotation.set(def.rotation[0] + scatter.spin.x * k, def.rotation[1] + scatter.spin.y * k, def.rotation[2] + scatter.spin.z * k)
    // the three segments travel apart and click together at the knuckles
    if (j1.current) j1.current.position.y = lengths[0] + k * 0.12
    if (j2.current) j2.current.position.y = lengths[1] + k * 0.12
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

function Hand() {
  const root = useRef<THREE.Group>(null)
  const spin = useRef<THREE.Group>(null)
  const curls = useRef<number[]>([0.15, 0.15, 0.15, 0.15, 0.15])
  const pose = useRef<number[]>([1.4, 1.4, 1.4, 1.4, 1.4])
  const progress = useRef(0)
  const explode = useRef(1)
  const started = useRef(false)
  const hold = useRef(HOLD)
  /** Drag state: pointer position, pending rotation (px) and whether a reset is in flight. */
  const drag = useRef({ active: false, x: 0, y: 0, vx: 0, vy: 0, homing: false })
  const reduced = useReducedMotion()
  const fine = useFinePointer()
  const gl = useThree((s) => s.gl)
  const invalidate = useThree((s) => s.invalidate)

  // drag anywhere on the canvas to turn the hand; double-click to reset and rebuild
  useEffect(() => {
    const el = gl.domElement
    const d = drag.current
    el.style.cursor = 'grab'
    el.style.touchAction = 'pan-y' // vertical swipes still scroll the page on touch screens
    const down = (e: PointerEvent) => {
      d.active = true
      d.homing = false
      d.x = e.clientX
      d.y = e.clientY
      d.vx = d.vy = 0
      el.setPointerCapture(e.pointerId)
      el.style.cursor = 'grabbing'
    }
    const move = (e: PointerEvent) => {
      if (!d.active) return
      d.vx += e.clientX - d.x
      d.vy += e.clientY - d.y
      d.x = e.clientX
      d.y = e.clientY
      invalidate()
    }
    const up = (e: PointerEvent) => {
      if (!d.active) return
      d.active = false
      el.style.cursor = 'grab'
      if (el.hasPointerCapture(e.pointerId)) el.releasePointerCapture(e.pointerId)
    }
    const reset = () => {
      d.homing = true
      d.vx = d.vy = 0
      progress.current = 0
      hold.current = 0.25
      invalidate()
    }
    el.addEventListener('pointerdown', down)
    el.addEventListener('pointermove', move)
    el.addEventListener('pointerup', up)
    el.addEventListener('pointercancel', up)
    el.addEventListener('dblclick', reset)
    return () => {
      el.removeEventListener('pointerdown', down)
      el.removeEventListener('pointermove', move)
      el.removeEventListener('pointerup', up)
      el.removeEventListener('pointercancel', up)
      el.removeEventListener('dblclick', reset)
    }
  }, [gl, invalidate])

  const scratch = useMemo(() => ({ q: new THREE.Quaternion(), axis: new THREE.Vector3() }), [])

  useFrame((state, dt) => {
    if (!root.current || !spin.current) return
    const t = state.clock.elapsedTime
    const rect = state.gl.domElement.getBoundingClientRect()
    const d = drag.current

    // the build starts by itself the first time the scene is properly on screen
    if (!started.current && rect.top < window.innerHeight * 0.62) started.current = true
    if (reduced) progress.current = 1
    else if (started.current && hold.current > 0) hold.current -= dt
    else if (started.current) progress.current = Math.min(1, progress.current + dt / DURATION)

    const p = progress.current
    // parts fly in fast and settle slowly
    explode.current = Math.pow(1 - smooth(0, 0.7, p), 2) * 0.5
    const built = smooth(0.7, 1, p)

    /* --- free rotation: screen-space drag turns the hand about the matching world axis --- */
    const s = spin.current
    if (d.homing) {
      s.quaternion.slerp(HOME, 1 - Math.exp(-6 * dt))
      if (s.quaternion.angleTo(HOME) < 0.002) d.homing = false
    } else if (Math.abs(d.vx) + Math.abs(d.vy) > 0.01) {
      // while dragging, spend everything the pointer moved; afterwards let it coast to a stop
      const use = d.active || reduced ? 1 : Math.min(1, dt * 60 * 0.08)
      const mx = d.vx * use
      const my = d.vy * use
      const len = Math.hypot(mx, my)
      scratch.axis.set(my / len, mx / len, 0)
      scratch.q.setFromAxisAngle(scratch.axis, len * DRAG_SPEED)
      s.quaternion.premultiply(scratch.q).normalize()
      d.vx -= mx
      d.vy -= my
      if (d.active || reduced) d.vx = d.vy = 0
    }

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
    if (reduced || d.active) {
      tx = 0
      ty = 0
    }
    if (reduced) reach = 0.6

    // a slight lean toward the cursor on top of whatever orientation the visitor has set
    const r = root.current
    r.rotation.y = damp(r.rotation.y, tx * 0.18, 3, dt)
    r.rotation.x = damp(r.rotation.x, ty * 0.12, 3, dt)
    r.position.y = reduced ? 0 : Math.sin(t * 0.8) * 0.03

    for (let i = 0; i < 5; i++) {
      const wave = reduced ? 0 : Math.sin(t * 1.4 - i * 0.55) * 0.08
      const target = 0.55 - reach * 0.45 + wave
      curls.current[i] = reduced ? target : damp(curls.current[i], target, 5, dt)
      // closed fist until the hand is built, opening finger by finger
      const open = smooth(i * 0.08, 0.6 + i * 0.08, built)
      pose.current[i] = curls.current[i] + (1 - open) * 1.25
    }
  })

  return (
    <group ref={root}>
      <group ref={spin} quaternion={HOME}>
        {/* pivot near the wrist-to-fingertip midpoint so it turns about its own centre */}
        <group position={[0, -0.1, 0]}>
          <Parts defs={PALM} explode={explode} />
          {FINGERS.map((f) => (
            <Finger key={f.index} def={f} pose={pose} progress={progress} />
          ))}
        </group>
      </group>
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
