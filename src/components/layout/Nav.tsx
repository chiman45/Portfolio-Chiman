import { useEffect, useState, type MouseEvent } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { ScrollTrigger } from '../../lib/gsap'
import { lockScroll, scrollToId } from '../../lib/scroll'
import { sections, site, type SectionId } from '../../data/site'
import { Arrow, Emblem } from '../ui/Glyphs'

const EASE = [0.7, 0, 0.2, 1] as const

/** Fixed frame: left rail with the emblem, top navigation, and a full-screen menu. */
export function Nav({ ready }: { ready: boolean }) {
  const [active, setActive] = useState<SectionId>('top')
  const [dark, setDark] = useState(false)
  const [open, setOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)

  // Track the section in view, and whether the top bar currently sits over a dark section.
  useEffect(() => {
    const triggers: ScrollTrigger[] = [
      // the bar is transparent over the hero, then turns solid so it never fights the headings
      ScrollTrigger.create({ start: 80, end: 'max', onToggle: (self) => setScrolled(self.isActive) }),
    ]
    document.querySelectorAll<HTMLElement>('[data-section]').forEach((el) => {
      const id = el.id as SectionId
      triggers.push(
        ScrollTrigger.create({
          trigger: el,
          start: 'top 50%',
          end: 'bottom 50%',
          onToggle: (self) => self.isActive && setActive(id),
        }),
      )
      if (el.dataset.theme === 'dark') {
        triggers.push(
          ScrollTrigger.create({
            trigger: el,
            start: 'top 28px',
            end: 'bottom 28px',
            onToggle: (self) => setDark(self.isActive),
          }),
        )
      }
    })
    return () => triggers.forEach((t) => t.kill())
  }, [])

  useEffect(() => {
    lockScroll(open)
    if (!open) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open])

  const go = (id: string) => (e: MouseEvent) => {
    e.preventDefault()
    setOpen(false)
    // let the menu release the scroll lock before travelling
    window.setTimeout(() => scrollToId(id), open ? 80 : 0)
  }

  const current = sections.find((s) => s.id === active) ?? sections[0]
  const tone = dark && !open ? 'text-paper' : 'text-ink'
  const bar = !scrolled || open ? 'border-transparent' : dark ? 'border-line-dark bg-coal' : 'border-line bg-paper'

  return (
    <>
      {/* Left rail (desktop) */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 hidden w-(--rail) flex-col items-center border-r border-line bg-paper transition-transform duration-700 ease-(--ease-out-mech) lg:flex ${
          ready ? '' : '-translate-x-full'
        }`}
      >
        <a
          href="#top"
          onClick={go('top')}
          aria-label="Chiman Esda, back to top"
          className="grid h-14 w-14 shrink-0 place-items-center bg-accent text-paper transition-colors hover:bg-ink"
        >
          <Emblem className="h-7 w-7" />
        </a>
        <div className="display mt-6 text-[13px] tracking-normal [writing-mode:vertical-rl] rotate-180">
          {site.name}
        </div>
        <div className="mt-auto flex flex-col items-center gap-3 pb-5">
          {sections.map((s) => (
            <a
              key={s.id}
              href={`#${s.id}`}
              onClick={go(s.id)}
              aria-label={s.label}
              className={`block w-[3px] transition-all duration-500 ${
                s.id === active ? 'h-7 bg-accent' : 'h-3 bg-ink/20 hover:bg-ink'
              }`}
            />
          ))}
          <span className="label mt-2">{current.code}</span>
        </div>
      </aside>

      {/* Top bar */}
      <header
        className={`fixed left-(--rail) right-0 top-0 z-50 flex h-(--nav-h) items-center justify-between border-b transition-[color,transform,background-color,border-color] duration-500 ${tone} ${bar} ${
          ready ? '' : '-translate-y-full'
        }`}
      >
        <a href="#top" onClick={go('top')} className="flex items-center gap-3 pl-4 lg:pl-6">
          <span className="grid h-9 w-9 place-items-center bg-accent text-paper lg:hidden">
            <Emblem className="h-5 w-5" />
          </span>
          <span className="label">
            <span className="hidden sm:inline">AI Engineer / Founder</span>
            <span className="sm:hidden">{site.name}</span>
          </span>
        </a>

        <nav aria-label="Primary" className="absolute left-1/3 hidden items-center gap-9 pl-6 md:flex">
          {sections.slice(1).map((s) => (
            <a
              key={s.id}
              href={`#${s.id}`}
              onClick={go(s.id)}
              className="group relative py-2 text-[13px] font-semibold"
              aria-current={s.id === active ? 'true' : undefined}
            >
              {s.label}
              <span
                className={`absolute -bottom-0.5 left-0 h-[2px] bg-accent transition-all duration-300 ease-(--ease-out-mech) ${
                  s.id === active ? 'w-full' : 'w-0 group-hover:w-full'
                }`}
              />
            </a>
          ))}
        </nav>

        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          aria-controls="site-menu"
          aria-label={open ? 'Close menu' : 'Open menu'}
          className="relative grid h-(--nav-h) w-(--nav-h) place-items-center bg-ink text-paper transition-colors hover:bg-accent"
        >
          <span className="relative block h-3 w-5">
            <span
              className={`absolute left-0 top-0 h-[2px] w-full bg-current transition-transform duration-300 ${open ? 'translate-y-[5px] rotate-45' : ''}`}
            />
            <span
              className={`absolute bottom-0 left-0 h-[2px] bg-current transition-all duration-300 ${open ? 'w-full -translate-y-[5px] -rotate-45' : 'w-3'}`}
            />
          </span>
        </button>
      </header>

      {/* Full-screen menu */}
      <AnimatePresence>
        {open && (
          <motion.div
            id="site-menu"
            role="dialog"
            aria-modal="true"
            aria-label="Site menu"
            className="fixed inset-0 z-40 flex flex-col overflow-y-auto bg-paper pl-(--rail) pt-(--nav-h)"
            initial={{ clipPath: 'inset(0% 0% 100% 0%)' }}
            animate={{ clipPath: 'inset(0% 0% 0% 0%)' }}
            exit={{ clipPath: 'inset(0% 0% 100% 0%)' }}
            transition={{ duration: 0.7, ease: EASE }}
          >
            <div className="pointer-events-none absolute -right-[20vw] top-[10%] aspect-square w-[70vw] rounded-full border border-line" />
            <div className="absolute bottom-0 right-0 hidden h-[38%] w-[30%] bg-accent chamfer [--c:64px] md:block" />
            <ul className="relative flex flex-1 flex-col justify-center gap-1 px-5 py-10 md:px-12">
              {sections.map((s, i) => (
                <li key={s.id} className="overflow-hidden">
                  <motion.a
                    href={`#${s.id}`}
                    onClick={go(s.id)}
                    className="group flex items-baseline gap-4 py-1"
                    initial={{ y: '110%' }}
                    animate={{ y: 0 }}
                    exit={{ y: '110%' }}
                    transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1], delay: 0.15 + i * 0.05 }}
                  >
                    <span className="label w-8 text-accent">{s.code}</span>
                    <span className="display text-[clamp(2rem,6.5vw,5.5rem)] transition-colors duration-300 group-hover:text-accent">
                      {s.label}
                    </span>
                    <Arrow className="h-5 w-8 -translate-x-3 self-center opacity-0 transition-all duration-300 group-hover:translate-x-0 group-hover:opacity-100" />
                  </motion.a>
                </li>
              ))}
            </ul>
            <div className="label relative flex flex-wrap gap-x-8 gap-y-2 border-t border-line px-5 py-5 md:px-12">
              <a href={`mailto:${site.email}`} className="hover:text-accent">
                Email
              </a>
              <a href={site.links.linkedin} target="_blank" rel="noreferrer noopener" className="hover:text-accent">
                LinkedIn
              </a>
              <a href={site.links.github} target="_blank" rel="noreferrer noopener" className="hover:text-accent">
                GitHub
              </a>
              <span className="ml-auto opacity-50">Unit {site.unit}</span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
