import { MotionConfig } from 'framer-motion'
import { Component, lazy, Suspense, useEffect } from 'react'
import { ScrollTrigger, useInk, useSmoothScroll } from './lib/motion'
import { Page } from './sections'
import { useUI } from './store/ui'
import { webglAvailable } from './three/quality'
import { Nav } from './ui/Nav'
import { Overlays } from './ui/Overlays'
import './styles/base.css'
import './styles/sections.css'
import './styles/overlays.css'

const Experience = lazy(() => import('./three/Experience'))

/** If the 3D chunk fails to load or the GPU gives up, the shop still works. */
class StageBoundary extends Component<{ children: React.ReactNode }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError = () => ({ failed: true })
  componentDidCatch() { useUI.getState().setReady() }
  render() { return this.state.failed ? null : this.props.children }
}

export default function App() {
  useSmoothScroll()
  useInk()
  const ready = useUI((s) => s.ready)
  useEffect(() => {
    document.documentElement.classList.toggle('no-webgl', !webglAvailable)
    // Never hold the page hostage to the 3D: the story starts after eight seconds regardless.
    const timer = setTimeout(() => useUI.getState().setReady(), webglAvailable ? 8000 : 0)
    void document.fonts.ready.then(() => ScrollTrigger.refresh())
    return () => clearTimeout(timer)
  }, [])
  return (
    <MotionConfig reducedMotion="user">
      <a className="skip" href="#fragrances">Skip to fragrances</a>
      {webglAvailable && <StageBoundary><Suspense><Experience /></Suspense></StageBoundary>}
      <div className={`curtain ${ready ? 'is-up' : ''}`} aria-hidden="true"><i /></div>
      <Nav />
      <Page />
      <Overlays />
    </MotionConfig>
  )
}
