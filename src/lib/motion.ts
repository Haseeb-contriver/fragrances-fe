import gsap from 'gsap'
import { useGSAP } from '@gsap/react'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Lenis from 'lenis'
import { useEffect } from 'react'
import { anyOverlay, useUI } from '../store/ui'
import { reducedMotion } from '../three/quality'

gsap.registerPlugin(ScrollTrigger, useGSAP)
gsap.defaults({ ease: 'power3.out' })
ScrollTrigger.config({ ignoreMobileResize: true })

export { gsap, ScrollTrigger, useGSAP }
export const EASE = [0.22, 0.8, 0.2, 1] as const

let lenis: Lenis | null = null

export const scrollToId = (id: string) => {
  const el = document.getElementById(id)
  if (!el) return
  // A pinned section can name how far through its sequence a link should land.
  const travel = Math.max(0, el.offsetHeight - innerHeight) * Number(el.dataset.landing ?? 0)
  const y = el.getBoundingClientRect().top + scrollY + travel
  if (lenis) lenis.scrollTo(y, { duration: 1.6, force: true })
  else scrollTo(0, y)
  // Move focus with the viewport so keyboard users land where they asked to go.
  el.setAttribute('tabindex', '-1')
  el.focus({ preventScroll: true })
}

export const scrollToY = (y: number) => (lenis ? lenis.scrollTo(y, { duration: 1.2 }) : scrollTo(0, y))

/** Wheel smoothing on desktop only. Touch keeps native momentum. */
export const useSmoothScroll = () => {
  const overlay = useUI(anyOverlay)
  useEffect(() => {
    if (reducedMotion()) return
    lenis = new Lenis({ lerp: 0.11, wheelMultiplier: 0.95 })
    lenis.on('scroll', ScrollTrigger.update)
    const tick = (time: number) => lenis?.raf(time * 1000)
    gsap.ticker.add(tick)
    gsap.ticker.lagSmoothing(0)
    return () => {
      gsap.ticker.remove(tick)
      lenis?.destroy()
      lenis = null
    }
  }, [])
  useEffect(() => {
    document.documentElement.classList.toggle('locked', overlay)
    if (overlay) lenis?.stop()
    else lenis?.start()
  }, [overlay])
}

/** Navigation ink follows whichever section sits beneath the bar. */
export const useInk = () => {
  useEffect(() => {
    let frame = 0
    const read = () => {
      frame = 0
      for (const el of document.querySelectorAll<HTMLElement>('[data-ink]')) {
        const r = el.getBoundingClientRect()
        if (r.top <= 36 && r.bottom > 36) return useUI.getState().setInk(el.dataset.ink as 'light' | 'dark')
      }
    }
    let last = scrollY
    const queue = () => {
      frame ||= requestAnimationFrame(read)
      const moved = scrollY - last
      if (Math.abs(moved) < 6) return
      last = scrollY
      const navAway = moved > 0 && scrollY > innerHeight * 0.5
      if (navAway !== useUI.getState().navAway) useUI.setState({ navAway })
    }
    addEventListener('scroll', queue, { passive: true })
    const observer = new MutationObserver(queue)
    observer.observe(document.body, { subtree: true, attributes: true, attributeFilter: ['data-ink'] })
    read()
    return () => { removeEventListener('scroll', queue); observer.disconnect(); cancelAnimationFrame(frame) }
  }, [])
}
