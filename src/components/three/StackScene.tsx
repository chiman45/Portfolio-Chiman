import { useEffect, useMemo, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { Stage, StudioLight } from './Stage'
import { mats } from './parts'
import { stack } from '../../data/stack'
import { pointer } from '../../lib/store'
import { useReducedMotion } from '../../hooks/useMedia'

const damp = THREE.MathUtils.damp
const clamp = THREE.MathUtils.clamp

interface SceneProps {
  active: string
  hovered: string | null
  onHover: (id: string | null) => void
}

/**
 * DOM label pinned to a point in the scene. A plain element positioned each frame — lighter than
 * drei's <Html>, which mounts a separate React root per label.
 */
function Label({ text, on }: { text: string; on: boolean }) {
  const anchor = useRef<THREE.Group>(null)
  const gl = useThree((s) => s.gl)
  const el = useMemo(() => document.createElement('span'), [])
  const v = useMemo(() => new THREE.Vector3(), [])

  useEffect(() => {
    const parent = gl.domElement.parentElement
    if (!parent) return
    el.style.cssText = 'position:absolute;left:0;top:0;pointer-events:none;white-space:nowrap;will-change:transform'
    parent.appendChild(el)
    return () => el.remove()
  }, [el, gl])

  useEffect(() => {
    el.textContent = text
    el.className = `label px-1.5 py-0.5 transition-colors duration-200 ${on ? 'bg-accent text-paper' : 'bg-paper/85 text-ink'}`
    el.style.zIndex = on ? '2' : '1'
  }, [el, text, on])

  useFrame(({ camera, size }) => {
    if (!anchor.current) return
    anchor.current.getWorldPosition(v).project(camera)
    const x = (v.x * 0.5 + 0.5) * size.width
    const y = (-v.y * 0.5 + 0.5) * size.height
    el.style.transform = `translate(-50%, -50%) translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`
  })

  return <group ref={anchor} position={[0, 0.3, 0]} />
}

/**
 * Scroll-driven motion shared by the whole system (mutated each frame by <Rig/>):
 *   boost — extra orbital speed from scroll velocity, signed by scroll direction
 *   zoom  — 0 when the section enters the viewport → 1 once it has been scrolled through
 */
const motion = { boost: 0, zoom: 0 }

/** One orbital ring per category; each technology is a metallic hex node riding the ring. */
function Ring({
  index,
  active,
  hovered,
  onHover,
}: SceneProps & { index: number }) {
  const cat = stack[index]
  const spin = useRef<THREE.Group>(null)
  const reduced = useReducedMotion()
  const M = mats()
  const radius = 1.3 + index * 0.52
  const isActive = cat.id === active
  // Kepler-style: every orbit turns the same way, inner orbits faster than outer ones
  const speed = 0.2 * Math.pow(1.3 / radius, 1.5)
  const ringGeo = useMemo(() => new THREE.TorusGeometry(radius, 0.006, 6, 120), [radius])
  const nodeGeo = useMemo(() => new THREE.CylinderGeometry(0.13, 0.13, 0.07, 6), [])
  const capGeo = useMemo(() => new THREE.CylinderGeometry(0.075, 0.075, 0.08, 6), [])

  useFrame((_, dt) => {
    if (!spin.current || reduced) return
    // the ring being inspected slows right down so nodes are easy to catch
    const slow = hovered && isActive ? 0.08 : 1
    spin.current.rotation.y += speed * (1 + motion.boost) * slow * dt
    // each node also turns on its own axis, like a planet
    const kids = spin.current.children
    for (let i = 0; i < kids.length; i++) kids[i].rotation.y -= (0.6 + Math.abs(motion.boost) * 0.4) * dt
  })

  return (
    <group rotation={[(index % 2 ? 1 : -1) * 0.1, 0, (index - 1.5) * 0.06]}>
      <mesh geometry={ringGeo} material={isActive ? M.orange : M.dark} rotation={[Math.PI / 2, 0, 0]} />
      <group ref={spin} rotation={[0, index * 0.9, 0]}>
        {cat.items.map((tech, i) => {
          const a = (i / cat.items.length) * Math.PI * 2
          const on = hovered === tech.id
          return (
            <group key={tech.id} position={[Math.cos(a) * radius, 0, Math.sin(a) * radius]} scale={on ? 1.5 : isActive ? 1.1 : 0.8}>
              <mesh
                geometry={nodeGeo}
                material={isActive ? M.gun : M.steel}
                onPointerOver={(e) => {
                  e.stopPropagation()
                  if (isActive) onHover(tech.id)
                }}
                onPointerOut={() => isActive && onHover(null)}
                onClick={(e) => {
                  e.stopPropagation()
                  if (isActive) onHover(tech.id)
                }}
              />
              <mesh geometry={capGeo} material={on ? M.glow : isActive ? M.orange : M.dark} />
              {isActive && <Label text={tech.name} on={on} />}
            </group>
          )
        })}
      </group>
    </group>
  )
}

function Core() {
  const cage = useRef<THREE.Mesh>(null)
  const inner = useRef<THREE.Mesh>(null)
  const reduced = useReducedMotion()
  const M = mats()
  const wire = useMemo(() => new THREE.MeshBasicMaterial({ color: '#080808', wireframe: true }), [])

  useFrame((state, dt) => {
    if (reduced) return
    if (cage.current) {
      cage.current.rotation.y += dt * 0.25
      cage.current.rotation.x += dt * 0.12
    }
    if (inner.current) {
      inner.current.rotation.y -= dt * (0.5 + Math.abs(motion.boost) * 0.5)
      inner.current.scale.setScalar(1 + Math.sin(state.clock.elapsedTime * 2) * 0.04)
    }
  })

  return (
    <group>
      <mesh ref={cage} material={wire}>
        <icosahedronGeometry args={[0.72, 1]} />
      </mesh>
      <mesh ref={inner} material={M.gun}>
        <octahedronGeometry args={[0.42, 0]} />
      </mesh>
      <mesh material={M.glow}>
        <sphereGeometry args={[0.14, 16, 12]} />
      </mesh>
      <mesh material={M.steel} position={[0, -0.62, 0]}>
        <cylinderGeometry args={[0.5, 0.62, 0.08, 6]} />
      </mesh>
      <mesh material={M.orange} position={[0, -0.7, 0]}>
        <cylinderGeometry args={[0.66, 0.66, 0.03, 6]} />
      </mesh>
    </group>
  )
}

function Ecosystem(props: SceneProps) {
  const root = useRef<THREE.Group>(null)
  const reduced = useReducedMotion()

  useFrame((state, dt) => {
    if (!root.current || reduced) return
    const rect = state.gl.domElement.getBoundingClientRect()
    const tx = pointer.active ? clamp((pointer.x - (rect.left + rect.width / 2)) / window.innerWidth, -1, 1) : 0
    const ty = pointer.active ? clamp((pointer.y - (rect.top + rect.height / 2)) / window.innerHeight, -1, 1) : 0
    root.current.rotation.z = damp(root.current.rotation.z, -tx * 0.12, 3, dt)
    root.current.rotation.x = damp(root.current.rotation.x, ty * 0.18, 3, dt)
  })

  return (
    <group ref={root}>
      <Core />
      {stack.map((c, i) => (
        <Ring key={c.id} index={i} {...props} />
      ))}
    </group>
  )
}

export default function StackScene({ className, ...props }: SceneProps & { className?: string }) {
  return (
    <Stage className={className} camera={{ position: FAR, fov: 34 }} interactive>
      <StudioLight />
      <Rig />
      <Ecosystem {...props} />
    </Stage>
  )
}

const FAR: [number, number, number] = [0, 5.4, 10.8]
const NEAR: [number, number, number] = [0, 1.9, 4.7]

/**
 * Camera + scroll rig. Scrolling zooms the camera from a high, wide view of the whole system down
 * into the inner orbits, and scroll speed spins the orbits faster (reversing when you scroll back up).
 */
function Rig() {
  const reduced = useReducedMotion()
  const lastY = useRef<number | null>(null)

  useFrame(({ camera, gl }, dt) => {
    if (reduced) {
      camera.position.set(0, 2.9, 6.3)
      camera.lookAt(0, -0.1, 0)
      return
    }
    const rect = gl.domElement.getBoundingClientRect()
    const vh = window.innerHeight
    const p = clamp((vh - rect.top) / (vh + rect.height), 0, 1)
    // ease so most of the zoom happens while the system is centred on screen
    const eased = p * p * (3 - 2 * p)
    motion.zoom = damp(motion.zoom, eased, 4, dt)

    const y = window.scrollY
    const velocity = lastY.current === null || dt <= 0 ? 0 : (y - lastY.current) / dt // px per second
    lastY.current = y
    motion.boost = damp(motion.boost, clamp(velocity / 260, -9, 9), 3.5, dt)

    const z = motion.zoom
    camera.position.set(
      FAR[0] + (NEAR[0] - FAR[0]) * z,
      FAR[1] + (NEAR[1] - FAR[1]) * z,
      FAR[2] + (NEAR[2] - FAR[2]) * z,
    )
    camera.lookAt(0, -0.1, 0)
  })
  return null
}
