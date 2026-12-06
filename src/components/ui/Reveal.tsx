import { useLayoutEffect, useRef, type ElementType, type ReactNode } from 'react'
import { gsap } from '../../lib/gsap'
import { useReducedMotion } from '../../hooks/useMedia'

interface RevealProps {
  as?: ElementType
  className?: string
  children: ReactNode
  /** ScrollTrigger start position. */
  start?: string
  /** Hold the animation until true (used by the hero, which waits for the loader). */
  enabled?: boolean
  delay?: number
  id?: string
}

/**
 * Scroll-triggered reveal scope. Children opt in with data attributes:
 *   data-line   heading line (inside <Lines/>) — slides up through a mask
 *   data-fade   fades and rises
 *   data-draw   hairline that draws from the left
 *   data-block  colour block that wipes in from the bottom
 */
export function Reveal({
  as: Tag = 'div',
  className,
  children,
  start = 'top 78%',
  enabled = true,
  delay = 0,
  id,
  ...rest
}: RevealProps & Record<`data-${string}`, string | undefined>) {
  const ref = useRef<HTMLElement>(null)
  const reduced = useReducedMotion()

  useLayoutEffect(() => {
    const el = ref.current
    if (!el || reduced) return
    const q = (sel: string) => Array.from(el.querySelectorAll<HTMLElement>(sel))
    const lines = q('[data-line]')
    const fades = q('[data-fade]')
    const draws = q('[data-draw]')
    const blocks = q('[data-block]')

    const ctx = gsap.context(() => {
      // Initial (hidden) state is applied immediately so nothing flashes.
      gsap.set(lines, { yPercent: 118 })
      gsap.set(fades, { opacity: 0, y: 26 })
      gsap.set(draws, { scaleX: 0, transformOrigin: 'left center' })
      gsap.set(blocks, { clipPath: 'inset(100% 0% 0% 0%)' })
      if (!enabled) return

      const tl = gsap.timeline({ delay, scrollTrigger: { trigger: el, start, once: true } })
      if (blocks.length)
        tl.to(blocks, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.25, ease: 'power4.inOut', stagger: 0.12 }, 0)
      if (draws.length) tl.to(draws, { scaleX: 1, duration: 1.2, ease: 'power3.inOut', stagger: 0.06 }, 0)
      if (lines.length) tl.to(lines, { yPercent: 0, duration: 1.15, ease: 'power4.out', stagger: 0.09 }, 0.1)
      if (fades.length)
        tl.to(fades, { opacity: 1, y: 0, duration: 0.9, stagger: 0.07, clearProps: 'transform' }, 0.35)
    }, el)
    return () => ctx.revert()
  }, [reduced, enabled, start, delay])

  return (
    <Tag ref={ref} className={className} id={id} {...rest}>
      {children}
    </Tag>
  )
}

/** Oversized heading split into masked lines. */
export function Lines({
  lines,
  as: Tag = 'h2',
  className = '',
}: {
  lines: ReactNode[]
  as?: ElementType
  className?: string
}) {
  return (
    <Tag className={`display ${className}`}>
      {lines.map((line, i) => (
        <span key={i} className="line-mask">
          <span data-line>{line}</span>
        </span>
      ))}
    </Tag>
  )
}
