import { lazy, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { stack } from '../../data/stack'
import { Lines, Reveal } from '../ui/Reveal'
import { Eyebrow, GridLines } from '../ui/GridLines'
import { LazyScene } from '../three/LazyScene'

const StackScene = lazy(() => import('../three/StackScene'))

export function Stack() {
  const [active, setActive] = useState(stack[0].id)
  const [hovered, setHovered] = useState<string | null>(null)
  const category = stack.find((c) => c.id === active) ?? stack[0]
  const tech = category.items.find((t) => t.id === hovered) ?? null

  const pick = (id: string) => {
    setActive(id)
    setHovered(null)
  }

  return (
    <section id="stack" data-section className="relative overflow-hidden bg-fog">
      <GridLines circles="a" rows={[30]} />

      <Reveal className="relative px-5 pb-20 pt-28 md:px-10 lg:pb-28 lg:pt-36">
        <Eyebrow code="05">My toolkit</Eyebrow>
        <Lines lines={['Tools of', 'the trade.']} className="relative z-10 mt-6 text-[clamp(2.2rem,7.4vw,7.6rem)]" />

        <div className="mt-6 grid gap-8 lg:-mt-36 lg:grid-cols-12">
          {/* 3D ecosystem */}
          <div className="relative lg:col-span-7" data-fade>
            <LazyScene className="h-[380px] md:h-[520px] lg:h-[700px]">
              <StackScene className="absolute inset-0" active={active} hovered={hovered} onHover={setHovered} />
            </LazyScene>
            <div className="label pointer-events-none absolute bottom-2 left-0 text-ink/50">
              [Orbit {category.code}] {category.name} — hover a node to inspect
            </div>
          </div>

          {/* controls */}
          <div className="relative z-10 lg:col-span-5 lg:pt-52">
            <div role="tablist" aria-label="Technology categories" data-fade>
              {stack.map((c, i) => {
                const on = c.id === active
                return (
                  <button
                    key={c.id}
                    role="tab"
                    type="button"
                    aria-selected={on}
                    onClick={() => pick(c.id)}
                    className={`group flex w-full items-center gap-4 border-t border-ink/15 py-3.5 text-left transition-colors last:border-b ${
                      on ? 'text-ink' : 'text-ink/45 hover:text-ink'
                    }`}
                  >
                    <span className={`label w-6 ${on ? 'text-accent' : ''}`}>0{i + 1}</span>
                    <span className="display flex-1 text-[15px] tracking-tight md:text-lg">{c.name}</span>
                    <span className="label">{String(c.items.length).padStart(2, '0')}</span>
                    <span className={`h-2.5 w-2.5 transition-colors ${on ? 'bg-accent' : 'bg-ink/15 group-hover:bg-ink'}`} />
                  </button>
                )
              })}
            </div>

            <ul className="mt-7 flex flex-wrap gap-2" data-fade aria-label={`${category.name} technologies`}>
              {category.items.map((t) => {
                const on = t.id === hovered
                return (
                  <li key={t.id}>
                    <button
                      type="button"
                      onMouseEnter={() => setHovered(t.id)}
                      onFocus={() => setHovered(t.id)}
                      onClick={() => setHovered(t.id)}
                      className={`label px-3 py-2 transition-colors chamfer-br [--c:8px] ${
                        on ? 'bg-accent text-paper' : 'bg-paper text-ink hover:bg-ink hover:text-paper'
                      }`}
                    >
                      {t.name}
                    </button>
                  </li>
                )
              })}
            </ul>

            {/* inspector */}
            <div className="mt-7 min-h-[112px] bg-ink p-5 text-paper chamfer [--c:18px]" data-fade aria-live="polite">
              <AnimatePresence mode="wait">
                <motion.div
                  key={tech?.id ?? 'idle'}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.2 }}
                >
                  <div className="label flex justify-between text-paper/50">
                    <span>{tech ? `Component / ${category.name}` : 'Inspector'}</span>
                    <span className="text-accent">{tech ? 'LOCKED' : 'STANDBY'}</span>
                  </div>
                  <div className="display mt-3 text-xl tracking-tight">{tech ? tech.name : 'Select a component'}</div>
                  <p className="mt-2 text-sm text-paper/65">
                    {tech ? tech.note : 'Hover or tap any technology to see how it fits into the system.'}
                  </p>
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
        </div>
      </Reveal>
    </section>
  )
}
