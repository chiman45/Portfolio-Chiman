import { lazy, useEffect, useSyncExternalStore } from 'react'
import { gsap } from '../../lib/gsap'
import { armour, heroState } from '../../lib/store'
import { useReducedMotion } from '../../hooks/useMedia'
import { site } from '../../data/site'
import { Lines, Reveal } from '../ui/Reveal'
import { ArrowButton } from '../ui/ArrowButton'
import { Annotation, GridLines } from '../ui/GridLines'
import { Turbine } from '../ui/Glyphs'
import { LazyScene } from '../three/LazyScene'

const HeroScene = lazy(() => import('../three/HeroScene'))

export function Hero({ ready }: { ready: boolean }) {
  const reduced = useReducedMotion()
  const open = useSyncExternalStore(armour.subscribe, armour.get)

  // The transformation: once the loader clears, every part of the mech flies into place.
  useEffect(() => {
    if (!ready) return
    if (reduced) {
      heroState.explode = 0
      return
    }
    const tween = gsap.to(heroState, { explode: 0, duration: 2.6, ease: 'expo.out', delay: 0.15 })
    return () => {
      tween.kill()
    }
  }, [ready, reduced])

  return (
    <Reveal
      as="section"
      id="top"
      enabled={ready}
      start="top bottom"
      data-section=""
      className="relative overflow-hidden bg-paper lg:h-svh lg:min-h-[700px]"
    >
      <GridLines circles="a" rows={[30, 43, 75]} />

      {/* orange block behind the mech */}
      <div
        data-block
        className="absolute right-0 top-[9svh] h-[40svh] w-[64%] lg:left-[58%] lg:right-auto lg:top-[13%] lg:h-[57%] lg:w-[27%]"
      >
        <div className="h-full w-full bg-accent chamfer [--c:44px] lg:[--c:72px]" />
      </div>

      {/* 3D mech */}
      <LazyScene
        eager
        className={`!absolute inset-x-0 top-0 h-[52svh] transition-opacity duration-1000 lg:inset-y-0 lg:left-[31%] lg:right-0 lg:h-auto ${
          ready ? 'opacity-100' : 'opacity-0'
        }`}
      >
        <HeroScene className="absolute inset-0" />
      </LazyScene>

      {/* floating annotations */}
      <div className="absolute left-[4%] top-[17%] hidden lg:block">
        <div className="label opacity-60" data-fade>
          [UNIT] {site.unit}
        </div>
        <div className="mt-3 text-lg font-medium" lang="hi" data-fade>
          निर्माण जारी है
        </div>
      </div>
      <Annotation top="IN-01" bottom="2026" className="absolute left-[36%] top-[32%] hidden lg:block" />

      <ol className="absolute right-[3%] top-[14%] hidden w-60 lg:block">
        {site.focus.map((f, i) => (
          <li key={f} className="relative flex gap-4 py-2 text-[13px] font-medium" data-fade>
            <span className="label pt-px opacity-50">0{i + 1}</span>
            {f}
            <span className="absolute inset-x-0 bottom-0 h-px bg-ink/15" />
          </li>
        ))}
      </ol>
      <Turbine className="absolute right-[4%] top-[38%] hidden h-9 w-9 lg:block" />

      {/* headline — difference blend flips it to white wherever it crosses the mech */}
      <Lines
        as="h1"
        lines={['Building', 'the future,', 'one system', 'at a time.']}
        className="pointer-events-none relative z-10 mt-[54svh] px-5 text-[clamp(2.1rem,9.8vw,4.2rem)] text-ink lg:text-white lg:mix-blend-difference lg:absolute lg:bottom-[27%] lg:left-[3.2%] lg:mt-0 lg:px-0 lg:text-[min(6.2vw,10.6vh)]"
      />

      <div className="relative z-10 px-5 pb-10 pt-6 lg:absolute lg:bottom-[5%] lg:left-[3.2%] lg:max-w-[27rem] lg:p-0">
        <p className="label flex flex-wrap gap-x-2 text-[12px]" data-fade>
          {site.roles.map((r, i) => (
            <span key={r} className="flex gap-x-2">
              {i > 0 && <span className="text-accent">|</span>}
              {r}
            </span>
          ))}
        </p>
        <p className="mt-3 max-w-md text-[15px] leading-relaxed text-ink/75" data-fade>
          {site.tagline}
        </p>
        <div className="mt-6 flex flex-wrap gap-3" data-fade>
          <ArrowButton href="#projects" variant="ink">
            Explore my work
          </ArrowButton>
          <ArrowButton href="#contact" variant="outline">
            Let's connect
          </ArrowButton>
        </div>
      </div>

      {/* telemetry panel */}
      <dl
        className="relative z-10 mx-5 mb-12 border border-ink/15 bg-paper p-4 lg:absolute lg:bottom-[6%] lg:right-[3%] lg:m-0 lg:w-72"
        data-fade
      >
        <div className="label mb-3 flex items-center justify-between">
          <span className="opacity-50">SYS / TELEMETRY</span>
          <span className="flex items-center gap-1.5 text-accent">
            <span className="anim-blink h-1.5 w-1.5 bg-accent" />
            LIVE
          </span>
        </div>
        {site.telemetry.map((row) => (
          <div key={row.key} className="label flex justify-between gap-4 border-t border-ink/10 py-1.5">
            <dt className="opacity-50">{row.key}</dt>
            <dd className="text-right">{row.value}</dd>
          </div>
        ))}
      </dl>

      {/* armour toggle: same action as clicking the mech, reachable by keyboard and touch */}
      <button
        type="button"
        onClick={() => armour.toggle()}
        aria-pressed={open}
        data-fade
        className="label absolute right-3 top-[45svh] z-10 flex items-center gap-2 bg-ink px-3 py-2 text-paper transition-colors hover:bg-accent chamfer-br [--c:8px] lg:left-[62%] lg:right-auto lg:top-auto lg:bottom-6"
      >
        <span className={`h-1.5 w-1.5 ${open ? 'bg-accent anim-blink' : 'bg-paper'}`} />
        {open ? 'Reassemble unit' : 'Click unit to open'}
      </button>

      {/* scroll indicator */}
      <div className="absolute bottom-6 left-[36%] hidden items-center gap-3 lg:flex" data-fade aria-hidden>
        <div className="relative h-12 w-px overflow-hidden bg-ink/15">
          <span className="absolute left-0 top-0 h-4 w-px bg-accent" style={{ animation: 'scroll-dot 1.8s var(--ease-mech) infinite' }} />
        </div>
        <span className="label">Scroll</span>
      </div>
    </Reveal>
  )
}
