import { useRef, useState, type PointerEvent } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { projects, type Project } from '../../data/projects'
import { site } from '../../data/site'
import { Lines, Reveal } from '../ui/Reveal'
import { Eyebrow, GridLines } from '../ui/GridLines'
import { Arrow, GitHubMark } from '../ui/Glyphs'
import { Artwork } from '../projects/Artwork'
import { useFinePointer, useReducedMotion } from '../../hooks/useMedia'

const tones = {
  accent: { bg: 'bg-accent', fg: '#080808', hi: '#ffffff' },
  fog: { bg: 'bg-fog', fg: '#080808', hi: '#ff5722' },
  coal: { bg: 'bg-coal', fg: '#ffffff', hi: '#ff5722' },
} as const

/** Artwork panel that tilts toward the cursor. */
function ArtPanel({ project, index }: { project: Project; index: number }) {
  const ref = useRef<HTMLDivElement>(null)
  const fine = useFinePointer()
  const reduced = useReducedMotion()
  const tone = tones[project.tone]

  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    if (!fine || reduced || !ref.current) return
    const r = e.currentTarget.getBoundingClientRect()
    const x = (e.clientX - r.left) / r.width - 0.5
    const y = (e.clientY - r.top) / r.height - 0.5
    ref.current.style.transform = `rotateY(${x * 10}deg) rotateX(${-y * 10}deg) translateZ(0)`
  }
  const onLeave = () => {
    if (ref.current) ref.current.style.transform = ''
  }

  return (
    <div className="[perspective:1100px]" onPointerMove={onMove} onPointerLeave={onLeave} data-cursor>
      <div data-block>
        <div
          ref={ref}
          className={`relative aspect-[5/4] w-full transition-transform duration-500 ease-(--ease-out-mech) ${tone.bg} ${
            index % 2 ? 'chamfer-alt' : 'chamfer'
          } [--c:40px] md:[--c:64px]`}
        >
          <div className="absolute inset-0 p-5 md:p-8">
            <Artwork art={project.art} fg={tone.fg} hi={tone.hi} />
          </div>
        </div>
      </div>
    </div>
  )
}

function ProjectCase({ project, index }: { project: Project; index: number }) {
  const [open, setOpen] = useState(index === 0)
  const flip = index % 2 === 1
  const num = String(index + 1).padStart(2, '0')
  const panelId = `case-${project.id}`

  return (
    <Reveal as="article" start="top 80%" className="relative border-t border-ink/15 px-5 py-14 md:px-10 lg:py-20">
      <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-8">
        <div className={`lg:col-span-6 ${flip ? 'lg:col-start-7' : ''}`}>
          <div className="flex items-end gap-5">
            <span
              className="display text-[clamp(4rem,10vw,9rem)] leading-[0.8] text-transparent [-webkit-text-stroke:1.5px_var(--color-ink)]"
              data-fade
              aria-hidden
            >
              {num}
            </span>
            <span className="label pb-2 text-ink/60" data-fade>
              Project {num}
              <br />
              {project.kind}
            </span>
          </div>
          <Lines as="h3" lines={[project.title]} className="mt-6 text-[clamp(1.7rem,4vw,3.8rem)]" />
          <p className="mt-5 max-w-xl text-lg leading-relaxed text-ink/75" data-fade>
            {project.description}
          </p>
          <ul className="mt-6 flex flex-wrap gap-2" data-fade aria-label="Technology stack">
            {project.stack.map((s) => (
              <li key={s} className="label border border-ink/20 px-2.5 py-1">
                {s}
              </li>
            ))}
          </ul>

          <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3" data-fade>
            <button
              type="button"
              onClick={() => setOpen((v) => !v)}
              aria-expanded={open}
              aria-controls={panelId}
              className="group label flex h-11 items-center gap-3 bg-ink pl-4 pr-3 text-paper transition-colors hover:bg-accent chamfer-br [--c:10px]"
            >
              {open ? 'Close case file' : 'Open case file'}
              <span className="relative block h-3 w-3">
                <span className="absolute left-0 top-1/2 h-[2px] w-full -translate-y-1/2 bg-current" />
                <span
                  className={`absolute left-1/2 top-0 h-full w-[2px] -translate-x-1/2 bg-current transition-transform duration-300 ${open ? 'scale-y-0' : ''}`}
                />
              </span>
            </button>
            {/* every project links to GitHub: its own repo when set, otherwise the profile */}
            <a
              href={project.github || site.links.github}
              target="_blank"
              rel="noreferrer noopener"
              className="group label flex h-11 items-center gap-2.5 px-4 shadow-[inset_0_0_0_1.5px_var(--color-ink)] transition-colors hover:bg-ink hover:text-paper chamfer-br [--c:10px]"
            >
              <GitHubMark className="h-4 w-4" />
              GitHub
              <Arrow className="h-2.5 w-4 transition-transform group-hover:translate-x-1" />
            </a>
            {project.live && (
              <a href={project.live} target="_blank" rel="noreferrer noopener" className="group label flex items-center gap-2 hover:text-accent">
                Live demo <Arrow className="h-2.5 w-4 transition-transform group-hover:translate-x-1" />
              </a>
            )}
          </div>
        </div>

        <div className={`lg:col-span-5 ${flip ? 'lg:col-start-1 lg:row-start-1' : 'lg:col-start-8'}`}>
          <ArtPanel project={project} index={index} />
        </div>
      </div>

      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            id={panelId}
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
            className="overflow-hidden"
          >
            <div className="mt-12 grid gap-8 border-t border-ink/15 pt-8 md:grid-cols-3">
              <div>
                <h4 className="label text-accent">[Problem]</h4>
                <p className="mt-3 leading-relaxed text-ink/75">{project.problem}</p>
              </div>
              <div>
                <h4 className="label text-accent">[Solution]</h4>
                <p className="mt-3 leading-relaxed text-ink/75">{project.solution}</p>
              </div>
              <div>
                <h4 className="label text-accent">[Key highlights]</h4>
                <ul className="mt-3">
                  {project.highlights.map((h, i) => (
                    <li key={h} className="flex gap-3 border-b border-ink/10 py-1.5 text-[15px]">
                      <span className="label pt-1 text-ink/40">{String(i + 1).padStart(2, '0')}</span>
                      {h}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </Reveal>
  )
}

export function Projects() {
  return (
    <section id="projects" data-section className="relative overflow-hidden bg-paper">
      <GridLines circles="none" rows={[]} />
      <Reveal className="relative px-5 pb-14 pt-28 md:px-10 lg:pt-36">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <Eyebrow code="03">System deployments</Eyebrow>
            <Lines
              lines={['Projects:', 'Built in the', 'real world.']}
              className="mt-6 text-[clamp(1.9rem,6.1vw,6.4rem)]"
            />
          </div>
          <p className="label max-w-56 pb-3 text-ink/60" data-fade>
            {String(projects.length).padStart(2, '0')} case files
            <br />
            From public-sector AI to hardware on the bench.
          </p>
        </div>
      </Reveal>

      <div className="relative">
        {projects.map((p, i) => (
          <ProjectCase key={p.id} project={p} index={i} />
        ))}
      </div>
    </section>
  )
}
