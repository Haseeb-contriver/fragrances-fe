import { AnimatePresence, motion } from 'framer-motion'
import { useMemo, useRef, useState } from 'react'
import { MOODS, type Mood } from '../data/moods'
import { FRAGRANCES, type Fragrance } from '../data/products'
import { EASE, gsap, useGSAP } from '../lib/motion'
import { useUI } from '../store/ui'
import { finder, useStage } from '../three/stage'
import { AddToBag, Photo } from '../ui/bits'

type Point = [number, number]
const clamp = (n: number) => Math.min(1, Math.max(0, n))

const rank = ([x, y]: Point): { f: Fragrance; match: number }[] =>
  FRAGRANCES.map((f) => ({ f, match: Math.round(100 - Math.min(1, Math.hypot(f.map[0] - x, f.map[1] - y) / 1.2) * 100) })).sort((a, b) => b.match - a.match)

const describe = ([x, y]: Point) =>
  `${x < 0.25 ? 'Fresh' : x < 0.5 ? 'Mostly fresh' : x < 0.75 ? 'Leaning dark' : 'Dark'}, ${y < 0.25 ? 'worn close' : y < 0.5 ? 'noticed nearby' : y < 0.75 ? 'noticed across a table' : 'noticed across a room'}`

const slide = { duration: 0.7, ease: EASE }

export const Finder = () => {
  const stage = useStage<HTMLElement>('finder')
  const showProduct = useUI((s) => s.showProduct)
  const [mood, setMood] = useState(MOODS[0])
  const [at, setAt] = useState<Point>(MOODS[0].at)
  const map = useRef<HTMLDivElement>(null)
  const [dragging, setDragging] = useState(false)
  const [best, second] = useMemo(() => rank(at), [at])

  const choose = (m: Mood) => { setMood(m); setAt(m.at); finder.mood = m.id }
  const move = (e: React.PointerEvent) => {
    const r = map.current!.getBoundingClientRect()
    setAt([clamp((e.clientX - r.left) / r.width), clamp(1 - (e.clientY - r.top) / r.height)])
  }

  useGSAP(() => {
    const mm = gsap.matchMedia()
    // The question is asked at full size, then the photograph settles and the tools arrive around it.
    // The media query matches the pinned layout in sections.css.
    mm.add('(min-width: 1101px) and (min-height: 600px) and (prefers-reduced-motion: no-preference)', () => {
      gsap.set('.finder-moods, .finder-map', { autoAlpha: 0 })
      gsap.set('.finder-bottle-in', { autoAlpha: 0, yPercent: 60 })
      gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: stage.current, start: 'top 45%', end: 'bottom bottom', scrub: 0.5 } })
        .fromTo('.finder-scene', { y: () => -innerHeight * 1.15, scale: 1.14 }, { y: 0, duration: 0.4, ease: 'power2.out' }, 0)
        .fromTo('.finder-photo-in', { yPercent: 14 }, { yPercent: 0, duration: 0.6, ease: 'power1.out' }, 0)
        .fromTo('.finder-title span:first-child', { x: () => -innerWidth, opacity: 1 }, { x: 0, duration: 0.36, ease: 'power2.out' }, 0.08)
        .fromTo('.finder-title span:last-child', { x: () => innerWidth, opacity: 1 }, { x: 0, duration: 0.36, ease: 'power2.out' }, 0.12)
        .to('.finder-title span:first-child', { x: () => -innerWidth * 0.24, opacity: 0, duration: 0.14, ease: 'power1.in' }, 0.58)
        .to('.finder-title span:last-child', { x: () => innerWidth * 0.24, opacity: 0, duration: 0.14, ease: 'power1.in' }, 0.58)
        .to('.finder-scene', { scale: 1, duration: 0.2, ease: 'power2.inOut' }, 0.58)
        .fromTo('.finder-moods', { x: () => -innerWidth * 0.3 }, { x: 0, autoAlpha: 1, duration: 0.2, ease: 'power2.out' }, 0.66)
        .fromTo('.finder-map', { x: () => innerWidth * 0.3 }, { x: 0, autoAlpha: 1, duration: 0.2, ease: 'power2.out' }, 0.66)
        .to('.finder-bottle-in', { autoAlpha: 1, yPercent: 0, duration: 0.16, ease: 'power2.out' }, 0.7)
        .to({}, { duration: 0.14 })
    })
    mm.add('(max-width: 1100px) and (prefers-reduced-motion: no-preference), (max-height: 599px) and (prefers-reduced-motion: no-preference)', () => {
      const enter = (target: string, from: gsap.TweenVars, trigger = target, end = 'top 45%') =>
        gsap.fromTo(target, from, { x: 0, yPercent: 0, ease: 'power2.out', scrollTrigger: { trigger, start: 'top 95%', end, scrub: 0.4 } })
      enter('.finder-title span:first-child', { x: () => -innerWidth }, '.finder-title')
      enter('.finder-title span:last-child', { x: () => innerWidth }, '.finder-title')
      enter('.finder-photo-in', { yPercent: -101 }, '.finder-scene')
      enter('.finder-text-wrap', { x: () => -innerWidth * 0.6 }, '.finder-text-wrap', 'top 70%')
      enter('.finder-result', { x: () => innerWidth * 0.6 }, '.finder-result', 'top 78%')
    })
  }, { scope: stage })

  return (
    <section id="finder" ref={stage} className="stage finder" data-ink="light" data-landing="0.96" aria-labelledby="finder-title">
      <div className="frame">
        <h2 id="finder-title" className="finder-title"><span>WHO ARE</span>{' '}<span>YOU TONIGHT?</span></h2>
        <div className="finder-grid">
          <div className="finder-moods">
            <p className="finder-ask" aria-hidden="true">Who are you tonight?</p>
            <ul>
              {MOODS.map((m) => (
                <li key={m.id}><button type="button" aria-pressed={m.id === mood.id} onClick={() => choose(m)}>{m.name}</button></li>
              ))}
            </ul>
            <div className="finder-text-wrap">
              <AnimatePresence mode="wait" initial={false}>
                <motion.p key={mood.id} className="finder-text" initial={{ opacity: 0, x: -90 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, transition: { duration: 0.15 } }} transition={slide}>{mood.text}</motion.p>
              </AnimatePresence>
            </div>
          </div>

          <div className="finder-scene">
            <div className="finder-photo">
              <div className="finder-photo-in">
                <AnimatePresence initial={false}>
                  <motion.div key={mood.id} className="finder-shot" initial={{ y: '-100%' }} animate={{ y: 0 }} exit={{ y: '22%' }} transition={{ duration: 1.1, ease: EASE }}>
                    <Photo name={mood.photo} alt="" focus={mood.focus} sizes="(max-width: 1100px) 100vw, 40vw" />
                  </motion.div>
                </AnimatePresence>
              </div>
            </div>
            <div className="finder-bottle-in">
              <AnimatePresence mode="popLayout" initial={false}>
                <motion.button key={best.f.id} type="button" className="finder-bottle" onClick={() => showProduct(best.f.id)} aria-label={`View ${best.f.name}`}
                  initial={{ opacity: 0, y: 60 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -40 }} transition={slide}>
                  <img src={best.f.image} alt="" />
                </motion.button>
              </AnimatePresence>
            </div>
          </div>

          <div className="finder-map">
            <p className="finder-how">Drag the marker to where you want to be. We match the closest fragrance.</p>
            <div className="map-wrap">
              <span className="axis axis-t">Commanding</span><span className="axis axis-b">Quiet</span>
              <span className="axis axis-l">Fresh</span><span className="axis axis-r">Dark</span>
              <div ref={map} className={`map ${dragging ? 'is-dragging' : ''}`}
                onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); setDragging(true); move(e) }}
                onPointerMove={(e) => dragging && move(e)}
                onPointerUp={() => setDragging(false)} onPointerCancel={() => setDragging(false)}>
                <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
                  <path d="M50 0V100M0 50H100" />
                  <line className="map-tie" x1={at[0] * 100} y1={100 - at[1] * 100} x2={best.f.map[0] * 100} y2={100 - best.f.map[1] * 100} />
                </svg>
                {FRAGRANCES.map((f) => (
                  <span key={f.id} className={`map-dot ${f.id === best.f.id ? 'is-best' : ''} ${f.map[0] > 0.6 ? 'is-left' : ''}`} style={{ left: `${f.map[0] * 100}%`, top: `${100 - f.map[1] * 100}%` }}>{f.name.replace('Velmora ', '')}</span>
                ))}
                <label className="map-range"><span className="sr-only">Fresh to dark</span><input type="range" min={0} max={100} value={Math.round(at[0] * 100)} aria-valuetext={describe(at)} onChange={(e) => setAt([+e.target.value / 100, at[1]])} /></label>
                <label className="map-range"><span className="sr-only">Quiet to commanding</span><input type="range" min={0} max={100} value={Math.round(at[1] * 100)} aria-valuetext={describe(at)} onChange={(e) => setAt([at[0], +e.target.value / 100])} /></label>
                <i className="map-you" style={{ left: `${at[0] * 100}%`, top: `${100 - at[1] * 100}%` }} />
              </div>
            </div>
            <div className="finder-result">
              <p className="finder-describe">{describe(at)}</p>
              <h3 aria-live="polite"><motion.b key={best.f.id} initial={{ opacity: 0, x: 90 }} animate={{ opacity: 1, x: 0 }} transition={slide}>{best.f.name}</motion.b><span>{best.match}% match</span></h3>
              <p>{best.f.line}</p>
              <div className="finder-actions">
                <AddToBag product={best.f} />
                <button type="button" className="text-link" onClick={() => showProduct(second.f.id)}>Or try {second.f.name.replace('Velmora ', '')}, {second.match}%</button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
