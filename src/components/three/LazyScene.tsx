import { Suspense, useMemo, useRef, type ReactNode } from 'react'
import { useInView } from '../../hooks/useMedia'
import { hasWebGL } from '../../lib/store'
import { Emblem } from '../ui/Glyphs'

/** Lightweight stand-in shown while a 3D chunk loads, or permanently when WebGL is unavailable. */
function Fallback({ dark }: { dark?: boolean }) {
  return (
    <div className={`absolute inset-0 grid place-items-center ${dark ? 'text-paper/30' : 'text-ink/20'}`}>
      <Emblem className="h-24 w-24 animate-pulse" />
    </div>
  )
}

/**
 * Mounts its (lazy) 3D children only once the slot is near the viewport, so below-the-fold
 * scenes cost nothing until they are needed.
 */
export function LazyScene({
  children,
  className = '',
  eager = false,
  dark = false,
}: {
  children: ReactNode
  className?: string
  eager?: boolean
  dark?: boolean
}) {
  const ref = useRef<HTMLDivElement>(null)
  const near = useInView(ref, '80% 0px', true)
  const webgl = useMemo(() => hasWebGL(), [])
  const show = webgl && (eager || near)

  return (
    <div ref={ref} className={`relative ${className}`}>
      {show ? <Suspense fallback={<Fallback dark={dark} />}>{children}</Suspense> : <Fallback dark={dark} />}
    </div>
  )
}
