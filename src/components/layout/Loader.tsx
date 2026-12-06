import { useEffect, useRef } from 'react'
import { gsap } from '../../lib/gsap'
import { lockScroll } from '../../lib/scroll'
import { useReducedMotion } from '../../hooks/useMedia'
import { Emblem } from '../ui/Glyphs'
import { site } from '../../data/site'

/** Boot sequence: the emblem draws itself while a counter runs, then shutters open onto the hero. */
export function Loader({ onDone }: { onDone: () => void }) {
  const root = useRef<HTMLDivElement>(null)
  const count = useRef<HTMLSpanElement>(null)
  const bar = useRef<HTMLDivElement>(null)
  const reduced = useReducedMotion()

  useEffect(() => {
    const el = root.current
    if (!el) return
    lockScroll(true)
    window.scrollTo(0, 0)

    const finish = () => {
      lockScroll(false)
      onDone()
    }

    if (reduced) {
      const id = window.setTimeout(finish, 300)
      return () => window.clearTimeout(id)
    }

    const state = { n: 0 }
    const ctx = gsap.context(() => {
      gsap.set('[data-stroke]', { strokeDasharray: 1, strokeDashoffset: 1 })
      gsap.set('[data-visor]', { opacity: 0 })
      const tl = gsap.timeline({ onComplete: finish })
      tl.to('[data-stroke]', { strokeDashoffset: 0, duration: 1.1, ease: 'power2.inOut', stagger: 0.12 }, 0.1)
        .to(
          state,
          {
            n: 100,
            duration: 1.9,
            ease: 'power2.inOut',
            onUpdate: () => {
              if (count.current) count.current.textContent = String(Math.round(state.n)).padStart(3, '0')
              if (bar.current) bar.current.style.transform = `scaleX(${state.n / 100})`
            },
          },
          0,
        )
        .to('[data-visor]', { opacity: 1, duration: 0.08, repeat: 3, yoyo: true }, 1.5)
        .set('[data-visor]', { opacity: 1 })
        .to('[data-loader-ui]', { opacity: 0, duration: 0.3 }, '+=0.15')
        .to('[data-shutter="accent"]', { yPercent: -100, duration: 0.9, ease: 'power4.inOut' }, '<0.05')
        .to('[data-shutter="paper"]', { yPercent: -100, duration: 0.9, ease: 'power4.inOut' }, '<0.12')
    }, el)

    return () => {
      ctx.revert()
      lockScroll(false)
    }
  }, [onDone, reduced])

  return (
    <div ref={root} className="fixed inset-0 z-[100]" role="status" aria-label="Loading">
      <div data-shutter="accent" className="absolute inset-0 bg-accent" />
      <div data-shutter="paper" className="absolute inset-0 bg-paper">
        <div data-loader-ui className="absolute inset-0 flex flex-col items-center justify-center gap-8 px-6">
          <Emblem draw className="h-24 w-24 text-ink [&_[data-visor]]:text-accent" />
          <div className="w-full max-w-64">
            <div className="label flex justify-between">
              <span>Initializing {site.unit}</span>
              <span ref={count} className="tabular-nums">
                000
              </span>
            </div>
            <div className="mt-2 h-[3px] bg-fog">
              <div ref={bar} className="h-full origin-left scale-x-0 bg-accent" />
            </div>
          </div>
        </div>
        <div data-loader-ui className="label absolute bottom-6 left-6 opacity-50">
          SYS.BOOT / ASSEMBLING COMPONENTS
        </div>
        <div data-loader-ui className="label absolute bottom-6 right-6 opacity-50">
          © 2026
        </div>
      </div>
    </div>
  )
}
