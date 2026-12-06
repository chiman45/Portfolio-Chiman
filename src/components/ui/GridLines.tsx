/**
 * Decorative technical grid: three-column hairlines, horizontal rules and oversized circle outlines.
 * Purely presentational; sits behind section content.
 */
export function GridLines({
  dark = false,
  circles = 'a',
  rows = [38, 72],
}: {
  dark?: boolean
  circles?: 'a' | 'b' | 'c' | 'none'
  rows?: number[]
}) {
  const line = dark ? 'bg-line-dark' : 'bg-line'
  const ring = dark ? 'border-line-dark' : 'border-line'
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
      <div className={`absolute inset-y-0 left-1/3 hidden w-px md:block ${line}`} />
      <div className={`absolute inset-y-0 left-2/3 hidden w-px md:block ${line}`} />
      <div className={`absolute inset-y-0 left-1/2 w-px md:hidden ${line}`} />
      {rows.map((r) => (
        <div key={r} className={`absolute inset-x-0 h-px ${line}`} style={{ top: `${r}%` }} />
      ))}
      {circles === 'a' && (
        <>
          <div className={`absolute -left-[18vw] top-[30%] aspect-square w-[62vw] rounded-full border ${ring}`} />
          <div className={`absolute -right-[10vw] -top-[20%] aspect-square w-[58vw] rounded-full border ${ring}`} />
        </>
      )}
      {circles === 'b' && (
        <>
          <div className={`absolute left-[28%] -top-[10%] aspect-square w-[70vw] rounded-full border ${ring}`} />
          <div className={`absolute -left-[30vw] top-[45%] aspect-square w-[60vw] rounded-full border ${ring}`} />
        </>
      )}
      {circles === 'c' && (
        <div className={`absolute left-1/2 top-1/2 aspect-square w-[88vw] -translate-x-1/2 -translate-y-1/2 rounded-full border ${ring}`} />
      )}
    </div>
  )
}

/** `[0909xx]`-style floating annotation: a mono code over a hairline with a second code beneath. */
export function Annotation({
  top,
  bottom,
  className = '',
}: {
  top: string
  bottom: string
  className?: string
}) {
  return (
    <div aria-hidden className={`label w-36 opacity-70 ${className}`} data-fade>
      <div className="text-right">[{top}]</div>
      <div className="my-1 h-px bg-current opacity-40" />
      <div>[{bottom}]</div>
    </div>
  )
}

/** Section eyebrow: `[02] — ABOUT`. */
export function Eyebrow({ code, children }: { code: string; children: string }) {
  return (
    <div className="label flex items-center gap-3" data-fade>
      <span className="text-accent">[{code}]</span>
      <span className="h-px w-8 bg-current opacity-40" />
      <span>{children}</span>
    </div>
  )
}
