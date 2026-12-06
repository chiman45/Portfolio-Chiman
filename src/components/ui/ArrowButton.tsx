import type { MouseEvent, ReactNode } from 'react'
import { Arrow } from './Glyphs'
import { scrollToId } from '../../lib/scroll'

type Variant = 'ink' | 'accent' | 'outline' | 'paper'

const styles: Record<Variant, string> = {
  ink: 'bg-ink text-paper hover:bg-accent',
  accent: 'bg-accent text-paper hover:bg-ink',
  outline: 'bg-transparent text-ink shadow-[inset_0_0_0_1.5px_var(--color-ink)] hover:bg-ink hover:text-paper',
  paper: 'bg-paper text-ink hover:bg-ink hover:text-paper',
}

interface Props {
  children: ReactNode
  href?: string
  variant?: Variant
  type?: 'button' | 'submit'
  onClick?: () => void
  className?: string
  disabled?: boolean
}

/** Chamfered CTA. `href="#id"` smooth-scrolls; external links open in a new tab. */
export function ArrowButton({
  children,
  href,
  variant = 'ink',
  type = 'button',
  onClick,
  className = '',
  disabled,
}: Props) {
  const cls = `group relative inline-flex h-12 items-center gap-4 pl-5 pr-4 font-mono text-[11px] font-medium uppercase tracking-[0.08em] transition-colors duration-300 chamfer-br [--c:12px] disabled:opacity-50 ${styles[variant]} ${className}`
  const inner = (
    <>
      <span>{children}</span>
      <Arrow className="h-3 w-[18px] transition-transform duration-300 ease-(--ease-out-mech) group-hover:translate-x-1.5" />
    </>
  )

  if (href) {
    const internal = href.startsWith('#')
    const external = /^https?:/.test(href)
    const handle = (e: MouseEvent) => {
      if (internal) {
        e.preventDefault()
        scrollToId(href.slice(1))
      }
      onClick?.()
    }
    return (
      <a
        href={href}
        onClick={handle}
        className={cls}
        data-cursor
        {...(external ? { target: '_blank', rel: 'noreferrer noopener' } : {})}
      >
        {inner}
      </a>
    )
  }
  return (
    <button type={type} onClick={onClick} disabled={disabled} className={cls} data-cursor>
      {inner}
    </button>
  )
}
