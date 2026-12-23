import { AnimatePresence, motion } from 'framer-motion'
import { lazy, Suspense, useEffect, useMemo, useState } from 'react'
import { EASE } from '../lib/motion'
import { type Currency, DISCOVERY, FREE_SHIPPING, FRAGRANCES, money, productById, PRODUCTS, SHIPPING, type Product } from '../data/products'
import { priceOf, totalsOf, useShop } from '../store/shop'
import { type InfoTopic, useUI } from '../store/ui'
import { webglAvailable } from '../three/quality'
import { AddToBag, SizePicker, Stepper } from './bits'
import { Sheet } from './Sheet'

const Viewer = lazy(() => import('../three/Viewer'))

const Bag = () => {
  const { open, showProduct } = useUI()
  const { lines, setQty, currency } = useShop()
  const { subtotal } = totalsOf(lines)
  const left = Math.max(0, FREE_SHIPPING - subtotal)
  const whatsappText = [
    'Order request via VELMORA Dubai Concierge:',
    ...lines.map((l) => {
      const p = productById(l.id)
      return p ? `- ${l.qty} × ${p.name} (${l.size}) — ${money(priceOf(l) * l.qty, currency)}` : ''
    }).filter(Boolean),
    `Subtotal: ${money(subtotal, currency)}`,
  ].join('\n')
  return (
    <Sheet label="Shopping bag" onClose={() => open(null)}>
      <h2 className="sheet-title">Your bag</h2>
      {lines.length === 0 ? (
        <div className="empty">
          <p>Your bag is empty. The discovery set is a good place to start: all six fragrances for {money(DISCOVERY.sizes[0].price, currency)}.</p>
          <button type="button" className="btn btn-line" onClick={() => showProduct('discovery-set')}>See the discovery set</button>
        </div>
      ) : (
        <>
          <div className="ship-meter">
            <p>{left > 0 ? `${money(left, currency)} away from free shipping` : 'Shipping is free on this order'}</p>
            <i><motion.b animate={{ scaleX: Math.min(1, subtotal / FREE_SHIPPING) }} initial={false} transition={{ duration: 0.8, ease: EASE }} /></i>
          </div>
          <ul className="bag-lines">
            <AnimatePresence initial={false}>
              {lines.map((l) => {
                const p = productById(l.id)
                if (!p) return null
                return (
                  <motion.li key={l.id + l.size} layout exit={{ opacity: 0, x: 60 }} transition={{ duration: 0.4, ease: EASE }}>
                    <button type="button" className="bag-thumb" onClick={() => showProduct(p.id)} aria-label={`View ${p.name}`}><img src={p.image} alt="" /></button>
                    <div>
                      <h3>{p.name}</h3>
                      <p>{p.type}, {l.size}</p>
                      <Stepper value={l.qty} onChange={(n) => setQty(l.id, l.size, n)} label={p.name} />
                    </div>
                    <div className="bag-right">
                      <p>{money(priceOf(l) * l.qty, currency)}</p>
                      <button type="button" className="text-link" onClick={() => setQty(l.id, l.size, 0)}>Remove<span className="sr-only"> {p.name}</span></button>
                    </div>
                  </motion.li>
                )
              })}
            </AnimatePresence>
          </ul>
          <div className="bag-foot">
            <p className="row"><span>Subtotal</span><strong>{money(subtotal, currency)}</strong></p>
            <button type="button" className="btn btn-solid wide" onClick={() => open('checkout')}>Check out</button>
            <a className="btn btn-line wide" href={`https://wa.me/?text=${encodeURIComponent(whatsappText)}`} target="_blank" rel="noreferrer">Order via WhatsApp Concierge</a>
          </div>
        </>
      )}
    </Sheet>
  )
}

const Field = ({ label, name, required = true, ...rest }: { label: string; name: string } & React.ComponentProps<'input'>) => (
  <label className="field"><span>{label}</span><input name={name} required={required} {...rest} /></label>
)

const Checkout = () => {
  const open = useUI((s) => s.open)
  const { lines, clear, account, currency } = useShop()
  const { subtotal, shipping, total } = totalsOf(lines)
  const [order, setOrder] = useState<{ number: string; email: string; total: number } | null>(null)
  const submit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const data = new FormData(e.currentTarget)
    setOrder({ number: `VM-${Date.now().toString(36).toUpperCase().slice(-6)}`, email: String(data.get('email')), total })
    clear()
  }
  if (order)
    return (
      <Sheet label="Order placed" onClose={() => open(null)}>
        <div className="order-done" role="status">
          <h2 className="sheet-title">Thank you.</h2>
          <p>Order {order.number} for {money(order.total, currency)} is placed for {order.email}.</p>
          <p className="fine">This is a demonstration store. No payment was taken and nothing will ship.</p>
          <button type="button" className="btn btn-solid" onClick={() => open(null)}>Continue shopping</button>
        </div>
      </Sheet>
    )
  return (
    <Sheet label="Checkout" onClose={() => open(null)}>
      <h2 className="sheet-title">Checkout</h2>
      {lines.length === 0 ? <p>Your bag is empty, so there is nothing to check out yet.</p> : (
        <form onSubmit={submit} className="form">
          <Field label="Email" name="email" type="email" autoComplete="email" defaultValue={account?.email} />
          <Field label="Full name" name="name" autoComplete="name" defaultValue={account?.name} />
          <Field label="Address" name="address" autoComplete="street-address" />
          <div className="two">
            <Field label="City" name="city" autoComplete="address-level2" placeholder="Dubai" />
            <Field label="Postcode (optional)" name="postcode" autoComplete="postal-code" placeholder="00000" required={false} />
          </div>
          <Field label="Country" name="country" autoComplete="country-name" placeholder="United Arab Emirates" />
          <dl className="summary">
            {lines.map((l) => <div key={l.id + l.size}><dt>{l.qty} × {productById(l.id)?.name}, {l.size}</dt><dd>{money(priceOf(l) * l.qty, currency)}</dd></div>)}
            <div><dt>Shipping</dt><dd>{shipping ? money(shipping, currency) : 'Free'}</dd></div>
            <div className="sum"><dt>Total</dt><dd>{money(subtotal + shipping, currency)}</dd></div>
          </dl>
          <button className="btn btn-solid wide">Place order</button>
          <p className="fine">Demonstration store. No card details are asked for and no payment is taken.</p>
        </form>
      )}
    </Sheet>
  )
}

const Account = () => {
  const open = useUI((s) => s.open)
  const { account, setAccount } = useShop()
  return (
    <Sheet label="Account" onClose={() => open(null)}>
      {account ? (
        <>
          <h2 className="sheet-title">Hello, {account.name}</h2>
          <p>Your details are saved on this device and will be filled in at checkout.</p>
          <p className="fine">{account.email}</p>
          <button type="button" className="btn btn-line" onClick={() => setAccount(null)}>Forget my details</button>
        </>
      ) : (
        <>
          <h2 className="sheet-title">Account</h2>
          <p>Save your details for a faster checkout. They stay in this browser and are not sent anywhere.</p>
          <form className="form" onSubmit={(e) => { e.preventDefault(); const d = new FormData(e.currentTarget); setAccount({ name: String(d.get('name')).trim(), email: String(d.get('email')).trim() }) }}>
            <Field label="Name" name="name" autoComplete="name" />
            <Field label="Email" name="email" type="email" autoComplete="email" />
            <button className="btn btn-solid wide">Save details</button>
          </form>
        </>
      )}
    </Sheet>
  )
}

const haystack = (p: Product) =>
  [p.name, p.type, p.family, p.line, ...(p.notes ? Object.values(p.notes).flat() : [])].join(' ').toLowerCase()

const Search = () => {
  const { open, showProduct } = useUI()
  const currency = useShop((s) => s.currency)
  const [q, setQ] = useState('')
  const results = useMemo(() => {
    const words = q.toLowerCase().split(/\s+/).filter(Boolean)
    return words.length ? PRODUCTS.filter((p) => words.every((w) => haystack(p).includes(w))) : FRAGRANCES
  }, [q])
  return (
    <Sheet label="Search" side="top" onClose={() => open(null)}>
      <label className="search-field">
        <span className="sr-only">Search by name or note</span>
        <input data-autofocus type="search" placeholder="Search a name or a note" value={q} onChange={(e) => setQ(e.target.value)} />
      </label>
      <div className="search-hints">
        {['Oud', 'Bergamot', 'Leather', 'Vanilla', 'Spray'].map((w) => <button type="button" key={w} className="text-link" onClick={() => setQ(w)}>{w}</button>)}
      </div>
      <p className="sr-only" role="status">{results.length} results</p>
      {results.length === 0 ? <p className="search-none">Nothing matches “{q}”. Try a single note, such as rose or cedarwood.</p> : (
        <ul className="search-results">
          {results.map((p) => (
            <li key={p.id}><button type="button" onClick={() => showProduct(p.id)}><img src={p.image} alt="" /><span>{p.name}</span><small>{money(p.sizes[0].price, currency)}</small></button></li>
          ))}
        </ul>
      )}
    </Sheet>
  )
}

const TONE: Record<string, string> = { noir: '#211714', oud: '#3d1520', elixir: '#521B2B', absolute: '#d9c5a8', vert: '#565a42', intense: '#2b1a12', 'hair-mist': '#565a42', deodorant: '#3a2620', aftershave: '#3a2620' }

const Detail = ({ product }: { product: Product }) => {
  const showProduct = useUI((s) => s.showProduct)
  const currency = useShop((s) => s.currency)
  const [size, setSize] = useState(product.sizes.at(-1)!.label)
  const [qty, setQty] = useState(1)
  const related = product.kind === 'fragrance' ? ['body-lotion', 'body-spray', 'discovery-set'] : ['noir', 'oud', 'absolute']
  return (
    <Sheet label={product.name} side="full" onClose={() => showProduct(null)}>
      <div className={`detail ${product.id === 'absolute' ? 'detail-pale' : ''}`} style={{ '--tone': TONE[product.id] ?? '#431420' } as React.CSSProperties}>
        <div className="detail-view">
          <img className={`detail-poster is-${product.kind}`} src={product.image} alt={`${product.name} packaging`} />
          {webglAvailable && <Suspense><Viewer id={product.id} /></Suspense>}
        </div>
        <div className="detail-copy">
          <h2>{product.name}</h2>
          <p className="detail-type">{product.type}{product.family && <em>{product.family}</em>}</p>
          <p className="detail-story">{product.story}</p>
          {product.notes && (
            <dl className="pyramid">
              {(['top', 'heart', 'base'] as const).map((k) => <div key={k}><dt>{k[0].toUpperCase() + k.slice(1)}</dt><dd>{product.notes![k].join(', ')}</dd></div>)}
              <div><dt>On skin</dt><dd>{product.wear}</dd></div>
            </dl>
          )}
          {product.use && <p className="detail-use">{product.use}</p>}
          <div className="buy">
            <SizePicker product={product} value={size} onChange={setSize} />
            <Stepper value={qty} onChange={setQty} label={product.name} />
            <AddToBag product={product} size={size} qty={qty} />
          </div>
          <p className="fine">Free shipping over {money(FREE_SHIPPING, currency)}. Returns within 30 days.</p>
          <div className="related">
            <h3>Wear it with</h3>
            <ul>{related.map((id) => { const p = productById(id)!; return <li key={id}><button type="button" onClick={() => showProduct(id)}><img src={p.image} alt="" /><span>{p.name}</span></button></li> })}</ul>
          </div>
        </div>
      </div>
    </Sheet>
  )
}

const getInfo = (currency: Currency): Record<InfoTopic, { title: string; body: [string, string][] }> => ({
  shipping: { title: 'Shipping and returns', body: [
    ['Shipping', `Complimentary same-day delivery in Dubai and free GCC shipping on orders over ${money(FREE_SHIPPING, currency)}. Below that, standard shipping is ${money(SHIPPING, currency)}. Orders leave our Dubai atelier within 24 hours.`],
    ['Returns', 'Send back any unopened product within 30 days for a full refund. If you ordered a bottle and only opened the sample card inside, the bottle is still returnable.'],
    ['Discovery set credit', `The ${money(DISCOVERY.sizes[0].price, currency)} you spend on the discovery set comes off your first 50 or 100 ml bottle. Enter your order number at checkout.`],
  ] },
  care: { title: 'Wearing and storing fragrance', body: [
    ['Where to spray', 'Two sprays on the chest, one on the back of the neck. Do not rub your wrists together; it burns off the top notes.'],
    ['How to store it', 'Keep the bottle in its box, away from windows and bathrooms. Kept cool and dark it will last three to five years.'],
    ['On clothing', 'Oud and Intense can mark pale fabric. Spray skin first and dress after a minute.'],
  ] },
  contact: { title: 'Contact', body: [
    ['Client services', 'Daily, 10:00 to 22:00 GST (Dubai). Private fragrance consultations and bespoke gifting inquiries answered within the hour.'],
    ['Email', 'concierge@velmora.ae'],
  ] },
  privacy: { title: 'Privacy', body: [
    ['What is stored', 'Your bag and saved details are kept in this browser only. Clear your browsing data and they are gone.'],
    ['What is shared', 'Nothing. This demonstration store has no server, analytics or advertising trackers.'],
  ] },
})

export const Overlays = () => {
  const { panel, product, info, showInfo } = useUI()
  const currency = useShop((s) => s.currency)
  const infoContent = info ? getInfo(currency)[info] : null
  const p = product ? productById(product) : undefined
  const known = !product || !!p
  // A stale or mistyped product link should land on the page, not a locked blank screen.
  useEffect(() => { if (!known) useUI.getState().showProduct(null) }, [known])
  return (
    <AnimatePresence>
      {panel === 'bag' && <Bag key="bag" />}
      {panel === 'search' && <Search key="search" />}
      {panel === 'account' && <Account key="account" />}
      {panel === 'checkout' && <Checkout key="checkout" />}
      {p && <Detail key={p.id} product={p} />}
      {info && infoContent && (
        <Sheet key={info} label={infoContent.title} onClose={() => showInfo(null)}>
          <h2 className="sheet-title">{infoContent.title}</h2>
          <dl className="info">{infoContent.body.map(([t, d]) => <div key={t}><dt>{t}</dt><dd>{d}</dd></div>)}</dl>
        </Sheet>
      )}
    </AnimatePresence>
  )
}
