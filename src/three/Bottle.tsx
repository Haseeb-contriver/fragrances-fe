import { useMemo } from 'react'
import * as THREE from 'three'
import { block, type Section } from './loft'
import { BOTTLES, bottleHeight, type BottleSpec } from './bottleSpecs'
import { foil, glass, GOLD, lacquer, leather, liquid, metal, wood } from './materials'
import { labelTexture } from './textures'

const round: Section = { kind: 'round' }
const geometryCache = new Map<string, Record<string, THREE.BufferGeometry>>()

const capSection = (s: BottleSpec): Section =>
  s.cap === 'fluted' ? { kind: 'flute', count: 30, depth: 0.07 }
  : s.cap === 'knurled' ? { kind: 'flute', count: 48, depth: 0.05 }
  : s.cap === 'satin' || s.cap === 'wood' ? round
  : { kind: 'rect' }

const inner = (section: Section, wall: number): Section =>
  section.kind === 'flute' ? round : section.kind === 'facet' ? { kind: 'facet', cut: section.cut - wall * 0.4 } : section

const buildGeometry = (s: BottleSpec) => {
  const hit = geometryCache.get(s.id)
  if (hit) return hit
  const fillHeight = (s.h - s.base) * 0.9
  const built = {
    body: block(s.section, { w: s.w, d: s.d, h: s.h, r: s.r, foot: 0.05, shoulder: s.shoulder }),
    fill: block(inner(s.section, s.wall), {
      y: s.base, w: s.w - s.wall, d: s.d - s.wall, h: fillHeight, r: Math.max(s.r - s.wall, 0.04),
      foot: 0.07, shoulder: Math.max(0.02, s.shoulder * 0.45),
    }),
    collar: block(round, { y: s.h - 0.01, w: 0.235, d: 0.235, h: 0.12, r: 0, foot: 0.012, shoulder: 0.012 }),
    cap: block(capSection(s), {
      y: s.h + 0.1, w: s.capW, d: s.capD, h: s.capH, r: Math.min(s.r * 0.6 + 0.02, 0.08),
      foot: 0.02, shoulder: s.cap === 'wood' ? 0.12 : 0.028,
    }),
    ring: block(capSection(s).kind === 'rect' ? { kind: 'rect' } : round, {
      y: s.h + 0.085, w: s.capW + 0.012, d: s.capD + 0.012, h: 0.075, r: 0.06, foot: 0.012, shoulder: 0.012,
    }),
  }
  geometryCache.set(s.id, built)
  return built
}

const capMaterial = (s: BottleSpec) =>
  s.cap === 'lacquer' ? lacquer() : s.cap === 'wood' ? wood() : s.cap === 'leather' ? leather()
  : s.cap === 'satin' ? metal('#d8c6a4', 0.36) : metal(GOLD, s.cap === 'gold' ? 0.2 : 0.26)

const Label = ({ s }: { s: BottleSpec }) => {
  const map = useMemo(
    () =>
      labelTexture({
        key: `bottle-${s.id}`,
        aspect: 1,
        monogram: true,
        frame: s.label === 'plate',
        lines: s.name
          ? [
              { text: s.name, size: s.name.length > 6 ? 132 : 190, y: 0.5, spacing: s.name.length > 6 ? 14 : 24 },
              { text: 'VELMORA', size: 62, y: 0.7, spacing: 26 },
              { text: s.concentration, size: 34, y: 0.82, spacing: 12, font: 'sans' },
            ]
          : [
              { text: 'VELMORA', size: 172, y: 0.5, spacing: 14 },
              { text: s.concentration, size: 40, y: 0.67, spacing: 16, font: 'sans' },
              { text: '100 ML  3.4 FL OZ', size: 28, y: 0.86, spacing: 8, font: 'sans' },
            ],
      }),
    [s],
  )
  const isRound = s.section.kind === 'round' || s.section.kind === 'flute'
  const size = (isRound ? 0.95 : s.w * 1.4) * (s.label === 'plate' ? 0.82 : 1)
  const y = s.h * 0.5
  if (isRound) {
    const radius = s.w + (s.label === 'band' ? 0.012 : 0.003)
    const angle = size / radius
    return (
      <group position-y={y}>
        {s.label === 'band' && (
          <mesh material={lacquer('#140907')}>
            <cylinderGeometry args={[radius, radius, size * 0.92, 72, 1, true]} />
          </mesh>
        )}
        {s.label === 'band' && [1, -1].map((side) => (
          <mesh key={side} position-y={side * size * 0.46} material={metal()}>
            <cylinderGeometry args={[radius + 0.006, radius + 0.006, 0.03, 72, 1]} />
          </mesh>
        ))}
        <mesh material={foil(map, s.foil)} renderOrder={3}>
          <cylinderGeometry args={[radius + 0.004, radius + 0.004, size * 0.86, 48, 1, true, -angle / 2, angle]} />
        </mesh>
      </group>
    )
  }
  return (
    <group position={[0, y, s.d]}>
      {s.label === 'plate' && (
        <mesh material={lacquer('#120a08')} position-z={0.004}>
          <boxGeometry args={[size * 1.03, size * 1.03, 0.018]} />
        </mesh>
      )}
      <mesh material={foil(map, s.foil)} position-z={s.label === 'plate' ? 0.016 : 0.004} renderOrder={3}>
        <planeGeometry args={[size, size]} />
      </mesh>
    </group>
  )
}

/** Origin sits at the middle of the bottle so scenes can turn it about its own axis. */
export const Bottle = ({ id, ...props }: { id: string } & Omit<React.ComponentProps<'group'>, 'id'>) => {
  const s = BOTTLES[id]
  const g = useMemo(() => buildGeometry(s), [s])
  return (
    <group {...props}>
      <group position-y={-bottleHeight(s) / 2}>
        <mesh geometry={g.fill} material={liquid(s.deep, s.lit, s.glow)} />
        <mesh geometry={g.body} material={glass(s.glass, s.density)} />
        <mesh geometry={g.collar} material={metal(GOLD, 0.18)} />
        <mesh geometry={g.cap} material={capMaterial(s)} castShadow />
        {s.cap !== 'gold' && s.cap !== 'satin' && <mesh geometry={g.ring} material={metal(GOLD, 0.18)} />}
        <Label s={s} />
      </group>
    </group>
  )
}
