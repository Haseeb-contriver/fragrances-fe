export type Note = { id: string; name: string; image: string; text: string; focus?: string }
export type Act = { id: 'top' | 'heart' | 'base'; title: string; from: string; to: string; unit: string; text: string; notes: Note[] }

const still = (id: string) => `/notes/${id}.webp`

export const ACTS: Act[] = [
  {
    id: 'top', title: 'Top notes', from: '0', to: '30', unit: 'minutes',
    text: 'The lightest molecules leave first. They are what you smell in the shop, and they are gone before you reach the car.',
    notes: [
      { id: 'bergamot', name: 'Bergamot', image: still('bergamot'), text: 'Cold-pressed from the peel, never the juice. Bright, slightly bitter.' },
      { id: 'pepper', name: 'Black pepper', image: '/photos/pepper.webp', focus: '88% 60%', text: 'Dry heat without the burn. It lifts whatever follows.' },
      { id: 'cardamom', name: 'Cardamom', image: still('cardamom'), text: 'Green, cool and spiced at once. The pods are distilled whole.' },
    ],
  },
  {
    id: 'heart', title: 'Heart notes', from: '½', to: '4', unit: 'hours',
    text: 'As the top burns off, the heart opens. This is the character of the fragrance and what people standing near you will remember.',
    notes: [
      { id: 'saffron', name: 'Saffron', image: still('saffron'), text: 'Leathery and metallic. A few threads are enough.' },
      { id: 'lavender', name: 'Lavender', image: '/photos/lavender.webp', focus: '30% 80%', text: 'The backbone of men’s perfumery. Clean, herbal, a little severe.' },
      { id: 'rose', name: 'Rose', image: '/photos/rose.webp', text: 'Dark rather than sweet. Used here for depth, not prettiness.' },
      { id: 'geranium', name: 'Geranium', image: still('geranium'), text: 'Rose with a green, minty edge. It keeps the heart sharp.' },
    ],
  },
  {
    id: 'base', title: 'Base notes', from: '4', to: '14', unit: 'hours',
    text: 'The heaviest materials move slowest. They hold to skin and cloth through the night and into the next morning.',
    notes: [
      { id: 'oud', name: 'Oud', image: still('oudwood'), text: 'Resin formed inside wounded agarwood. Smoke, honey, old wood.' },
      { id: 'amber', name: 'Amber', image: still('amber'), text: 'A warm accord of labdanum and resins that glows under everything else.' },
      { id: 'cedarwood', name: 'Cedarwood', image: still('cedarwood'), text: 'Pencil shavings and dry timber. Straight lines.' },
      { id: 'leather', name: 'Leather', image: still('leather'), text: 'Birch tar and suede. Worn, not new.' },
      { id: 'vanilla', name: 'Vanilla', image: still('vanilla'), text: 'Cured for months until it turns woody and dark.' },
      { id: 'musk', name: 'Musk', image: still('musk'), text: 'The smell of clean skin. Entirely synthetic, and better for it.' },
    ],
  },
]
