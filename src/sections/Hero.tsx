import { useRef } from 'react'
import { gsap, scrollToId, useGSAP } from '../lib/motion'
import { useUI } from '../store/ui'
import { quality, reducedMotion, webglAvailable } from '../three/quality'
import { intro, useStage } from '../three/stage'
import { Chars, Magnetic } from '../ui/bits'

export const Hero = () => {
  const stage = useStage<HTMLElement>('hero')
  const ready = useUI((s) => s.ready)
  const played = useRef(false)

  useGSAP(() => {
    if (!ready || played.current) return
    played.current = true
    const settled = reducedMotion() || scrollY > innerHeight * 0.5
    const tl = gsap.timeline({ defaults: { ease: 'power3.out' } })
    // Darkness, then the beam, then the bottle through it, then the name, then the line.
    tl.to(intro, { light: 1, duration: 2.6, ease: 'power1.inOut' }, 0.2)
      .to(intro, { drop: 1, duration: 3.2, ease: 'power3.out' }, 0.7)
      .to(intro, { turn: 1, duration: 3.8, ease: 'power2.out' }, 0.7)
      .to(intro, { sweep: 1, duration: 4.4, ease: 'power2.inOut' }, 0.7)
      .fromTo('.wordmark .char-in', { yPercent: 110 }, { yPercent: 0, duration: 1.1, stagger: 0.07 }, 1.7)
      .fromTo('.hero-line-1 .char-in', { yPercent: 112 }, { yPercent: 0, duration: 1.3, stagger: 0.035 }, 2.3)
      .fromTo('.hero-line-2 .char-in', { yPercent: 112 }, { yPercent: 0, duration: 1.5, stagger: 0.04 }, 2.75)
      .fromTo('.hero-foot, .nav-links, .nav-tools', { autoAlpha: 0 }, { autoAlpha: 1, duration: 1.2 }, 3.3)
    if (settled) tl.progress(1)
  }, [ready])

  useGSAP(() => {
    const out = { scrollTrigger: { trigger: stage.current, start: 'top top', end: '70% bottom', scrub: true }, ease: 'none' }
    gsap.to('.hero-line-1', { xPercent: -7, autoAlpha: 0, ...out })
    gsap.to('.hero-line-2', { xPercent: 5, autoAlpha: 0, ...out })
    gsap.to('.hero-foot', { y: -30, autoAlpha: 0, ...out })
  }, { scope: stage, dependencies: [] })

  return (
    <section id="hero" ref={stage} className="stage hero" data-ink="light" aria-labelledby="hero-title">
      <div className="frame">
        {!webglAvailable && <img className="fallback" src="/products/signature.webp" alt="VELMORA eau de parfum" />}
        <h1 id="hero-title" className={quality.high ? '' : 'is-small'}>
          <span className="hero-line-1"><Chars>WEAR YOUR</Chars></span>{' '}
          <span className="hero-line-2"><Chars>PRESENCE.</Chars></span>
        </h1>
        <div className="hero-foot">
          <p>Six fragrances and seven grooming essentials for men, composed to be remembered.</p>
          <Magnetic><button type="button" className="btn btn-line" onClick={() => scrollToId('fragrances')}>Shop fragrances</button></Magnetic>
        </div>
      </div>
    </section>
  )
}
