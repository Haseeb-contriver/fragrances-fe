import { AnimatePresence, motion } from 'framer-motion'
import { useState } from 'react'
import { ACTS } from '../data/notes'
import { EASE, ScrollTrigger, useGSAP } from '../lib/motion'
import { webglAvailable } from '../three/quality'
import { actPosition, useStage } from '../three/stage'

export const Notes = () => {
  const stage = useStage<HTMLElement>('notes')
  const [act, setAct] = useState(0)
  const [picked, setPicked] = useState<string | null>(null)
  const current = ACTS[act]
  const note = current.notes.find((n) => n.id === picked) ?? current.notes[0]

  useGSAP(() => {
    ScrollTrigger.create({
      trigger: stage.current, start: 'top top', end: 'bottom bottom',
      onUpdate: (s) => setAct(Math.round(actPosition(s.progress))),
    })
  }, [])

  return (
    <section id="notes" ref={stage} className="stage notes" data-ink="light" aria-labelledby="notes-title">
      <div className="frame">
        <h2 id="notes-title" className="notes-title">The art of fragrance</h2>
        {!webglAvailable && <img className="fallback" src="/products/signature.webp" alt="" />}
        <AnimatePresence mode="wait" initial={false}>
          <motion.div key={current.id} className="act" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, transition: { duration: 0.25 } }} transition={{ duration: 0.7 }}>
            <p className="act-time">
              {[current.from, current.to].map((n, i) => (
                <span className="act-clip" key={i}>
                  <motion.b initial={{ y: '100%' }} animate={{ y: 0 }} transition={{ duration: 1, ease: EASE, delay: i * 0.12 }}>{i ? `–${n}` : n}</motion.b>
                </span>
              ))}
              <small>{current.unit}</small>
            </p>
            <h3>{current.title}</h3>
            <p className="act-text">{current.text}</p>
          </motion.div>
        </AnimatePresence>
        <div className="note-panel">
          <div className="note-photo">
            <AnimatePresence initial={false}>
              <motion.img key={note.id} src={note.image} alt={`${note.name}, close up`} style={{ objectPosition: note.focus }}
                initial={{ clipPath: 'inset(100% 0 0 0)', scale: 1.15 }} animate={{ clipPath: 'inset(0% 0 0 0)', scale: 1 }} exit={{ opacity: 0.99 }} transition={{ duration: 1, ease: EASE }} />
            </AnimatePresence>
          </div>
          <ul>
            {current.notes.map((n) => (
              <li key={n.id}><button type="button" aria-pressed={n.id === note.id} onClick={() => setPicked(n.id)} onPointerEnter={(e) => e.pointerType === 'mouse' && setPicked(n.id)} onFocus={() => setPicked(n.id)}>{n.name}</button></li>
            ))}
          </ul>
          <p className="note-text" aria-live="polite">{note.text}</p>
        </div>
        <ol className="hours" aria-hidden="true">{ACTS.map((a, i) => <li key={a.id} className={i <= act ? 'is-on' : ''} />)}</ol>
      </div>
    </section>
  )
}
