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
        <Hero ready={ready} />
        <About />
        <Projects />
        <Experience />
        <Stack />
        <Contact />
        <Footer />
      </main>
    </>
  )
}
