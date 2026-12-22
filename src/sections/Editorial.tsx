import { useRef } from 'react'
import { gsap, useGSAP } from '../lib/motion'
import { useUI } from '../store/ui'
import { reducedMotion } from '../three/quality'
import { Chars, Photo } from '../ui/bits'

export const Editorial = () => {
  const root = useRef<HTMLElement>(null)
  const showProduct = useUI((s) => s.showProduct)

  useGSAP(() => {
    if (reducedMotion()) return
    const drift = (target: string, trigger: string, from: number, to: number) =>
      gsap.fromTo(target, { yPercent: from }, { yPercent: to, ease: 'none', scrollTrigger: { trigger, start: 'top bottom', end: 'bottom top', scrub: true } })
    const cross = (targets: string, trigger: string, start = 'top 95%', end = 'top 35%') =>
      gsap.fromTo(targets, { x: (i: number) => (i % 2 ? 1 : -1) * innerWidth }, { x: 0, ease: 'power2.out', stagger: 0.12, scrollTrigger: { trigger, start, end, scrub: 0.5, invalidateOnRefresh: true } })

    // The figure comes out of the dark, the line is spoken from both sides, and the bottle has the last word.
    gsap.timeline({ defaults: { ease: 'power2.out' }, scrollTrigger: { trigger: '.cover', start: 'top 60%', end: 'bottom bottom', scrub: 0.5, invalidateOnRefresh: true } })
      .fromTo('.cover-photo', { opacity: 0, scale: 1.22 }, { opacity: 1, scale: 1, duration: 0.7 }, 0)
      .fromTo('.cover-title > span', { x: (i: number) => (i % 2 ? 1.1 : -1.1) * innerWidth }, { x: 0, duration: 0.42, stagger: 0.11 }, 0.1)
      .fromTo('.cover-bottle', { yPercent: 112 }, { yPercent: 0, duration: 0.36 }, 0.5)
      .to({}, { duration: 0.12 })

    cross('.spread-title > span', '.spread-title')
    gsap.fromTo('.spread-a', { clipPath: 'inset(0% 100% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', ease: 'none', scrollTrigger: { trigger: '.spread-a', start: 'top 90%', end: 'top 25%', scrub: 0.4 } })
    gsap.fromTo('.spread-c', { clipPath: 'inset(0% 0% 0% 100%)' }, { clipPath: 'inset(0% 0% 0% 0%)', ease: 'none', scrollTrigger: { trigger: '.spread-a', start: 'top 75%', end: 'top 15%', scrub: 0.4 } })
    drift('.spread-a img', '.spread', -6, 5)
    drift('.spread-b', '.spread', 14, -14)
    drift('.gate-photo img', '.gate', -6, 6)
    // The last image opens like a door, from a slit of light to the full frame.
    gsap.fromTo('.gate-photo', { clipPath: 'inset(0% 46% 0% 46%)' }, { clipPath: 'inset(0% 0% 0% 0%)', ease: 'none', scrollTrigger: { trigger: '.gate', start: 'top 85%', end: 'top top', scrub: true } })
    gsap.fromTo('.gate .char-in', { yPercent: 110 }, { yPercent: 0, duration: 1.1, stagger: 0.018, scrollTrigger: { trigger: '.gate', start: 'top 12%' } })
  }, { scope: root })

  return (
    <section id="story" ref={root} className="editorial" data-ink="light" data-landing="0" aria-label="Our story">
      <div className="cover">
        <div className="cover-frame">
          <figure className="cover-photo"><Photo name="collar" alt="A man in a dark shawl-collar knit, seen from the chin down against black" focus="50% 45%" sizes="(max-width: 900px) 160vw, 75vw" /></figure>
          <h2 className="cover-title">
            <span>A SCENT THAT</span>{' '}
            <span>SPEAKS <em>before</em></span>{' '}
            <span>YOU DO.</span>
          </h2>
          <button type="button" className="cover-bottle" onClick={() => showProduct('noir')} aria-label="View Velmora Noir"><img src="/products/noir.webp" alt="" loading="lazy" /></button>
        </div>
      </div>

      <div className="spread">
        <h3 className="spread-title"><span>CUT LIKE A COAT.</span>{' '}<span>WORN LIKE SKIN.</span></h3>
        <figure className="spread-a"><Photo name="atelier" alt="A tailored peak-lapel jacket on a stand in a brick workshop" focus="40% 30%" sizes="(max-width: 900px) 100vw, 45vw" /></figure>
        <figure className="spread-b"><Photo name="stride" alt="A man in a black suit and sunglasses walking past stone columns" focus="50% 30%" sizes="(max-width: 900px) 60vw, 28vw" /></figure>
        <button type="button" className="spread-c" onClick={() => showProduct('noir')} aria-label="View Velmora Noir"><img src="/notes/campaign.webp" alt="" loading="lazy" /></button>
        <div className="spread-copy">
          <p className="spread-lead">VELMORA began with a tailor’s question. Why does a man spend weeks on a suit, and thirty seconds on the thing people remember?</p>
          <p>So we work the way a cutting room does. Few materials, bought well. A pattern is drafted, worn, taken apart and drafted again. Each fragrance spends a full season on skin before we sign it. Most never leave the bench.</p>
          <p className="spread-end">Six did.</p>
        </div>
      </div>

      <div className="gate">
        <div className="gate-frame">
          <figure className="gate-photo"><Photo name="boardroom" alt="A man in a dark three-piece suit with folded arms, half in shadow" focus="50% 36%" sizes="100vw" /></figure>
          <p className="gate-title">
            <span><Chars>CRAFTED FOR</Chars></span>{' '}
            <span className="is-italic"><Chars>the</Chars></span>{' '}
            <span><Chars>UNFORGETTABLE.</Chars></span>
          </p>
        </div>
      </div>
    </section>
  )
}
