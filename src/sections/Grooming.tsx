import { useRef, useState } from 'react'
import { GROOMING, money } from '../data/products'
import { gsap, useGSAP } from '../lib/motion'
import { useShop } from '../store/shop'
import { useUI } from '../store/ui'
import { reducedMotion, webglAvailable } from '../three/quality'
import { spray, useStage } from '../three/stage'
import { AddToBag } from '../ui/bits'

const [can, ...rest] = GROOMING

export const Grooming = () => {
  const stage = useStage<HTMLElement>('grooming')
  const showProduct = useUI((s) => s.showProduct)
  useGSAP(() => {
    if (reducedMotion()) return
    gsap.timeline({ scrollTrigger: { trigger: stage.current, start: 'top top', end: 'bottom bottom', scrub: 0.4 } })
      .fromTo('.can-title .row-in', { yPercent: 105 }, { yPercent: 0, stagger: 0.06, duration: 0.3, ease: 'power2.out' }, 0)
      .fromTo('.can-copy', { autoAlpha: 0, y: 30 }, { autoAlpha: 1, y: 0, duration: 0.2 }, 0.38)
      .to({}, { duration: 0.4 })
  }, { scope: stage, dependencies: [] })
  return (
    <>
      <section id="grooming" ref={stage} className="stage can" data-ink="light" aria-labelledby="can-title">
        <div className="frame">
          {!webglAvailable && <img className="fallback" src={can.image} alt={can.name} />}
          <h2 id="can-title" className="can-title">
            <span className="row"><span className="row-in">BODY</span></span>{' '}
            <span className="row"><span className="row-in"><i>& grooming</i></span></span>
          </h2>
          <div className="can-copy">
            <h3>{can.name}</h3>
            <p>{can.story}</p>
            <div className="can-actions">
              <AddToBag product={can} />
              {webglAvailable && !reducedMotion() && <button type="button" className="text-link" onClick={() => { spray.at = spray.now }}>Press the nozzle</button>}
              <button type="button" className="text-link" onClick={() => showProduct(can.id)}>Details</button>
            </div>
          </div>
        </div>
      </section>
      <Shelf />
    </>
  )
}

/** The rest of the range as a list, not cards. The picture dissolves through moving water between products. */
const Shelf = () => {
  const showProduct = useUI((s) => s.showProduct)
  const currency = useShop((s) => s.currency)
  const [shown, setShown] = useState(rest[0])
  const root = useRef<HTMLElement>(null)
  const map = useRef<SVGFEDisplacementMapElement>(null)
  const turbulence = useRef<SVGFETurbulenceElement>(null)
  const next = useRef(rest[0].id)

  const show = (id: string) => {
    if (next.current === id) return
    next.current = id
    const swap = () => setShown(rest.find((p) => p.id === next.current)!)
    if (reducedMotion()) return swap()
    const scale = { v: Number(map.current!.getAttribute('scale')) }
    const paint = () => map.current!.setAttribute('scale', String(scale.v))
    gsap.killTweensOf('.shelf-water img')
    gsap.timeline({ overwrite: true })
      .to(scale, { v: 130, duration: 0.32, ease: 'power2.in', onUpdate: paint })
      .to('.shelf-water img', { opacity: 0, duration: 0.3, ease: 'power1.in' }, 0)
      .add(swap)
      .to(scale, { v: 0, duration: 0.95, ease: 'power3.out', onUpdate: paint }, '+=0.02')
      .to('.shelf-water img', { opacity: 1, duration: 0.5 }, '<')
  }

  useGSAP(() => {
    if (reducedMotion()) return
    gsap.fromTo(turbulence.current, { attr: { baseFrequency: '0.006 0.03' } }, { attr: { baseFrequency: '0.009 0.05' }, ease: 'none', scrollTrigger: { trigger: root.current, start: 'top bottom', end: 'bottom top', scrub: true } })
    gsap.from('.shelf li', { autoAlpha: 0, y: 24, stagger: 0.07, duration: 0.8, scrollTrigger: { trigger: '.shelf ul', start: 'top 75%' } })
  }, { scope: root })

  return (
    <section ref={root} className="shelf" data-ink="dark" aria-label="Body and grooming range">
      <svg width="0" height="0" aria-hidden="true">
        <filter id="water" x="-20%" y="-10%" width="140%" height="120%">
          <feTurbulence ref={turbulence} type="fractalNoise" baseFrequency="0.006 0.03" numOctaves="2" seed="4" />
          <feDisplacementMap ref={map} in="SourceGraphic" scale="0" xChannelSelector="R" yChannelSelector="G" />
        </filter>
        <filter id="ripple" x="-10%" y="-5%" width="120%" height="110%">
          <feTurbulence type="fractalNoise" baseFrequency="0.004 0.06" numOctaves="2" seed="9" />
          <feDisplacementMap in="SourceGraphic" scale="26" xChannelSelector="R" yChannelSelector="G" />
        </filter>
      </svg>
      <div className="shelf-stage" aria-hidden="true">
        <div className="shelf-water"><img src={shown.image} alt="" /></div>
        <div className="shelf-reflection"><img src={shown.image} alt="" /></div>
      </div>
      <ul>
        {rest.map((p) => (
          <li key={p.id} className={p.id === shown.id ? 'is-shown' : ''} onPointerEnter={(e) => e.pointerType === 'mouse' && show(p.id)} onFocus={() => show(p.id)}>
            <button type="button" className="shelf-name" onClick={() => showProduct(p.id)}>
              <img src={p.image} alt="" loading="lazy" />
              <span>{p.name}</span>
            </button>
            <p>{p.line}</p>
            <div className="shelf-buy"><span>{p.sizes[0].label}</span><AddToBag product={p} variant="line" /></div>
            <span className="sr-only">{money(p.sizes[0].price, currency)}</span>
          </li>
        ))}
      </ul>
    </section>
  )
}
