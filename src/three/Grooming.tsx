import { useMemo } from 'react'
import { block, type Section } from './loft'
import { foil, glass, GOLD, lacquer, liquid, matte, metal } from './materials'
import { labelTexture, type LabelLine } from './textures'

const round: Section = { kind: 'round' }
const rect: Section = { kind: 'rect' }

const useBlock = (section: Section, y: number, w: number, d: number, h: number, r = 0, foot = 0.03, shoulder = 0.03) =>
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useMemo(() => block(section, { y, w, d, h, r, foot, shoulder }), [y, w, d, h, r, foot, shoulder])

const useLabel = (key: string, title: string[], sub: string, flat = false) =>
  useMemo(() => {
    const lines: LabelLine[] = [
      { text: 'VELMORA', size: flat ? 150 : 112, y: 0.42, spacing: flat ? 16 : 12 },
      ...title.map((text, i) => ({ text, size: flat ? 60 : 50, y: 0.62 + i * 0.075, spacing: 10, font: 'sans' as const })),
      { text: sub, size: flat ? 38 : 32, y: 0.95, spacing: 8, font: 'sans' as const },
    ]
    return labelTexture({ key: `groom-${key}`, aspect: 0.8, monogram: true, lines })
  }, [key, title, sub, flat])

const Wrap = ({ map, radius, height, y, color }: { map: ReturnType<typeof useLabel>; radius: number; height: number; y: number; color?: string }) => {
  const angle = (height * 0.8) / radius
  return (
    <mesh position-y={y} material={foil(map, color)} renderOrder={3}>
      <cylinderGeometry args={[radius + 0.004, radius + 0.004, height, 48, 1, true, -angle / 2, angle]} />
    </mesh>
  )
}
const Flat = ({ map, z, height, y, color }: { map: ReturnType<typeof useLabel>; z: number; height: number; y: number; color?: string }) => (
  <mesh position={[0, y, z + 0.004]} material={foil(map, color)} renderOrder={3}>
    <planeGeometry args={[height * 0.8, height]} />
  </mesh>
)

const SPRAY = ['BODY SPRAY']
/** The can is modelled uncapped: its nozzle, at NOZZLE, is where the mist scene emits from. */
export const NOZZLE: [number, number, number] = [0, 1.79, 0.13]
export const BodySpray = () => {
  const body = useBlock(round, -1.7, 0.5, 0.5, 3.05, 0, 0.05, 0.22)
  const rim = useBlock(round, 1.3, 0.3, 0.3, 0.1, 0, 0.02, 0.04)
  const head = useBlock(round, 1.4, 0.24, 0.24, 0.5, 0, 0.02, 0.07)
  const foot = useBlock(round, -1.73, 0.485, 0.485, 0.1, 0, 0.02, 0.02)
  const map = useLabel('spray', SPRAY, '150 ML  5.0 FL OZ')
  return (
    <group>
      <mesh geometry={body} material={matte('#43141f')} castShadow />
      <mesh geometry={foot} material={metal()} />
      <mesh geometry={rim} material={metal(GOLD, 0.16)} />
      <mesh geometry={head} material={metal(GOLD, 0.3)} />
      <mesh position={[0, NOZZLE[1], 0.225]} rotation-x={Math.PI / 2} material={lacquer()}>
        <cylinderGeometry args={[0.045, 0.045, 0.04, 24]} />
      </mesh>
      <Wrap map={map} radius={0.5} height={1.25} y={-0.35} />
    </group>
  )
}

const DEO = ['DEODORANT', 'SPRAY']
export const Deodorant = () => {
  const body = useBlock(round, -1.25, 0.5, 0.5, 1.85, 0, 0.05, 0.05)
  const cap = useBlock(round, 0.63, 0.5, 0.5, 0.62, 0, 0.02, 0.06)
  const map = useLabel('deo', DEO, '100 ML  3.4 FL OZ')
  return (
    <group>
      <mesh geometry={body} material={matte('#cdbca4')} castShadow />
      <mesh geometry={cap} material={metal(GOLD, 0.3)} />
      <Wrap map={map} radius={0.5} height={1.15} y={-0.35} color="#3a1a18" />
    </group>
  )
}

const MIST = ['HAIR & BODY', 'MIST']
export const HairMist = () => {
  const body = useBlock(round, -1.45, 0.44, 0.44, 2.15, 0, 0.04, 0.14)
  const fill = useBlock(round, -1.28, 0.36, 0.36, 1.75, 0, 0.05, 0.03)
  const collar = useBlock(round, 0.68, 0.23, 0.23, 0.12, 0, 0.01, 0.01)
  const cap = useBlock(round, 0.79, 0.3, 0.3, 0.68, 0, 0.02, 0.03)
  const map = useLabel('mist', MIST, '100 ML  3.4 FL OZ')
  return (
    <group>
      <mesh geometry={fill} material={liquid('#2c2d1a', '#7d8050', 0.55)} />
      <mesh geometry={body} material={glass('#d5d9b0', 0.8)} />
      <mesh geometry={collar} material={metal()} />
      <mesh geometry={cap} material={metal(GOLD, 0.24)} castShadow />
      <Wrap map={map} radius={0.44} height={1.05} y={-0.4} color="#f3e2b6" />
    </group>
  )
}

/** Lotion pump: collar, stem, head and spout. */
const Pump = ({ y }: { y: number }) => {
  const collar = useBlock(round, y, 0.25, 0.25, 0.22, 0, 0.015, 0.02)
  const stem = useBlock(round, y + 0.2, 0.07, 0.07, 0.26, 0, 0.005, 0.005)
  const head = useBlock(round, y + 0.44, 0.2, 0.2, 0.13, 0, 0.02, 0.03)
  const spout = useBlock(rect, 0, 0.055, 0.035, 0.42, 0.03, 0.01, 0.015)
  const m = metal(GOLD, 0.24)
  return (
    <group>
      <mesh geometry={collar} material={m} />
      <mesh geometry={stem} material={m} />
      <mesh geometry={head} material={m} />
      <mesh geometry={spout} material={m} position={[-0.1, y + 0.51, 0]} rotation-z={Math.PI / 2 + 0.06} />
    </group>
  )
}

const BALM = ['AFTERSHAVE', 'BALM']
export const Aftershave = () => {
  const body = useBlock(rect, -1.2, 0.66, 0.4, 1.7, 0.1, 0.05, 0.1)
  const fill = useBlock(rect, -1.0, 0.58, 0.32, 1.32, 0.06, 0.05, 0.04)
  const map = useLabel('balm', BALM, '100 ML  3.4 FL OZ', true)
  return (
    <group>
      <mesh geometry={fill} material={liquid('#c9b59a', '#f1e2c8', 0.35)} />
      <mesh geometry={body} material={glass('#efe0c8', 0.6)} />
      <Pump y={0.5} />
      <Flat map={map} z={0.4} height={1.2} y={-0.36} color="#4a1a26" />
    </group>
  )
}

const GEL = ['SHOWER GEL']
export const ShowerGel = () => {
  const body = useBlock(rect, -1.5, 0.62, 0.34, 2.45, 0.16, 0.06, 0.12)
  const cap = useBlock(rect, 0.96, 0.4, 0.27, 0.42, 0.08, 0.02, 0.04)
  const map = useLabel('gel', GEL, '250 ML  8.5 FL OZ', true)
  return (
    <group>
      <mesh geometry={body} material={lacquer('#260a11')} castShadow />
      <mesh geometry={cap} material={metal(GOLD, 0.26)} />
      <Flat map={map} z={0.34} height={1.3} y={-0.3} />
    </group>
  )
}

const LOTION = ['PERFUMED', 'BODY LOTION']
export const BodyLotion = () => {
  const body = useBlock(round, -1.5, 0.52, 0.52, 2.3, 0, 0.05, 0.16)
  const map = useLabel('lotion', LOTION, '250 ML  8.5 FL OZ')
  return (
    <group>
      <mesh geometry={body} material={matte('#2a1c17')} castShadow />
      <Pump y={0.79} />
      <Wrap map={map} radius={0.52} height={1.25} y={-0.35} />
    </group>
  )
}
