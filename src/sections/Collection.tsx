import { AnimatePresence, motion } from 'framer-motion'
import { useState } from 'react'
import { FRAGRANCES } from '../data/products'
import { EASE, ScrollTrigger, scrollToY, useGSAP } from '../lib/motion'
import { useUI } from '../store/ui'
import { webglAvailable } from '../three/quality'
import { collectionPosition, COLLECTION_COUNT, stages, useStage } from '../three/stage'
import { AddToBag, SizePicker } from '../ui/bits'

const rise = {
  hidden: { opacity: 0, y: 26 },
  shown: (i: number) => ({ opacity: 1, y: 0, transition: { duration: 0.8, delay: 0.08 + i * 0.06, ease: EASE } }),
  gone: { opacity: 0, y: -14, transition: { duration: 0.22 } },
}

export const Collection = () => {
  const stage = useStage<HTMLElement>('collection')
  const showProduct = useUI((s) => s.showProduct)
  const [index, setIndex] = useState(0)
  const [size, setSize] = useState('50 ml')
  const p = FRAGRANCES[index]
  const pale = webglAvailable && p.id === 'absolute'

  useGSAP(() => {
    ScrollTrigger.create({
      trigger: stage.current, start: 'top top', end: 'bottom bottom',
      onUpdate: (s) => setIndex(Math.round(collectionPosition(s.progress))),
    })
  }, [])

  const goTo = (i: number) => {
    const s = stages.collection
    scrollToY(s.top + ((s.height - s.frame) * i) / (COLLECTION_COUNT - 1))
  }

  return (
    <section id="fragrances" ref={stage} className="stage collection" data-ink={pale ? 'dark' : 'light'} aria-label="Fragrances">
      <div className={`frame ink-${pale ? 'dark' : 'light'}`}>
        <h2 className="sr-only">Discover your signature: the six VELMORA fragrances</h2>
        {!webglAvailable && <img className="fallback" src={p.image} alt={p.name} />}
        <AnimatePresence mode="wait" initial={false}>
          <motion.article key={p.id} className="fragrance" initial="hidden" animate="shown" exit="gone">
            <div className="fragrance-lead">
              <motion.h3 variants={rise} custom={1}>{p.name}</motion.h3>
              <motion.p variants={rise} custom={2} className="fragrance-line">{p.line}</motion.p>
              <motion.button variants={rise} custom={3} type="button" className="text-link" onClick={() => showProduct(p.id)}>Explore {p.name.replace('Velmora ', '')}</motion.button>
            </div>
            <div className="fragrance-buy">
              <motion.dl variants={rise} custom={2}>
                <div><dt>Concentration</dt><dd>{p.type}</dd></div>
                <div><dt>Family</dt><dd>{p.family}</dd></div>
                <div className="wide-only"><dt>Top</dt><dd>{p.notes.top.join(', ')}</dd></div>
                <div className="wide-only"><dt>Heart</dt><dd>{p.notes.heart.join(', ')}</dd></div>
                <div className="wide-only"><dt>Base</dt><dd>{p.notes.base.join(', ')}</dd></div>
              </motion.dl>
              <motion.div variants={rise} custom={4} className="fragrance-actions">
                <SizePicker product={p} value={size} onChange={setSize} />
                <AddToBag product={p} size={size} />
              </motion.div>
            </div>
          </motion.article>
        </AnimatePresence>
        <ol className="reel" aria-label="Go to fragrance">
          {FRAGRANCES.map((f, i) => (
            <li key={f.id}><button type="button" aria-current={i === index} onClick={() => goTo(i)}>{f.name.replace('Velmora ', '')}</button></li>
          ))}
        </ol>
      </div>
    </section>
  )
}
