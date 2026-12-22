import * as THREE from 'three'
import { toCreasedNormals } from 'three/examples/jsm/utils/BufferGeometryUtils.js'

/**
 * Every VELMORA vessel is a loft: a cross-section swept up a list of rings.
 * It keeps six bottles, a can, tubes and pumps to a few kB of code instead of
 * megabytes of GLB, and gives each edge the small radius real glass has.
 */
export type Section =
  | { kind: 'rect' }
  | { kind: 'round' }
  | { kind: 'flute'; count: number; depth: number }
  | { kind: 'facet'; cut: number }

/** Half-width, half-depth and corner radius of the cross-section at height y. */
export type Ring = { y: number; w: number; d: number; r: number }

const ARC = 7

const sectionPoints = (section: Section, ring: Ring): [number, number][] => {
  const { w, d } = ring
  if (section.kind === 'round') {
    return Array.from({ length: 72 }, (_, i) => {
      const a = (i / 72) * Math.PI * 2
      return [Math.sin(a) * w, Math.cos(a) * d]
    })
  }
  if (section.kind === 'flute') {
    const n = section.count * 8
    return Array.from({ length: n }, (_, i) => {
      const a = (i / n) * Math.PI * 2
      const groove = 1 - section.depth * Math.pow(Math.abs(Math.cos((a * section.count) / 2)), 6)
      return [Math.sin(a) * w * groove, Math.cos(a) * d * groove]
    })
  }
  if (section.kind === 'facet') {
    const c = Math.min(section.cut, w * 0.98, d * 0.98)
    return [
      [w - c, d], [w, d - c], [w, -d + c], [w - c, -d],
      [-w + c, -d], [-w, -d + c], [-w, d - c], [-w + c, d],
    ]
  }
  const r = Math.max(Math.min(ring.r, w * 0.999, d * 0.999), 0.00005)
  const points: [number, number][] = []
  const corners: [number, number, number][] = [
    [w - r, d - r, 0], [w - r, -d + r, 1], [-w + r, -d + r, 2], [-w + r, d - r, 3],
  ]
  for (const [cx, cz, quarter] of corners) {
    for (let i = 0; i <= ARC; i++) {
      const a = (quarter + i / ARC) * (Math.PI / 2)
      points.push([cx + Math.sin(a) * r, cz + Math.cos(a) * r])
    }
  }
  return points
}

export const loft = (section: Section, rings: Ring[]): THREE.BufferGeometry => {
  const positions: number[] = []
  const uvs: number[] = []
  const index: number[] = []
  const rows = rings.map((ring) => sectionPoints(section, ring))
  const n = rows[0].length
  // U follows real distance around the widest ring, so leather and veneer do not stretch across flat faces.
  const widest = rows[Math.floor(rows.length / 2)]
  const arc = [0]
  for (let i = 1; i < n; i++) arc.push(arc[i - 1] + Math.hypot(widest[i][0] - widest[i - 1][0], widest[i][1] - widest[i - 1][1]))
  rows.forEach((row, j) =>
    row.forEach(([x, z], i) => {
      positions.push(x, rings[j].y, z)
      uvs.push(arc[i], rings[j].y - rings[0].y)
    }),
  )
  for (let j = 0; j < rows.length - 1; j++) {
    for (let i = 0; i < n; i++) {
      const a = j * n + i
      const b = j * n + ((i + 1) % n)
      index.push(a, b, a + n, b, b + n, a + n)
    }
  }
  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
  geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2))
  geometry.setIndex(index)
  geometry.computeVertexNormals()
  return section.kind === 'facet' ? toCreasedNormals(geometry, 0.42) : geometry
}

type BlockOptions = {
  y?: number
  w: number
  d: number
  h: number
  r: number
  /** Radius of the bottom and top edges. */
  foot?: number
  shoulder?: number
}

/** A closed solid with rounded bottom and top edges. The shape most vessels start from. */
export const block = (section: Section, o: BlockOptions): THREE.BufferGeometry => {
  const { y = 0, w, d, h, r, foot = 0.04, shoulder = 0.04 } = o
  const rings: Ring[] = []
  const at = (yy: number, inset: number) =>
    rings.push({ y: yy, w: Math.max(w - inset, 0.0001), d: Math.max(d - inset, 0.0001), r: Math.max(r - inset, 0.002) })
  rings.push({ y, w: 0.0001, d: 0.0001, r: 0.00005 })
  for (let i = 0; i <= 6; i++) {
    const a = (i / 6) * (Math.PI / 2)
    at(y + foot * (1 - Math.cos(a)), foot * (1 - Math.sin(a)))
  }
  const steps = Math.max(6, Math.round(shoulder * 30))
  for (let i = 0; i <= steps; i++) {
    const a = (i / steps) * (Math.PI / 2)
    at(y + h - shoulder + shoulder * Math.sin(a), shoulder * (1 - Math.cos(a)))
  }
  rings.push({ y: y + h, w: 0.0001, d: 0.0001, r: 0.00005 })
  return loft(section, rings)
}
