import type { SVGProps } from 'react'

/** Chunky stepped arrow, the site's signature interaction glyph. */
export function Arrow({ className = '', ...rest }: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 16" fill="currentColor" aria-hidden className={className} {...rest}>
      <rect x="0" y="6" width="14" height="4" />
      <rect x="10" y="2" width="5" height="12" />
      <rect x="15" y="4" width="5" height="8" />
      <rect x="20" y="6" width="4" height="4" />
    </svg>
  )
}

/**
 * Reactor emblem: a ring holding an inverted triangle, braced to the ring by struts, with a lit core.
 * `draw` makes strokes animatable via pathLength.
 */
export function Emblem({ className = '', draw = false }: { className?: string; draw?: boolean }) {
  const p = draw ? { pathLength: 1, 'data-stroke': '' } : {}
  return (
    <svg viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="miter" aria-hidden className={className}>
      <circle cx="24" cy="24" r="21" strokeWidth="3" {...p} />
      <path d="M9.3 15.5h29.4L24 41z" {...p} />
      {/* two struts from each side of the triangle out to the ring */}
      {[0, 120, 240].map((a) => (
        <path key={a} d="M19 15.5V4M29 15.5V4" transform={`rotate(${a} 24 24)`} {...p} />
      ))}
      <path d="M24 31.5V41" {...p} />
      <path d="M17.5 20.25h13L24 31.5z" fill="currentColor" data-visor="" />
    </svg>
  )
}

/** Small rotating turbine mark used as a decorative annotation. */
export function Turbine({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 40" fill="currentColor" aria-hidden className={className}>
      <g className="anim-spin">
        {Array.from({ length: 8 }).map((_, i) => (
          <path key={i} d="M20 20 L23 4 L28 6 Z" transform={`rotate(${i * 45} 20 20)`} />
        ))}
      </g>
    </svg>
  )
}

/** Simple code-branch mark used on repository links. */
export function GitHubMark({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden className={className}>
      <circle cx="4" cy="3.5" r="1.8" />
      <circle cx="4" cy="12.5" r="1.8" />
      <circle cx="12" cy="5.5" r="1.8" />
      <path d="M4 5.3v5.4M12 7.3c0 2.4-2.6 2.9-5 3.2-1.4.2-3 .3-3 1" />
    </svg>
  )
}
