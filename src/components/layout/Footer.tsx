import { scrollToId } from '../../lib/scroll'
import { Arrow, Emblem } from '../ui/Glyphs'

export function Footer() {
  return (
    <footer className="relative bg-coal text-paper" data-section-footer>
      <div className="flex flex-wrap items-center justify-between gap-4 px-5 py-6 md:px-10">
        <div className="flex items-center gap-3">
          <Emblem className="h-6 w-6 text-accent" />
          <span className="label">Chiman Esda © 2026</span>
        </div>
        <span className="label text-paper/60">Designed &amp; engineered with curiosity.</span>
        <button
          type="button"
          onClick={() => scrollToId('top')}
          className="group label flex items-center gap-2 hover:text-accent"
        >
          Back to top <Arrow className="h-2.5 w-4 -rotate-90 transition-transform group-hover:-translate-y-1" />
        </button>
      </div>
    </footer>
  )
}
