import { forwardRef, useMemo } from 'react'
import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { Bottle } from './Bottle'
import { foil, matte, metal } from './materials'
import { grainTexture, labelTexture } from './textures'

export const BOX = { w: 4.3, d: 2.5, h: 0.62, lid: 0.2 }
const MINIS = ['noir', 'oud', 'elixir', 'absolute', 'vert', 'intense']

const Slab = ({ size, position, material }: { size: [number, number, number]; position: [number, number, number]; material: THREE.Material }) => {
  const geometry = useMemo(() => new RoundedBoxGeometry(size[0], size[1], size[2], 3, 0.02), [size])
  return <mesh geometry={geometry} position={position} material={material} castShadow receiveShadow />
}

/** Lies flat in XZ, opening toward -z. The forwarded ref is the lid's hinge; rotate it on x from 0 to about -1.9. */
export const DiscoveryBox = forwardRef<THREE.Group, { minis?: React.Ref<THREE.Group> }>(({ minis }, hinge) => {
  const { w, d, h, lid } = BOX
  const board = matte('#431420')
  const velvet = useMemo(
    () => new THREE.MeshPhysicalMaterial({ color: '#1d1210', roughness: 1, sheen: 1, sheenColor: new THREE.Color('#7a4a3a'), sheenRoughness: 0.45, bumpMap: grainTexture(), bumpScale: 0.4 }),
    [],
  )
  const cover = useMemo(
    () => labelTexture({ key: 'box-cover', aspect: w / d, monogram: true, lines: [
      { text: 'VELMORA', size: 130, y: 0.56, spacing: 26 },
      { text: 'THE DISCOVERY SET', size: 26, y: 0.76, spacing: 12, font: 'sans' },
    ] }),
    [w, d],
  )
  const lining = useMemo(
    () => labelTexture({ key: 'box-lining', aspect: w / d, lines: [
      { text: 'Find the scent', size: 84, y: 0.4, font: 'italic' },
      { text: 'that becomes yours.', size: 84, y: 0.58, font: 'italic' },
    ] }),
    [w, d],
  )
  const sizes = useMemo(() => ({
    floor: [w, 0.06, d] as [number, number, number],
    long: [w, h, 0.07] as [number, number, number],
    side: [0.07, h, d] as [number, number, number],
    insert: [w - 0.14, h * 0.45, d - 0.14] as [number, number, number],
    top: [w + 0.04, 0.07, d + 0.04] as [number, number, number],
    lipL: [w + 0.04, lid, 0.05] as [number, number, number],
    lipS: [0.05, lid, d + 0.04] as [number, number, number],
    slot: [0.56, 0.02, 1.86] as [number, number, number],
  }), [w, d, h, lid])
  return (
    <group>
      <Slab size={sizes.floor} position={[0, 0.03, 0]} material={board} />
      <Slab size={sizes.long} position={[0, h / 2, d / 2 - 0.035]} material={board} />
      <Slab size={sizes.long} position={[0, h / 2, -d / 2 + 0.035]} material={board} />
      <Slab size={sizes.side} position={[w / 2 - 0.035, h / 2, 0]} material={board} />
      <Slab size={sizes.side} position={[-w / 2 + 0.035, h / 2, 0]} material={board} />
      <Slab size={sizes.insert} position={[0, h * 0.24, 0]} material={velvet} />
      <group ref={minis}>
        {MINIS.map((id, i) => (
          <group key={id} position={[(i - 2.5) * 0.67, h * 0.46 + 0.13, 0.02]}>
            <mesh position-y={-0.125} material={metal('#8f7446', 0.4)}>
              <boxGeometry args={sizes.slot} />
            </mesh>
            <mesh position-y={-0.113} material={velvet}>
              <boxGeometry args={[sizes.slot[0] - 0.03, 0.02, sizes.slot[2] - 0.03]} />
            </mesh>
            <Bottle id={id} scale={id === 'intense' ? [0.27, 0.54, 0.27] : [0.31, 0.54, 0.31]} rotation-x={-Math.PI / 2} />
          </group>
        ))}
      </group>
      <group ref={hinge} position={[0, h, -d / 2]}>
        <group position={[0, 0, d / 2]}>
          <Slab size={sizes.top} position={[0, lid, 0]} material={board} />
          <Slab size={sizes.lipL} position={[0, lid / 2, d / 2 + 0.01]} material={board} />
          <Slab size={sizes.lipL} position={[0, lid / 2, -d / 2 - 0.01]} material={board} />
          <Slab size={sizes.lipS} position={[w / 2 + 0.01, lid / 2, 0]} material={board} />
          <Slab size={sizes.lipS} position={[-w / 2 - 0.01, lid / 2, 0]} material={board} />
          <mesh position-y={lid + 0.038} rotation-x={-Math.PI / 2} material={foil(cover)}>
            <planeGeometry args={[w, d]} />
          </mesh>
          <mesh position-y={lid - 0.037} rotation-x={Math.PI / 2} material={velvet}>
            <planeGeometry args={[w - 0.06, d - 0.06]} />
          </mesh>
          <mesh position-y={lid - 0.04} rotation-x={Math.PI / 2} material={foil(lining)}>
            <planeGeometry args={[w, d]} />
          </mesh>
        </group>
      </group>
    </group>
  )
})
