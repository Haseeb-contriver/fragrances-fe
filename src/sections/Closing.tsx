import { useRef, useState } from 'react'
import { DISCOVERY, FRAGRANCES, money } from '../data/products'
import { gsap, scrollToId, useGSAP } from '../lib/motion'
import { useShop } from '../store/shop'
import { useUI } from '../store/ui'
import { reducedMotion, webglAvailable } from '../three/quality'
import { useStage } from '../three/stage'
import { AddToBag, Chars, Magnetic } from '../ui/bits'
import { LINKS } from '../ui/Nav'

export const Discovery = () => {
  const stage = useStage<HTMLElement>('discovery')
  const showProduct = useUI((s) => s.showProduct)
  const currency = useShop((s) => s.currency)
  useGSAP(() => {
    if (reducedMotion()) return
    gsap.fromTo('.set-title .char-in', { yPercent: 110 }, { yPercent: 0, duration: 1.1, stagger: 0.018, scrollTrigger: { trigger: stage.current, start: 'top 35%' } })
  }, { scope: stage, dependencies: [] })
  return (
    <section id="discovery" ref={stage} className="stage set" data-ink="light" aria-labelledby="set-title">
      <div className="frame">
        {!webglAvailable && <img className="fallback" src={DISCOVERY.image} alt={DISCOVERY.name} />}
        <div className="set-copy">
          <h2 id="set-title" className="set-title"><Chars>FIND THE SCENT THAT BECOMES YOURS.</Chars></h2>
          <p className="set-lead">{DISCOVERY.story}</p>
          <ul className="set-list">
            {FRAGRANCES.map((f) => <li key={f.id}><button type="button" onClick={() => showProduct(f.id)}><b>{f.name.replace('Velmora ', '')}</b>{f.family}</button></li>)}
          </ul>
          <div className="set-buy">
            <p className="set-price">{money(DISCOVERY.sizes[0].price, currency)}<small>{DISCOVERY.type}</small></p>
            <Magnetic><AddToBag product={DISCOVERY} openBag /></Magnetic>
          </div>
        </div>
      </div>
    </section>
  )
}

export const Finale = () => {
  const stage = useStage<HTMLElement>('finale')
  useGSAP(() => {
    if (reducedMotion()) return
    gsap.timeline({ scrollTrigger: { trigger: stage.current, start: 'top top', end: 'bottom bottom', scrub: 0.4 } })
      .to({}, { duration: 0.35 })
      .fromTo('.last-1 .char-in', { yPercent: 112 }, { yPercent: 0, stagger: 0.012, duration: 0.2, ease: 'power2.out' })
      .fromTo('.last-2 .char-in', { yPercent: 112 }, { yPercent: 0, stagger: 0.01, duration: 0.2, ease: 'power2.out' }, '-=0.12')
      .fromTo('.last-cta', { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.08 })
      .to({}, { duration: 0.08 })
  }, { scope: stage, dependencies: [] })
  return (
    <section ref={stage} className="stage finale" data-ink="light" aria-labelledby="finale-title">
      <div className="frame">
        {!webglAvailable && <img className="fallback" src="/products/signature.webp" alt="VELMORA eau de parfum" />}
        <h2 id="finale-title">
          <span className="last-1"><Chars>LEAVE A</Chars></span>{' '}
          <span className="last-2"><Chars>LASTING PRESENCE.</Chars></span>
        </h2>
        <div className="last-cta"><Magnetic><button type="button" className="btn btn-solid" onClick={() => scrollToId('finder')}>Discover your signature</button></Magnetic></div>
      </div>
    </section>
  )
}

export const Footer = () => {
  const { showInfo, showProduct } = useUI()
  const root = useRef<HTMLElement>(null)
  const [joined, setJoined] = useState(false)
  useGSAP(() => {
    if (reducedMotion()) return
    const from = (targets: string, vars: gsap.TweenVars, trigger: gsap.DOMTarget, start: string, end: string) =>
      gsap.fromTo(targets, vars, { x: 0, yPercent: 0, ease: 'power2.out', stagger: 0.08, scrollTrigger: { trigger, start, end, scrub: 0.5, invalidateOnRefresh: true } })
    from('.footer-news h2 > span', { x: (n: number) => (n % 2 ? 0.7 : -0.7) * innerWidth }, root.current, 'top 90%', 'top 35%')
    from('.lineup-bottle', { yPercent: 104 }, '.lineup', 'top 95%', 'top 50%')
  }, { scope: root })
  const jump = (id: string) => (e: React.MouseEvent) => { e.preventDefault(); scrollToId(id) }
  return (
    <footer ref={root} className="footer" data-ink="light">
      <div className="footer-news">
        <h2><span>BE FIRST TO WEAR</span>{' '}<span>THE SEVENTH.</span></h2>
        <div className="footer-join">
          {joined ? <p role="status">You are on the list. The next letter is yours.</p> : (
            <form onSubmit={(e) => { e.preventDefault(); setJoined(true) }}>
              <label><span className="sr-only">Email address</span><input type="email" name="email" required autoComplete="email" placeholder="Your email address" /></label>
              <button className="btn btn-solid">Subscribe</button>
            </form>
          )}
          <p>Six fragrances so far. Subscribers smell the next one before it goes on sale. About four letters a year.</p>
        </div>
      </div>

      <ul className="lineup" aria-label="The fragrance collection">
        {FRAGRANCES.map((f) => (
          <li key={f.id}>
            <button type="button" onClick={() => showProduct(f.id)}>
              <span className="lineup-name">{f.name.replace('Velmora ', '')}</span>
              <span className="lineup-mask"><span className="lineup-bottle"><img src={f.image} alt="" loading="lazy" /></span></span>
            </button>
          </li>
        ))}
      </ul>

      <nav aria-label="Footer" className="footer-links">
        <div><h3>Explore</h3><ul>{LINKS.map(([l, id]) => <li key={id}><a href={`#${id}`} onClick={jump(id)}>{l}</a></li>)}</ul></div>
        <div><h3>Customer care</h3><ul>
          <li><button type="button" onClick={() => showInfo('contact')}>Contact us</button></li>
          <li><button type="button" onClick={() => showInfo('shipping')}>Shipping and returns</button></li>
          <li><button type="button" onClick={() => showInfo('care')}>Fragrance care</button></li>
        </ul></div>
        <div><h3>Follow</h3><ul>
          <li><a href="https://www.instagram.com/" target="_blank" rel="noreferrer">Instagram</a></li>
        </ul></div>
        <p className="footer-line">Define your presence. Be remembered without saying a word.</p>
      </nav>

      <svg className="footer-mark" viewBox="0 0 1600 268" role="img" aria-label="VELMORA"><text x="800" y="250" textAnchor="middle" textLength="1590" lengthAdjust="spacingAndGlyphs" fontSize="340">VELMORA</text></svg>
      <div className="footer-end">
        <p>© {new Date().getFullYear()} VELMORA. A fictional house, built as a design demonstration.</p>
        <button type="button" onClick={() => showInfo('privacy')}>Privacy</button>
        <a href="#hero" onClick={jump('hero')}>Back to top</a>
      </div>
    </footer>
  )
}
