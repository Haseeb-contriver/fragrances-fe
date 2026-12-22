export type Mood = { id: string; name: string; text: string; product: string; at: [number, number]; photo: string; focus: string }

export const MOODS: Mood[] = [
  { id: 'gentleman', name: 'The Sophisticated Gentleman', text: 'Pressed cuffs, a low voice. Cedar smoke arrives a second after you do.', product: 'noir', at: [0.7, 0.46], photo: 'cuff', focus: '50% 30%' },
  { id: 'minimalist', name: 'The Modern Minimalist', text: 'You own fewer things, and better ones. Vetiver and split cedar, kept close to the skin.', product: 'vert', at: [0.3, 0.16], photo: 'tower', focus: '50% 40%' },
  { id: 'bold', name: 'The Bold Presence', text: 'You do not wait to be introduced. Leather and tobacco have already done it.', product: 'intense', at: [0.86, 0.94], photo: 'street', focus: '50% 20%' },
  { id: 'night', name: 'The Night Explorer', text: 'Your evening starts at eleven. Oud and amber are still on your collar at breakfast.', product: 'oud', at: [0.9, 0.68], photo: 'lattice', focus: '30% 50%' },
  { id: 'fresh', name: 'The Fresh Essential', text: 'Cold water, white shirt, out of the door. Bergamot, every day of the week.', product: 'absolute', at: [0.1, 0.34], photo: 'buttoning', focus: '50% 40%' },
]
