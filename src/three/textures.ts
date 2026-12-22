import * as THREE from 'three'

export type LabelLine = {
  text: string
  size: number
  y: number
  spacing?: number
  font?: 'serif' | 'sans' | 'italic'
}
export type LabelSpec = { aspect: number; lines: LabelLine[]; frame?: boolean; monogram?: boolean; key: string }

const FONTS = {
  serif: (px: number) => `500 ${px}px "Bodoni Moda"`,
  italic: (px: number) => `italic 500 ${px}px "Bodoni Moda"`,
  sans: (px: number) => `600 ${px}px "Manrope Variable"`,
}

/** Labels are drawn to canvas, so the faces have to be ready before the first bottle is built. */
export const loadLabelFonts = () =>
  Promise.all([FONTS.serif(40), FONTS.italic(40), FONTS.sans(40)].map((f) => document.fonts.load(f, 'VELMORA')))

const cache = new Map<string, THREE.CanvasTexture>()

/** White-on-black mask, used as the alpha of a metallic foil so print catches the light like real stamping. */
export const labelTexture = (spec: LabelSpec): THREE.CanvasTexture => {
  const hit = cache.get(spec.key)
  if (hit) return hit
  const W = 1024
  const H = Math.round(W / spec.aspect)
  const canvas = document.createElement('canvas')
  canvas.width = W
  canvas.height = H
  const g = canvas.getContext('2d')!
  g.fillStyle = '#000'
  g.fillRect(0, 0, W, H)
  g.fillStyle = g.strokeStyle = '#fff'
  g.textAlign = 'center'
  g.textBaseline = 'middle'
  if (spec.frame) {
    g.lineWidth = 5
    g.strokeRect(10, 10, W - 20, H - 20)
  }
  if (spec.monogram) drawMonogram(g, W / 2, H * 0.2, W * 0.13)
  for (const line of spec.lines) {
    g.font = FONTS[line.font ?? 'serif'](line.size)
    g.letterSpacing = `${line.spacing ?? 0}px`
    g.fillText(line.text, W / 2 + (line.spacing ?? 0) / 2, H * line.y)
  }
  const texture = new THREE.CanvasTexture(canvas)
  texture.anisotropy = 8
  texture.generateMipmaps = true
  texture.minFilter = THREE.LinearMipmapLinearFilter
  cache.set(spec.key, texture)
  return texture
}

/** The house mark: one V set inside another. */
export const drawMonogram = (g: CanvasRenderingContext2D, x: number, y: number, s: number) => {
  g.save()
  g.translate(x, y)
  g.lineWidth = s * 0.07
  g.lineJoin = 'miter'
  g.beginPath()
  g.moveTo(-s * 0.72, -s * 0.62)
  g.lineTo(0, s * 0.72)
  g.lineTo(s * 0.72, -s * 0.62)
  g.moveTo(-s * 0.3, -s * 0.62)
  g.lineTo(0, -s * 0.06)
  g.lineTo(s * 0.3, -s * 0.62)
  g.stroke()
  g.restore()
}

/** Tileable value-noise used for bump on lacquer, resin, peel and velvet. */
export const noiseTexture = (key: string, size: number, draw: (x: number, y: number) => number) => {
  const hit = cache.get(key)
  if (hit) return hit
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = size
  const g = canvas.getContext('2d')!
  const img = g.createImageData(size, size)
  for (let y = 0; y < size; y++)
    for (let x = 0; x < size; x++) {
      const v = Math.max(0, Math.min(255, draw(x / size, y / size) * 255))
      const i = (y * size + x) * 4
      img.data[i] = img.data[i + 1] = img.data[i + 2] = v
      img.data[i + 3] = 255
    }
  g.putImageData(img, 0, 0)
  const texture = new THREE.CanvasTexture(canvas)
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping
  texture.anisotropy = 4
  cache.set(key, texture)
  return texture
}

/** Vertical brushing for satin metal. */
export const brushedTexture = () => {
  const columns = Array.from({ length: 512 }, () => Math.random())
  return noiseTexture('brushed', 512, (x, y) => 0.5 + (columns[Math.floor(x * 512) % 512] - 0.5) * 0.7 + Math.sin(y * 6.28) * 0.02)
}

export const grainTexture = () => noiseTexture('grain', 256, () => 0.35 + Math.random() * 0.65)

const loader = new THREE.TextureLoader()
const files = new Map<string, THREE.Texture>()
export const fileTexture = (name: string, srgb: boolean, repeat = 1) => {
  const key = `${name}${repeat}`
  let texture = files.get(key)
  if (!texture) {
    texture = loader.load(`/textures/${name}.webp`)
    texture.wrapS = texture.wrapT = THREE.RepeatWrapping
    texture.repeat.setScalar(repeat)
    texture.anisotropy = 4
    if (srgb) texture.colorSpace = THREE.SRGBColorSpace
    files.set(key, texture)
  }
  return texture
}
