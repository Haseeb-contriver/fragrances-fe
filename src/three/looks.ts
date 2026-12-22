import * as THREE from 'three'
import { actPosition, collectionPosition, finder, type StageId } from './stage'

/** An environment: what the backdrop shader paints and how hard the studio lights hit. */
export type Look = {
  top: THREE.Color; bottom: THREE.Color; glow: THREE.Color
  x: number; y: number; size: number
  beam: number; mist: number; light: number
}
type Spec = { top: string; bottom: string; glow: string; x?: number; y?: number; size?: number; beam?: number; mist?: number; light?: number }

const look = (s: Spec): Look => ({
  top: new THREE.Color(s.top), bottom: new THREE.Color(s.bottom), glow: new THREE.Color(s.glow),
  x: s.x ?? 0, y: s.y ?? 0, size: s.size ?? 0.5, beam: s.beam ?? 0, mist: s.mist ?? 0.5, light: s.light ?? 1,
})

export const lerpLook = (out: Look, a: Look, b: Look, t: number) => {
  out.top.lerpColors(a.top, b.top, t)
  out.bottom.lerpColors(a.bottom, b.bottom, t)
  out.glow.lerpColors(a.glow, b.glow, t)
  for (const k of ['x', 'y', 'size', 'beam', 'mist', 'light'] as const) out[k] = a[k] + (b[k] - a[k]) * t
  return out
}

export const DARK = look({ top: '#0a0504', bottom: '#050302', glow: '#0a0504', mist: 0, light: 0 })

const HERO = look({ top: '#3a1420', bottom: '#120a08', glow: '#742a33', y: 0.06, size: 0.5, beam: 0.75, mist: 0.75 })
const HERO_END = look({ top: '#211714', bottom: '#0d0706', glow: '#521B2B', y: 0, size: 0.6, beam: 0.3, mist: 0.6 })

export const FRAGRANCE_LOOKS = [
  look({ top: '#211714', bottom: '#0b0605', glow: '#4b3428', size: 0.48, beam: 0.25, mist: 0.8 }),
  look({ top: '#3d1520', bottom: '#1c0a0b', glow: '#8a4a26', size: 0.5, beam: 0.35, mist: 0.6 }),
  look({ top: '#521B2B', bottom: '#2a0c15', glow: '#8d2c44', size: 0.52, beam: 0.1, mist: 0.35 }),
  look({ top: '#E8D8C3', bottom: '#cdb898', glow: '#F5EFE6', size: 0.7, beam: 0, mist: 0.15, light: 1.1 }),
  look({ top: '#5f6349', bottom: '#2f3224', glow: '#8d9169', size: 0.55, beam: 0.2, mist: 0.35 }),
  look({ top: '#2b1a12', bottom: '#0f0806', glow: '#8a5a2c', size: 0.46, beam: 0.3, mist: 0.7 }),
]
const ACT_LOOKS = [
  look({ top: '#4b4a34', bottom: '#1f1a13', glow: '#777B59', size: 0.55, beam: 0.35, mist: 0.6 }),
  look({ top: '#521B2B', bottom: '#210c12', glow: '#8a3436', size: 0.5, beam: 1, mist: 0.35 }),
  look({ top: '#211714', bottom: '#0b0605', glow: '#7a4a22', size: 0.5, beam: 0.3, mist: 0.9 }),
]
const GROOM = look({ top: '#2a1a16', bottom: '#0e0807', glow: '#6b3a34', x: 0.12, y: 0.15, size: 0.5, beam: 0.6, mist: 0.2 })
const STATEMENT = look({ top: '#521B2B', bottom: '#1a090d', glow: '#8a2f42', x: 0.1, y: 0.05, size: 0.62, beam: 0.45, mist: 0.6 })
const STATEMENT_END = look({ top: '#2c1417', bottom: '#0d0706', glow: '#5e2030', x: -0.1, size: 0.6, beam: 0.25, mist: 0.75 })
const MOOD_LOOKS: Record<string, Look> = {
  gentleman: look({ top: '#2c1417', bottom: '#0d0706', glow: '#5e2030', size: 0.6, beam: 0.35, mist: 0.7 }),
  minimalist: look({ top: '#3c3f2c', bottom: '#14140d', glow: '#6b6f4f', size: 0.6, beam: 0.25, mist: 0.5 }),
  bold: look({ top: '#331b10', bottom: '#100805', glow: '#84521f', size: 0.55, beam: 0.35, mist: 0.75 }),
  night: look({ top: '#521B2B', bottom: '#1a080f', glow: '#8a2f42', size: 0.55, beam: 0.3, mist: 0.6 }),
  fresh: look({ top: '#4a372a', bottom: '#1a110c', glow: '#7a6047', size: 0.58, beam: 0.35, mist: 0.4 }),
}
const BOX = look({ top: '#521B2B', bottom: '#240c13', glow: '#8a4242', x: 0.35, size: 0.6, beam: 0.15, mist: 0.2, light: 0.85 })
const FINALE_A = look({ top: '#1a100d', bottom: '#0b0605', glow: '#211714', beam: 0, mist: 0.5, light: 0.25 })
const FINALE_B = look({ top: '#6d5340', bottom: '#1c110d', glow: '#E8D8C3', y: 0.05, size: 0.55, beam: 1, mist: 0.5, light: 1.1 })

const out = look({ top: '#000', bottom: '#000', glow: '#000' })
const along = (list: Look[], f: number) => {
  const i = Math.min(Math.floor(f), list.length - 2)
  return lerpLook(out, list[i], list[i + 1], f - i)
}

export const lookFor = (id: StageId, p: number): Look => {
  switch (id) {
    case 'hero': return lerpLook(out, HERO, HERO_END, p)
    case 'collection': return along(FRAGRANCE_LOOKS, collectionPosition(p))
    case 'notes': return along(ACT_LOOKS, actPosition(p))
    case 'grooming': return GROOM
    case 'statement': return lerpLook(out, STATEMENT, STATEMENT_END, p)
    case 'finder': return MOOD_LOOKS[finder.mood]
    case 'discovery': return BOX
    case 'finale': return lerpLook(out, FINALE_A, FINALE_B, THREE.MathUtils.smoothstep(p, 0.05, 0.7))
  }
}
