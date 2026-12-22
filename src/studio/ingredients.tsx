import { Bottle } from '../three/Bottle'
import { AmberResin, Bergamot, CardamomPods, CedarBlocks, Drape, GeraniumHead, OudWood, PeelSpiral, SaffronHeap, VanillaPods } from '../three/Ingredients'

/** Set-ups for the ingredient stills. Lens focus is the distance from the camera to the sharp plane. */
type Shot = { scene: React.ReactNode; lens: { focus: number; aperture: number } }

const Table = ({ color = '#1a0f0c' }) => (
  <mesh rotation-x={-Math.PI / 2} receiveShadow>
    <planeGeometry args={[30, 30]} />
    <meshPhysicalMaterial color={color} roughness={0.55} />
  </mesh>
)
const Key = ({ x = -3, y = 5, z = 1.5, i = 60 }) => (
  <spotLight position={[x, y, z]} intensity={i} angle={0.6} penumbra={1} color="#ffe2bd" castShadow shadow-mapSize={[2048, 2048]} shadow-bias={-0.0004} />
)

export const INGREDIENTS: Record<string, Shot> = {
  campaign: { scene: <group rotation={[0.24, 0.5, 0]} position-y={-1.7}><Key i={95} x={-3.5} y={4.5} z={2.5} /><Table color="#1c110d" /><Bottle id="signature" position-y={1.5} scale={1.02} rotation-y={-0.2} /><AmberResin scale={0.7} position={[1.5, 0.28, 0.8]} /><OudWood scale={2.2} position={[-1.9, 0.2, -1.8]} /></group>, lens: { focus: 9.3, aperture: 0.2 } },
  bergamot: {
    scene: <group rotation-x={0.5} position-y={-0.6}><Key /><Table /><Bergamot scale={1.7} position={[0.35, 0.6, -0.2]} rotation={[0.3, 0.7, 0.2]} /><Bergamot scale={1.6} position={[-1.1, 0.55, -1.8]} rotation={[0, 2, 0.4]} /><PeelSpiral scale={0.62} position={[-0.45, 0.32, 1.05]} rotation={[0, 0.4, 1.35]} /></group>,
    lens: { focus: 9.4, aperture: 0.28 },
  },
  cardamom: { scene: <group rotation-x={0.62} position-y={-0.3}><Key /><Table /><CardamomPods count={44} /></group>, lens: { focus: 9.2, aperture: 0.3 } },
  saffron: { scene: <group rotation-x={0.6} position-y={-0.4}><Key i={90} /><Table /><SaffronHeap count={420} /></group>, lens: { focus: 9.3, aperture: 0.26 } },
  geranium: { scene: <group rotation-x={0.35}><Key /><GeraniumHead scale={1.25} position={[0.1, -0.5, 0]} /><GeraniumHead scale={1.2} position={[-1.8, 0.9, -4]} /><GeraniumHead scale={1.2} position={[2.4, -1.9, -5]} /></group>, lens: { focus: 9, aperture: 0.24 } },
  oudwood: { scene: <group rotation-x={0.95}><Key i={150} /><OudWood scale={4.2} position-y={-0.6} /></group>, lens: { focus: 9, aperture: 0.16 } },
  amber: { scene: <group rotation-x={0.4} position-y={-0.5}><Key /><Table color="#120907" /><AmberResin scale={1.5} position={[0, 0.6, 0]} rotation-y={0.4} /><AmberResin seed={3} scale={0.8} position={[1.05, 0.32, 0.9]} /><AmberResin seed={5} scale={1.1} position={[-1.2, 0.45, -1.6]} /></group>, lens: { focus: 9.4, aperture: 0.26 } },
  cedarwood: { scene: <group rotation={[0.5, 0.35, 0]} position-y={-0.6}><Key i={110} /><Table /><CedarBlocks scale={1.05} /></group>, lens: { focus: 9.3, aperture: 0.26 } },
  leather: { scene: <group rotation-x={-0.7} position-z={-1.5}><Key x={-5} y={3} z={4} i={160} /><Drape kind="leather" /></group>, lens: { focus: 10.6, aperture: 0.3 } },
  vanilla: { scene: <group rotation={[0.7, 0.75, 0]} position-y={-0.1}><Key i={110} /><Table color="#2a1a13" /><VanillaPods count={9} position-y={0.08} scale={1.15} /></group>, lens: { focus: 9.7, aperture: 0.26 } },
  musk: { scene: <group rotation-x={-0.6} position-z={-1.5}><Key x={-5} y={3} z={3} i={55} /><Drape kind="silk" /></group>, lens: { focus: 10.6, aperture: 0.3 } },
}
