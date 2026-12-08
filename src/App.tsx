import { useCallback, useEffect, useState } from 'react'
import { ScrollTrigger } from './lib/gsap'
import { initScroll } from './lib/scroll'
import { useReducedMotion } from './hooks/useMedia'
import { Loader } from './components/layout/Loader'
import { Cursor } from './components/layout/Cursor'
import { Nav } from './components/layout/Nav'
import { Footer } from './components/layout/Footer'
import { Hero } from './components/sections/Hero'
import { About } from './components/sections/About'
import { Projects } from './components/sections/Projects'
import { Experience } from './components/sections/Experience'
import { Stack } from './components/sections/Stack'
import { Contact } from './components/sections/Contact'

export default function App() {
  const [ready, setReady] = useState(false)
  const reduced = useReducedMotion()
  const onLoaded = useCallback(() => setReady(true), [])

  useEffect(() => initScroll(reduced), [reduced])

  // Layout shifts once fonts and lazy scenes settle; keep scroll positions accurate.
  useEffect(() => {
    const refresh = () => ScrollTrigger.refresh()
    document.fonts?.ready.then(refresh)
    window.addEventListener('load', refresh)
    return () => window.removeEventListener('load', refresh)
  }, [])

  return (
    <>
      {!ready && <Loader onDone={onLoaded} />}
      <Cursor />
      <Nav ready={ready} />
      <main className="pl-(--rail)">
        {/* The hero pins (desktop) only for as long as this wrapper lasts, i.e. while About slides over it. */}
        <div className="relative">
          <Hero ready={ready} />
          <div className="relative z-10 bg-paper lg:shadow-[0_-30px_60px_-20px_rgb(8_8_8/0.35)]">
            {/* leading edge of the incoming section */}
            <div aria-hidden className="absolute inset-x-0 bottom-full hidden h-2 bg-accent lg:block" />
            <div
              aria-hidden
              className="label absolute bottom-full right-[calc(var(--nav-h)+16px)] hidden bg-accent px-3 py-1.5 text-ink chamfer-alt [--c:8px] lg:block"
            >
              02 / About ↓
            </div>
            <About />
          </div>
        </div>
        <Projects />
        <Experience />
        <Stack />
        <Contact />
        <Footer />
      </main>
    </>
  )
}
