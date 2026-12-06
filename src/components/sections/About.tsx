import { lazy } from 'react'
import { about } from '../../data/site'
import { Lines, Reveal } from '../ui/Reveal'
import { Counter } from '../ui/Counter'
import { Annotation, Eyebrow, GridLines } from '../ui/GridLines'
import { Arrow } from '../ui/Glyphs'
import { LazyScene } from '../three/LazyScene'

const BustScene = lazy(() => import('../three/BustScene'))

export function About() {
  return (
    <section id="about" data-section className="relative overflow-hidden bg-paper">
      <GridLines circles="b" rows={[24, 62]} />

      <Reveal className="relative px-5 pb-20 pt-28 md:px-10 lg:pb-28 lg:pt-36">
        <Eyebrow code="02">The engineer behind the machine</Eyebrow>
        <Lines
          lines={['Not just another', 'code generator.']}
          className="relative z-10 mt-6 text-[clamp(1.9rem,6.1vw,6.4rem)]"
        />

        <div className="mt-8 grid gap-10 lg:mt-0 lg:grid-cols-12 lg:gap-0">
          {/* bust on a grey slab */}
          <div className="relative h-[440px] lg:col-span-5 lg:-mt-10 lg:h-[640px]">
            <div data-block className="absolute bottom-0 left-0 h-[68%] w-[82%]">
              <div className="h-full w-full bg-fog chamfer [--c:56px]" />
            </div>
            <LazyScene className="!absolute inset-0">
              <BustScene className="absolute inset-0" />
            </LazyScene>
            <div
              className="label absolute right-0 top-[18%] [writing-mode:vertical-rl] rotate-180"
              data-fade
            >
              [The Engineer]
            </div>
            <div
              className="absolute bottom-0 right-[18%] grid h-11 w-16 place-items-center bg-accent text-paper chamfer [--c:10px]"
              data-fade
            >
              <Arrow className="h-3.5 w-5" />
            </div>
          </div>

          <div className="lg:col-span-6 lg:col-start-7 lg:pt-24">
            <p className="text-xl font-semibold leading-snug md:text-2xl" data-fade>
              {about.paragraphs[0]}
            </p>
            {about.paragraphs.slice(1).map((p) => (
              <p key={p} className="mt-5 max-w-xl leading-relaxed text-ink/70" data-fade>
                {p}
              </p>
            ))}
            <Annotation top="ENG-02" bottom="IN" className="mt-10" />

            <dl className="mt-10 grid grid-cols-2 gap-x-6 gap-y-8 xl:grid-cols-4">
              {about.stats.map((s) => (
                <div key={s.label} className="relative pt-4" data-fade>
                  <span className="absolute inset-x-0 top-0 h-px bg-ink" />
                  <dd className="display text-[clamp(1.6rem,2.6vw,2.6rem)] tracking-tight">
                    <Counter value={s.value} prefix={'prefix' in s ? s.prefix : ''} suffix={s.suffix} />
                  </dd>
                  <dt className="label mt-2 text-ink/60">{s.label}</dt>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </Reveal>
    </section>
  )
}
