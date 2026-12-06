import { useMemo, useRef, type RefObject } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'

/**
 * Procedural mech kit.
 * Robots are described as flat lists of parts (PartDef) instead of hand-written JSX meshes, which keeps
 * each design readable, lets geometry and materials be shared, and makes the "assembly" animation
 * (every part flying in from an exploded position) a single loop.
 *
 * To swap in a real model later, replace a <Parts/> group with a <primitive object={gltf.scene}/>.
 */

export type Mat = 'gun' | 'dark' | 'steel' | 'orange' | 'glow' | 'rubber' | 'white'
type V3 = [number, number, number]

export interface PartDef {
  g: 'box' | 'taper' | 'plate' | 'cyl' | 'tor' | 'sph'
  a: number[]
  p: V3
  r?: V3
  m: Mat
}

/* ---------- part constructors ---------- */
export const box = (a: V3, p: V3, m: Mat, r?: V3): PartDef => ({ g: 'box', a, p, m, r })
/** Box whose top face is scaled (tx, tz) and shifted in z (sz): trapezoid armour blocks. */
export const taper = (a: [number, number, number, number, number, number?], p: V3, m: Mat, r?: V3): PartDef => ({
  g: 'taper',
  a: a as number[],
  p,
  m,
  r,
})
/** Flat plate in XY with chamfered corners: [w, h, thickness, chamfer]. */
export const plate = (a: [number, number, number, number], p: V3, m: Mat, r?: V3): PartDef => ({
  g: 'plate',
  a,
  p,
  m,
  r,
})
/** Cylinder along Y: [rTop, rBottom, height, segments]. */
export const cyl = (a: [number, number, number, number?], p: V3, m: Mat, r?: V3): PartDef => ({
  g: 'cyl',
  a: a as number[],
  p,
  m,
  r,
})
/** Torus in XY: [radius, tube, arc]. */
export const tor = (a: [number, number, number?], p: V3, m: Mat, r?: V3): PartDef => ({
  g: 'tor',
  a: a as number[],
  p,
  m,
  r,
})
export const sph = (radius: number, p: V3, m: Mat): PartDef => ({ g: 'sph', a: [radius], p, m })

/** Duplicate parts across the YZ plane (left/right symmetry). */
export const mirror = (defs: PartDef[]): PartDef[] =>
  defs.flatMap((d) => [
    d,
    { ...d, p: [-d.p[0], d.p[1], d.p[2]] as V3, r: d.r ? ([d.r[0], -d.r[1], -d.r[2]] as V3) : undefined },
  ])

/* ---------- shared materials ---------- */
let matCache: Record<Mat, THREE.Material> | null = null
export function mats(): Record<Mat, THREE.Material> {
  if (matCache) return matCache
  const std = (o: THREE.MeshStandardMaterialParameters) => new THREE.MeshStandardMaterial({ flatShading: true, ...o })
  matCache = {
    gun: std({ color: '#23262b', metalness: 0.9, roughness: 0.36 }),
    dark: std({ color: '#0d0d0f', metalness: 0.6, roughness: 0.62 }),
    steel: std({ color: '#c9ccd1', metalness: 1, roughness: 0.2 }),
    orange: std({ color: '#ff5722', metalness: 0.35, roughness: 0.4 }),
    rubber: std({ color: '#070707', metalness: 0.1, roughness: 0.9 }),
    white: std({ color: '#eeeeec', metalness: 0.2, roughness: 0.32 }),
    glow: new THREE.MeshBasicMaterial({ color: '#ff6a2b', toneMapped: false }),
  }
  return matCache
}

/* ---------- shared geometry ---------- */
const geoCache = new Map<string, THREE.BufferGeometry>()
function geometry(d: PartDef): THREE.BufferGeometry {
  const key = d.g + d.a.join(',')
  const hit = geoCache.get(key)
  if (hit) return hit
  const a = d.a
  let g: THREE.BufferGeometry
  switch (d.g) {
    case 'box':
      g = new THREE.BoxGeometry(a[0], a[1], a[2])
      break
    case 'taper': {
      g = new THREE.BoxGeometry(a[0], a[1], a[2])
      const pos = g.attributes.position as THREE.BufferAttribute
      for (let i = 0; i < pos.count; i++) {
        if (pos.getY(i) > 0) {
          pos.setX(i, pos.getX(i) * a[3])
          pos.setZ(i, pos.getZ(i) * a[4] + (a[5] ?? 0))
        }
      }
      g.computeVertexNormals()
      break
    }
    case 'plate': {
      const [w, h, t, c] = a
      const x = w / 2
      const y = h / 2
      const s = new THREE.Shape()
      s.moveTo(-x + c, -y)
      s.lineTo(x - c, -y)
      s.lineTo(x, -y + c)
      s.lineTo(x, y - c)
      s.lineTo(x - c, y)
      s.lineTo(-x + c, y)
      s.lineTo(-x, y - c)
      s.lineTo(-x, -y + c)
      s.closePath()
      g = new THREE.ExtrudeGeometry(s, { depth: t, bevelEnabled: false })
      g.translate(0, 0, -t / 2)
      break
    }
    case 'cyl':
      g = new THREE.CylinderGeometry(a[0], a[1], a[2], a[3] ?? 12)
      break
    case 'tor':
      g = new THREE.TorusGeometry(a[0], a[1], 8, 40, a[2] ?? Math.PI * 2)
      break
    default:
      g = new THREE.SphereGeometry(a[0], 18, 12)
  }
  geoCache.set(key, g)
  return g
}

/* ---------- panel lines ---------- */
// Hard edges are traced with a thin line so flat-shaded armour reads as machined panels.
const edgeCache = new Map<string, THREE.BufferGeometry | null>()
function edges(d: PartDef): THREE.BufferGeometry | null {
  if (d.g === 'tor' || d.g === 'sph' || d.m === 'glow' || (d.g === 'cyl' && (d.a[3] ?? 12) > 12)) return null
  const key = d.g + d.a.join(',')
  if (!edgeCache.has(key)) edgeCache.set(key, new THREE.EdgesGeometry(geometry(d), 28))
  return edgeCache.get(key) ?? null
}
let lineCache: { light: THREE.LineBasicMaterial; dark: THREE.LineBasicMaterial } | null = null
function lineMats() {
  lineCache ??= {
    light: new THREE.LineBasicMaterial({ color: '#8d939c', transparent: true, opacity: 0.55 }),
    dark: new THREE.LineBasicMaterial({ color: '#141414', transparent: true, opacity: 0.5 }),
  }
  return lineCache
}

const hash = (n: number) => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453
  return x - Math.floor(x)
}

/**
 * Renders a list of parts. When `explode` is provided, each part is pushed outward from the group origin
 * by `explode.current` (0 = assembled), with a little spin, to drive assemble/disassemble transitions.
 *
 * `open` (0..1) is a second, tidier displacement used for the "armour open" state: parts slide straight
 * outward from the group's vertical axis (around height `center`) by up to `reach`, staying in their own
 * plane so nothing swings toward the camera and whatever is inside the group is left exposed.
 */
export function Parts({
  defs,
  explode,
  open,
  center = 0,
  reach = 1,
}: {
  defs: PartDef[]
  explode?: RefObject<number>
  open?: RefObject<number>
  center?: number
  reach?: number
}) {
  const group = useRef<THREE.Group>(null)
  const M = mats()
  const L = lineMats()
  const meta = useMemo(
    () =>
      defs.map((d, i) => {
        const dir = new THREE.Vector3(d.p[0], d.p[1] * 0.6, d.p[2])
        if (dir.lengthSq() < 1e-4) dir.set(0, 0, 1)
        dir.normalize()
        dir.x += (hash(i) - 0.5) * 0.8
        dir.y += (hash(i + 31) - 0.5) * 0.8
        dir.z += (hash(i + 67) - 0.5) * 0.8
        // "open" direction: radial in the XY plane; parts on the centre line split left/right
        const out = new THREE.Vector2(d.p[0], d.p[1] - center)
        if (Math.abs(out.x) < 0.08) out.x = (i % 2 ? 1 : -1) * (0.5 + hash(i + 3))
        out.normalize()
        return {
          dir,
          k: 0.5 + hash(i + 5) * 1.6,
          spin: (hash(i + 13) - 0.5) * 3,
          out,
          far: reach * (0.75 + hash(i + 41) * 0.5),
        }
      }),
    [defs, center, reach],
  )
  const last = useRef(-1)
  const lastOpen = useRef(-1)

  useFrame(() => {
    if ((!explode && !open) || !group.current) return
    const e = explode?.current ?? 0
    const o = open?.current ?? 0
    if (Math.abs(e - last.current) < 1e-4 && Math.abs(o - lastOpen.current) < 1e-4) return
    last.current = e
    lastOpen.current = o
    const kids = group.current.children
    for (let i = 0; i < kids.length; i++) {
      const d = defs[i]
      const t = meta[i]
      const f = e * t.k
      const s = o * t.far
      kids[i].position.set(d.p[0] + t.dir.x * f + t.out.x * s, d.p[1] + t.dir.y * f + t.out.y * s, d.p[2] + t.dir.z * f)
      kids[i].rotation.set((d.r?.[0] ?? 0) + t.spin * e, (d.r?.[1] ?? 0) + t.spin * e * 0.6, d.r?.[2] ?? 0)
    }
  })

  return (
    <group ref={group}>
      {defs.map((d, i) => {
        const e = edges(d)
        const light = d.m === 'gun' || d.m === 'dark' || d.m === 'rubber'
        return (
          <mesh key={i} geometry={geometry(d)} material={M[d.m]} position={d.p} rotation={d.r}>
            {e && <lineSegments geometry={e} material={light ? L.light : L.dark} />}
          </mesh>
        )
      })}
    </group>
  )
}
