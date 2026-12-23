import { AnimatePresence, motion } from 'framer-motion'
import { scrollToId, EASE } from '../lib/motion'
import { countOf, useShop } from '../store/shop'
import { useUI } from '../store/ui'
import { Chars } from './bits'

export const LINKS = [
  ['Fragrances', 'fragrances'],
  ['Body & Grooming', 'grooming'],
  ['Our Story', 'story'],
  ['Discovery', 'discovery'],
] as const

const Icon = ({ d }: { d: string }) => (
  <svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" strokeWidth="1.3" aria-hidden="true"><path d={d} /></svg>
)

export const Nav = () => {
  const { ink, panel, ready, open, navAway } = useUI()
  const count = useShop((s) => countOf(s.lines))
  const currency = useShop((s) => s.currency)
  const toggleCurrency = useShop((s) => s.toggleCurrency)
  const go = (id: string) => (e: React.MouseEvent) => {
    e.preventDefault()
    open(null)
    // Wait for the overlay to release scrolling.
    requestAnimationFrame(() => scrollToId(id))
  }
  return (
    <header className={`nav ink-${panel === 'menu' ? 'light' : ink} ${ready ? 'is-ready' : ''} ${navAway && !panel ? 'is-away' : ''}`}>
      <a href="#hero" className="wordmark" onClick={go('hero')} aria-label="VELMORA, back to top"><Chars>VELMORA</Chars></a>
      <nav aria-label="Main" className="nav-links">
        {LINKS.map(([label, id]) => <a key={id} href={`#${id}`} onClick={go(id)}><span data-text={label}>{label}</span></a>)}
      </nav>
      <div className="nav-tools">
        <button
          type="button"
          className="currency-toggle"
          onClick={toggleCurrency}
          aria-label={`Switch currency, currently ${currency}`}
        >
          {currency}
        </button>
        <button type="button" onClick={() => open('search')} aria-label="Search"><Icon d="M10.5 4a6.5 6.5 0 1 1 0 13 6.5 6.5 0 0 1 0-13ZM15.3 15.3 21 21" /></button>
        <button type="button" className="only-wide" onClick={() => open('account')} aria-label="Account"><Icon d="M12 4a4 4 0 1 1 0 8 4 4 0 0 1 0-8ZM4.5 21c.6-4 3.6-6 7.5-6s6.9 2 7.5 6" /></button>
        <button type="button" onClick={() => open('bag')} aria-label={`Shopping bag, ${count} ${count === 1 ? 'item' : 'items'}`} className="bag-button">
          <Icon d="M5 8.5h14l1 12.5H4L5 8.5ZM8.5 8.5V7a3.5 3.5 0 0 1 7 0v1.5" />
          <AnimatePresence mode="popLayout">
            {count > 0 && <motion.span key={count} className="bag-count" initial={{ y: 8, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -8, opacity: 0 }} transition={{ duration: 0.3, ease: EASE }}>{count}</motion.span>}
          </AnimatePresence>
        </button>
        <button type="button" className={`burger ${panel === 'menu' ? 'is-open' : ''}`} onClick={() => open(panel === 'menu' ? null : 'menu')} aria-expanded={panel === 'menu'} aria-label={panel === 'menu' ? 'Close menu' : 'Open menu'}><i /><i /></button>
      </div>
      <AnimatePresence>
        {panel === 'menu' && (
          <motion.div className="menu" initial={{ clipPath: 'inset(0 0 100% 0)' }} animate={{ clipPath: 'inset(0 0 0% 0)' }} exit={{ clipPath: 'inset(0 0 100% 0)' }} transition={{ duration: 0.7, ease: [0.7, 0, 0.2, 1] }}>
            <ul>
              {LINKS.map(([label, id], i) => (
                <li key={id}><motion.a href={`#${id}`} onClick={go(id)} initial={{ y: '105%' }} animate={{ y: 0 }} transition={{ delay: 0.2 + i * 0.06, duration: 0.8, ease: EASE }}>{label}</motion.a></li>
              ))}
            </ul>
            <div className="menu-foot">
              <button type="button" className="text-link" onClick={() => open('account')}>Account</button>
              <button type="button" className="text-link" onClick={toggleCurrency}>Currency: {currency}</button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  )
}
