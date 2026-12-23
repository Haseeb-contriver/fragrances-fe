import { motion, useMotionValue, useSpring } from 'framer-motion'
import { Fragment, useEffect, useId, useRef, useState } from 'react'
import { money, type Product } from '../data/products'
import { useShop } from '../store/shop'
import { useUI } from '../store/ui'
import { reducedMotion } from '../three/quality'

/** Splits text for staggering while screen readers still get one clean string. */
export const Chars = ({ children, className = '' }: { children: string; className?: string }) => (
  <span className={`chars ${className}`}>
    <span className="sr-only">{children}</span>
    <span aria-hidden="true">
      {children.split(' ').map((word, w) => (
        <Fragment key={w}>
          {w > 0 && ' '}
          <span className="word">{[...word].map((c, i) => <span className="char" key={i}><span className="char-in">{c}</span></span>)}</span>
        </Fragment>
      ))}
    </span>
  </span>
)

/** Leans toward the pointer. Reserved for the three primary calls to action. */
export const Magnetic = ({ children }: { children: React.ReactNode }) => {
  const ref = useRef<HTMLDivElement>(null)
  const x = useSpring(useMotionValue(0), { stiffness: 220, damping: 22 })
  const y = useSpring(useMotionValue(0), { stiffness: 220, damping: 22 })
  const move = (e: React.PointerEvent) => {
    if (e.pointerType !== 'mouse' || reducedMotion()) return
    const r = ref.current!.getBoundingClientRect()
    x.set((e.clientX - r.left - r.width / 2) * 0.18)
    y.set((e.clientY - r.top - r.height / 2) * 0.28)
  }
  return (
    <motion.div ref={ref} className="magnetic" style={{ x, y }} onPointerMove={move} onPointerLeave={() => { x.set(0); y.set(0) }}>
      {children}
    </motion.div>
  )
}

export const AddToBag = ({ product, size, qty = 1, variant = 'solid', openBag = false }: { product: Product; size?: string; qty?: number; variant?: 'solid' | 'line'; openBag?: boolean }) => {
  const add = useShop((s) => s.add)
  const currency = useShop((s) => s.currency)
  const open = useUI((s) => s.open)
  const [added, setAdded] = useState(false)
  const timer = useRef(0)
  useEffect(() => () => clearTimeout(timer.current), [])
  const chosen = product.sizes.find((s) => s.label === size) ?? product.sizes[0]
  const click = () => {
    add(product.id, chosen.label, qty)
    setAdded(true)
    useUI.setState({ navAway: false })
    clearTimeout(timer.current)
    timer.current = window.setTimeout(() => setAdded(false), 1800)
    if (openBag) open('bag')
  }
  return (
    <button type="button" className={`btn btn-${variant} ${added ? 'is-added' : ''}`} onClick={click}>
      <span className="btn-roll">
        <span aria-hidden={added}>Add to bag<span className="btn-price">{money(chosen.price * qty, currency)}</span></span>
        <span aria-hidden={!added}>Added to bag</span>
      </span>
      <span className="sr-only">: {product.name}, {chosen.label}</span>
    </button>
  )
}

export const SizePicker = ({ product, value, onChange }: { product: Product; value: string; onChange: (v: string) => void }) => {
  const name = useId()
  if (product.sizes.length < 2) return <p className="size-only">{product.sizes[0].label}</p>
  return (
    <fieldset className="sizes">
      <legend className="sr-only">Size</legend>
      {product.sizes.map((s) => (
        <label key={s.label}>
          <input type="radio" name={name} checked={s.label === value} onChange={() => onChange(s.label)} />
          <span>{s.label}</span>
        </label>
      ))}
    </fieldset>
  )
}

export const Stepper = ({ value, onChange, min = 1, label }: { value: number; onChange: (n: number) => void; min?: number; label: string }) => (
  <div className="stepper" role="group" aria-label={`Quantity, ${label}`}>
    <button type="button" onClick={() => onChange(value - 1)} disabled={value <= min} aria-label="Decrease quantity">−</button>
    <output>{value}</output>
    <button type="button" onClick={() => onChange(value + 1)} disabled={value >= 10} aria-label="Increase quantity">+</button>
  </div>
)

/** Photographs ship at two widths. */
export const Photo = ({ name, alt, className, focus, sizes = '60vw', ...rest }: { name: string; alt: string; focus?: string; sizes?: string } & React.ComponentProps<'img'>) => (
  <img
    className={className} alt={alt} loading="lazy" decoding="async" sizes={sizes}
    src={`/photos/${name}.webp`} srcSet={`/photos/${name}-800.webp 800w, /photos/${name}.webp 1800w`}
    style={{ objectPosition: focus }} {...rest}
  />
)
