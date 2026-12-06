import { useLayoutEffect, useRef } from 'react'
import { gsap } from '../../lib/gsap'
import { achievements } from '../../data/achievements'
import { useReducedMotion } from '../../hooks/useMedia'
import { Lines, Reveal } from '../ui/Reveal'
import { Eyebrow, GridLines } from '../ui/GridLines'

export function Experience() {
  const track = useRef<HTMLDivElement>(null)
  const fill = useRef<HTMLDivElement>(null)
  const reduced = useReducedMotion()

  // The timeline spine fills with orange as you scroll through it.
  useLayoutEffect(() => {
    if (reduced || !track.current || !fill.current) return
    const ctx = gsap.context(() => {
      gsap.fromTo(
        fill.current,
        { scaleY: 0 },
        {
          scaleY: 1,
          ease: 'none',
          scrollTrigger: { trigger: track.current, start: 'top 65%', end: 'bottom 65%', scrub: 0.6 },
        },
      )
    })
    return () => ctx.revert()
  }, [reduced])

  return (
    <section id="experience" data-section data-theme="dark" className="relative overflow-hidden bg-coal text-paper">
      <GridLines dark circles="c" rows={[18]} />

      <Reveal className="relative px-5 pb-12 pt-28 md:px-10 lg:pt-36">
        <Eyebrow code="04">Experience / Achievements</Eyebrow>
        <Lines
          lines={[
            'Proof of',
            <>
              execution<span className="text-accent">.</span>
            </>,
          ]}
          className="mt-6 text-[clamp(2.2rem,7.4vw,7.6rem)]"
        />
      </Reveal>

      <div ref={track} className="relative mx-5 pb-28 md:mx-10">
        <div className="absolute bottom-28 left-[13px] top-0 w-px bg-paper/15 lg:left-1/2" />
        <div ref={fill} className="absolute bottom-28 left-[13px] top-0 w-px origin-top bg-accent lg:left-1/2" />

        <ol>
          {achievements.map((a, i) => {
            const right = i % 2 === 1
            return (
              <Reveal as="li" key={a.title} start="top 82%" className="relative grid py-8 lg:grid-cols-2 lg:py-10">
                {/* marker */}
                <div
                  className="absolute left-0 top-9 z-10 grid h-[27px] w-[27px] place-items-center bg-accent font-mono text-[10px] font-bold text-ink chamfer [--c:7px] lg:left-1/2 lg:top-11 lg:-translate-x-1/2"
                  data-fade
                >
                  {String(i + 1).padStart(2, '0')}
                </div>

                <div className={`pl-12 lg:pl-0 ${right ? 'lg:col-start-2 lg:pl-16' : 'lg:pr-16 lg:text-right'}`}>
                  <div className={`label flex items-center gap-3 text-paper/50 ${right ? '' : 'lg:flex-row-reverse'}`} data-fade>
                    <span>LOG_{String(i + 1).padStart(2, '0')}</span>
                    <span className="h-px w-6 bg-paper/30" />
                    <span className="text-accent">{a.tag}</span>
                    {a.when && <span>{a.when}</span>}
                  </div>
                  <Lines as="h3" lines={[a.title]} className="mt-3 text-[clamp(1.15rem,2.2vw,2rem)] !leading-[1.08]" />
                  <p className={`mt-3 max-w-md text-paper/60 ${right ? '' : 'lg:ml-auto'}`} data-fade>
                    {a.detail}
                  </p>
                  <div className="mt-6 h-px bg-paper/15" data-draw />
                </div>
              </Reveal>
            )
          })}
        </ol>
      </div>
    </section>
  )
}
