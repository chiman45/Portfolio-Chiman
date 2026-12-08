import { Suspense, useRef, type ReactNode } from 'react'
import { Canvas } from '@react-three/fiber'
import { Environment, Lightformer } from '@react-three/drei'
import { useInView, useIsMobile, useReducedMotion } from '../../hooks/useMedia'

interface StageProps {
  children: ReactNode
  className?: string
  camera: { position: [number, number, number]; fov: number }
  /** Let the canvas receive pointer events (only the stack scene needs raycasting). */
  interactive?: boolean
  /** Stop rendering even while on screen (e.g. the canvas is covered by another section). */
  paused?: boolean
}

/**
 * Shared canvas wrapper: transparent background, capped pixel ratio, and a render loop that
 * only runs while the canvas is on screen (and renders on demand under reduced motion).
 */
export function Stage({ children, className = '', camera, interactive = false, paused = false }: StageProps) {
  const wrap = useRef<HTMLDivElement>(null)
  const inView = useInView(wrap, '15% 0px')
  const reduced = useReducedMotion()
  const mobile = useIsMobile()

  return (
    <div ref={wrap} className={className} style={{ pointerEvents: interactive ? 'auto' : 'none' }}>
      <Canvas
        frameloop={!inView || paused ? 'never' : reduced ? 'demand' : 'always'}
        dpr={[1, mobile ? 1.5 : 2]}
        gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
        camera={{ ...camera, near: 0.1, far: 50 }}
      >
        <Suspense fallback={null}>{children}</Suspense>
      </Canvas>
    </div>
  )
}

/** Studio rig: procedural environment (no network HDRI) with a white key and an orange rim. */
export function StudioLight() {
  return (
    <>
      <ambientLight intensity={0.5} />
      <directionalLight position={[-3, 5, 5]} intensity={2.6} />
      <directionalLight position={[5, 0.2, -4]} intensity={1.1} color="#ff5722" />
      <directionalLight position={[4, 4, 3]} intensity={0.9} />
      <directionalLight position={[-4, -1, -4]} intensity={1.2} color="#9fb4ff" />
      <Environment resolution={256} frames={1}>
        <color attach="background" args={['#3a3c40']} />
        <Lightformer form="rect" intensity={7} position={[0, 6, 2]} rotation-x={Math.PI / 2} scale={[10, 5, 1]} />
        <Lightformer form="rect" intensity={5} position={[-6, 1, 2]} rotation-y={Math.PI / 2} scale={[7, 1.4, 1]} />
        <Lightformer form="rect" intensity={3} position={[0, 1.5, 7]} scale={[6, 2, 1]} />
        <Lightformer
          form="rect"
          intensity={1.5}
          color="#ff5722"
          position={[6, 0.5, -2]}
          rotation-y={-Math.PI / 2}
          scale={[6, 2, 1]}
        />
        <Lightformer form="rect" intensity={2} position={[0, -5, 0]} rotation-x={-Math.PI / 2} scale={[10, 10, 1]} />
      </Environment>
    </>
  )
}
