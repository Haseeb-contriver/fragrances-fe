export type Size = { label: string; price: number }

export type Product = {
  id: string
  name: string
  kind: 'fragrance' | 'grooming' | 'set'
  type: string
  family?: string
  line: string
  story: string
  notes?: { top: string[]; heart: string[]; base: string[] }
  sizes: Size[]
  /** Hours on skin, stated as a range because skin varies. */
  wear?: string
  use?: string
  image: string
}

/** Where a fragrance sits on the scent map: x runs fresh to dark, y runs quiet to commanding. */
export type Fragrance = Product & { kind: 'fragrance'; family: string; notes: NonNullable<Product['notes']>; wear: string; map: [number, number] }

const img = (id: string) => `/products/${id}.webp`

export const FRAGRANCES: Fragrance[] = [
  {
    id: 'noir', kind: 'fragrance', name: 'Velmora Noir', type: 'Eau de Parfum', family: 'Woody, smoky',
    line: 'Cedar smoke caught in a wool coat.',
    story: 'Black pepper opens dry and quick. Lavender keeps it tailored. What stays is cedarwood over leather, the smell of a room after the fire has burned down.',
    notes: { top: ['Black pepper', 'Cardamom'], heart: ['Lavender', 'Geranium'], base: ['Cedarwood', 'Leather', 'Musk'] },
    sizes: [{ label: '50 ml', price: 145 }, { label: '100 ml', price: 210 }], wear: '7 to 9 hours', image: img('noir'), map: [0.7, 0.46],
  },
  {
    id: 'oud', kind: 'fragrance', name: 'Velmora Oud', type: 'Extrait de Parfum', family: 'Oud, warm amber',
    line: 'Resin, saffron and a long, slow amber.',
    story: 'Saffron arrives first, metallic and warm. Rose softens it for an hour. Then oud and amber take over and do not leave until morning.',
    notes: { top: ['Cardamom'], heart: ['Saffron', 'Rose'], base: ['Oud', 'Amber'] },
    sizes: [{ label: '50 ml', price: 220 }, { label: '100 ml', price: 320 }], wear: '10 to 14 hours', image: img('oud'), map: [0.9, 0.68],
  },
  {
    id: 'elixir', kind: 'fragrance', name: 'Velmora Elixir', type: 'Elixir de Parfum', family: 'Spicy, sensual',
    line: 'Cardamom heat over dark rose.',
    story: 'Built to be noticed at close range. Cardamom and black pepper burn off to a rose with no sweetness in it, held down by amber and vanilla.',
    notes: { top: ['Cardamom', 'Black pepper'], heart: ['Rose', 'Saffron'], base: ['Amber', 'Vanilla'] },
    sizes: [{ label: '50 ml', price: 185 }, { label: '100 ml', price: 265 }], wear: '9 to 12 hours', image: img('elixir'), map: [0.56, 0.84],
  },
  {
    id: 'absolute', kind: 'fragrance', name: 'Velmora Absolute', type: 'Eau de Toilette', family: 'Citrus, aromatic',
    line: 'Cold bergamot on a clean collar.',
    story: 'Bergamot peel, pressed the same week it is picked. Lavender and geranium give it structure, and a pale musk keeps it close to the skin all day.',
    notes: { top: ['Bergamot'], heart: ['Lavender', 'Geranium'], base: ['Musk'] },
    sizes: [{ label: '50 ml', price: 120 }, { label: '100 ml', price: 170 }], wear: '4 to 6 hours', image: img('absolute'), map: [0.1, 0.34],
  },
  {
    id: 'vert', kind: 'fragrance', name: 'Velmora Vert', type: 'Eau de Parfum', family: 'Green, woody',
    line: 'Crushed stems, vetiver, split cedar.',
    story: 'Green the way a garden is after rain, not the way a soap is. Bergamot and geranium leaf give way to vetiver root and dry cedarwood.',
    notes: { top: ['Bergamot', 'Green leaves'], heart: ['Geranium', 'Vetiver'], base: ['Cedarwood', 'Musk'] },
    sizes: [{ label: '50 ml', price: 140 }, { label: '100 ml', price: 200 }], wear: '6 to 8 hours', image: img('vert'), map: [0.3, 0.16],
  },
  {
    id: 'intense', kind: 'fragrance', name: 'Velmora Intense', type: 'Extrait de Parfum', family: 'Leather, tobacco',
    line: 'Saddle leather, tobacco leaf, vanilla.',
    story: 'The heaviest thing we make. Leather and cured tobacco from the first minute, with vanilla used the way a chef uses salt.',
    notes: { top: ['Black pepper'], heart: ['Tobacco', 'Saffron'], base: ['Leather', 'Vanilla', 'Oud'] },
    sizes: [{ label: '50 ml', price: 210 }, { label: '100 ml', price: 300 }], wear: '10 to 14 hours', image: img('intense'), map: [0.86, 0.94],
  },
]

export const GROOMING: Product[] = [
  { id: 'body-spray', kind: 'grooming', name: 'Premium Body Spray', type: 'Noir accord', line: 'A fine, dry mist that settles in seconds.', story: 'The Noir accord at a lighter strength, in a brushed can that throws an even cone. Dries clear and leaves no residue on dark cloth.', use: 'Hold 15 cm from skin. Two passes across the chest and shoulders.', sizes: [{ label: '150 ml', price: 42 }], image: img('body-spray') },
  { id: 'deodorant', kind: 'grooming', name: 'Deodorant Spray', type: 'Aluminium-free', line: 'Scented lightly enough to wear under anything.', story: 'Aluminium-free protection with a trace of cedarwood. Made to sit beneath a fragrance without arguing with it.', use: 'Apply to clean, dry underarms. Let it dry before dressing.', sizes: [{ label: '100 ml', price: 34 }], image: img('deodorant') },
  { id: 'hair-mist', kind: 'grooming', name: 'Hair & Body Mist', type: 'Vert accord', line: 'Vetiver and green leaves, carried in the hair.', story: 'Hair holds scent longer than skin. This alcohol-light mist carries the Vert accord without drying it out.', use: 'Mist through damp or dry hair, or over the body after a shower.', sizes: [{ label: '100 ml', price: 58 }], image: img('hair-mist') },
  { id: 'aftershave', kind: 'grooming', name: 'Aftershave Balm', type: 'Alcohol-free', line: 'Cools the skin, then disappears.', story: 'An alcohol-free balm with shea and allantoin. Takes the heat out of a close shave and leaves a matte finish.', use: 'One pump, pressed into the face and neck after shaving.', sizes: [{ label: '100 ml', price: 64 }], image: img('aftershave') },
  { id: 'shower-gel', kind: 'grooming', name: 'Shower Gel', type: 'Oud accord', line: 'Dense lather, warm amber steam.', story: 'A low-foam gel that turns silky under hot water and fills the room with amber. Rinses clean, with no film.', use: 'Work into wet skin. Rinse.', sizes: [{ label: '250 ml', price: 46 }], image: img('shower-gel') },
  { id: 'body-lotion', kind: 'grooming', name: 'Perfumed Body Lotion', type: 'Noir accord', line: 'The base layer. Makes any fragrance last longer.', story: 'Moisturised skin holds perfume for hours more. This absorbs in under a minute and gives your fragrance something to grip.', use: 'Apply after showering, before fragrance.', sizes: [{ label: '250 ml', price: 58 }], image: img('body-lotion') },
]

export const DISCOVERY: Product = {
  id: 'discovery-set', kind: 'set', name: 'Fragrance Discovery Set', type: 'Six 10 ml miniatures',
  line: 'All six fragrances, enough of each to live with for two weeks.',
  story: 'Six 10 ml miniatures in a hinged case lined with velvet. The full price comes back to you as credit toward your first 50 or 100 ml bottle.',
  use: 'Wear one fragrance for two days before you judge it. The base notes need the time.',
  sizes: [{ label: '6 x 10 ml', price: 85 }], image: img('discovery-set'),
}

export const PRODUCTS: Product[] = [...FRAGRANCES, ...GROOMING, DISCOVERY]
export const productById = (id: string) => PRODUCTS.find((p) => p.id === id)

export type Currency = 'AED' | 'USD'
export const AED_RATE = 3.67
export const convertPrice = (usd: number, currency: Currency) =>
  currency === 'AED' ? Math.round((usd * AED_RATE) / 5) * 5 : usd
export const money = (n: number, currency: Currency = 'AED') => {
  const value = convertPrice(n, currency)
  return currency === 'AED'
    ? `AED ${value.toLocaleString('en-US')}`
    : `$${value.toLocaleString('en-US')}`
}
export const FREE_SHIPPING = 150
export const SHIPPING = 12
