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

/** Original mech-head emblem. `draw` makes strokes animatable via pathLength. */
export function Emblem({ className = '', draw = false }: { className?: string; draw?: boolean }) {
  const p = draw ? { pathLength: 1, 'data-stroke': '' } : {}
  return (
    <svg
      viewBox="0 0 48 48"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinejoin="miter"
      aria-hidden
      className={className}
    >
      <path d="M24 5 39.5 12.5v17L32 43H16L8.5 29.5v-17z" {...p} />
      <path d="M8.5 12.5 16 17M39.5 12.5 32 17" {...p} />
      <path d="M24 31v12M19 35v8M29 35v8" {...p} />
      <path d="M14 20h20l-3 6H17z" fill="currentColor" stroke="none" data-visor="" />
      <path d="M24 5V1M33 8.5l2-4" {...p} />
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
