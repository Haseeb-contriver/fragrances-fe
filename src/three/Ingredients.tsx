import { useGLTF } from '@react-three/drei'
import { useMemo } from 'react'
import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { loft, type Ring } from './loft'
import { fileTexture, grainTexture, noiseTexture } from './textures'

/** Deterministic random so every still and every visit shows the same arrangement. */
export const seeded = (seed: number) => () => {
  seed = (seed * 16807) % 2147483647
  return (seed - 1) / 2147483646
}

/** Loads a scan, centres it and scales its longest side to 1. */
const useScan = (name: string, tint?: string) => {
  const { scene } = useGLTF(`/models/${name}.glb`)
  return useMemo(() => {
    const root = scene.clone(true)
    root.updateMatrixWorld(true)
    const box = new THREE.Box3().setFromObject(root)
    const size = box.getSize(new THREE.Vector3())
    const k = 1 / Math.max(size.x, size.y, size.z)
    const holder = new THREE.Group()
    root.position.sub(box.getCenter(new THREE.Vector3()))
    holder.add(root)
    holder.scale.setScalar(k)
    if (tint)
      root.traverse((o) => {
        const mesh = o as THREE.Mesh
        if (!mesh.isMesh) return
        const material = (mesh.material as THREE.MeshStandardMaterial).clone()
        material.color.set(tint)
        mesh.material = material
      })
    const wrap = new THREE.Group()
    wrap.add(holder)
    return wrap
  }, [scene, tint])
}

type G = Omit<React.ComponentProps<'group'>, 'id'>

/** Bergamot is a green-gold citrus; the lemon scan has the right pores and nipple, the tint does the rest. */
export const Bergamot = (props: G) => <group {...props}><primitive object={useScan('lemon', '#b9c95a')} /></group>
/** Resinous agarwood: a weathered stump scan, darkened the way infected heartwood is. */
export const OudWood = (props: G) => <group {...props}><primitive object={useScan('tree_stump_01', '#a47455')} /></group>

export const CedarBlocks = (props: G) => {
  const { geometry, material } = useMemo(() => ({
    geometry: new RoundedBoxGeometry(2.3, 0.42, 0.62, 3, 0.025),
    material: new THREE.MeshPhysicalMaterial({
      map: fileTexture('fine_grained_wood_diff', true, 0.7), normalMap: fileTexture('fine_grained_wood_nor', false, 0.7),
      color: '#ffb98a', roughness: 0.6, normalScale: new THREE.Vector2(1.8, 1.8),
    }),
  }), [])
  const stack: [number, number, number, number][] = [[0, 0.21, 0.4, 0.05], [0.1, 0.21, -0.5, -0.04], [-0.05, 0.63, -0.02, 1.35], [0.15, 1.05, 0, 0.35]]
  return <group {...props}>{stack.map(([x, y, z, r], i) => <mesh key={i} geometry={geometry} material={material} position={[x, y, z]} rotation-y={r} castShadow receiveShadow />)}</group>
}

let pores: Float32Array | undefined
/** Stamps each pore into a buffer once; testing every pixel against every pore cost most of a second at load. */
const poreTexture = () => {
  const N = 256
  if (!pores) {
    pores = new Float32Array(N * N).fill(0.8)
    const random = seeded(7)
    for (let k = 0; k < 420; k++) {
      const cx = random() * N
      const cy = random() * N
      const r = (0.008 + random() * 0.012) * N
      for (let y = Math.floor(cy - r); y <= cy + r; y++)
        for (let x = Math.floor(cx - r); x <= cx + r; x++) {
          const d = Math.hypot(x - cx, y - cy)
          if (d >= r) continue
          const i = ((y + N) % N) * N + ((x + N) % N)
          pores[i] = Math.min(pores[i], 0.2 + (0.6 * d) / r)
        }
    }
  }
  const buffer = pores
  return noiseTexture('pores', N, (x, y) => buffer[Math.round(y * N) * N + Math.round(x * N)])
}

/** A bartender's twist of peel: green-gold zest outside, white pith inside. */
export const PeelSpiral = (props: G) => {
  const [zest, pith] = useMemo(() => {
    const strip = (offset: number) => {
      const positions: number[] = []
      const uvs: number[] = []
      const index: number[] = []
      const N = 220
      const M = 8
      for (let i = 0; i <= N; i++) {
        const t = i / N
        const a = t * Math.PI * 5
        const radius = 0.42 + 0.1 * Math.sin(t * 3.1) - offset
        const width = 0.2 * Math.pow(Math.sin(Math.PI * Math.min(Math.max(t, 0.02), 0.98)), 0.45)
        for (let j = 0; j <= M; j++) {
          const v = (j / M - 0.5) * 2
          const bulge = radius + 0.05 * (1 - v * v) + 0.012 * Math.sin(t * 40 + v * 2)
          positions.push(Math.cos(a) * bulge, (t - 0.5) * 2.1 + v * width, Math.sin(a) * bulge)
          uvs.push(t * 9, v * 0.5)
        }
      }
      for (let i = 0; i < N; i++)
        for (let j = 0; j < M; j++) {
          const p = i * (M + 1) + j
          index.push(p, p + 1, p + M + 1, p + 1, p + M + 2, p + M + 1)
        }
      const geometry = new THREE.BufferGeometry()
      geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
      geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2))
      geometry.setIndex(index)
      geometry.computeVertexNormals()
      return geometry
    }
    return [strip(0), strip(0.03)]
  }, [])
  return (
    <group {...props}>
      <mesh geometry={zest}>
        <meshPhysicalMaterial color="#9aa52e" roughness={0.38} clearcoat={0.5} clearcoatRoughness={0.3} bumpMap={poreTexture()} bumpScale={2.2} side={THREE.DoubleSide} />
      </mesh>
      <mesh geometry={pith}>
        <meshStandardMaterial color="#e9dfba" roughness={0.85} bumpMap={grainTexture()} bumpScale={0.6} side={THREE.DoubleSide} />
      </mesh>
    </group>
  )
}

const saffronGeometry = (seed: number) => {
  const random = seeded(seed)
  const bend = 0.25 + random() * 0.5
  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.5, 0, 0),
    new THREE.Vector3(-0.2, bend * 0.28, random() * 0.16),
    new THREE.Vector3(0.15, bend * (random() - 0.4) * 0.6, -random() * 0.16),
    new THREE.Vector3(0.5, bend * 0.35 * (random() - 0.2), random() * 0.1),
  ])
  const geometry = new THREE.TubeGeometry(curve, 48, 0.012, 7, false)
  const position = geometry.attributes.position
  const colors: number[] = []
  const root = new THREE.Color('#a85512')
  const tip = new THREE.Color('#560604')
  const c = new THREE.Color()
  const p = new THREE.Vector3()
  for (let i = 0; i < position.count; i++) {
    const t = Math.floor(i / 8) / 48
    const centre = curve.getPointAt(t)
    p.fromBufferAttribute(position, i).sub(centre)
    p.multiplyScalar(0.65 + 2 * Math.pow(t, 3) + 0.25 * Math.sin(t * 37 + seed)).add(centre)
    position.setXYZ(i, p.x, p.y, p.z)
    c.lerpColors(root, tip, Math.min(1, t * 3.2))
    colors.push(c.r, c.g, c.b)
  }
  geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3))
  geometry.computeVertexNormals()
  return geometry
}

export const useSaffron = () => {
  const geometries = useMemo(() => [11, 23, 37, 51, 67].map(saffronGeometry), [])
  const material = useMemo(
    () => new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: 0.5, sheen: 0.6, sheenColor: new THREE.Color('#d8371a'), emissive: '#3a0502', emissiveIntensity: 0.4 }),
    [],
  )
  return { geometries, material }
}

/** Threads heaped on a surface, for the still. */
export const SaffronHeap = ({ count = 260 }: { count?: number }) => {
  const { geometries, material } = useSaffron()
  const items = useMemo(() => {
    const random = seeded(99)
    return Array.from({ length: count }, () => {
      const r = Math.sqrt(random()) * 1.7
      const a = random() * 6.28
      return {
        g: Math.floor(random() * 5),
        p: [Math.cos(a) * r, Math.max(0, 0.75 - r * 0.42) * random(), Math.sin(a) * r * 0.8] as [number, number, number],
        q: [(random() - 0.5) * 0.8, random() * 6.28, (random() - 0.5) * 0.8] as [number, number, number],
        s: 0.7 + random() * 0.6,
      }
    })
  }, [count])
  return <group>{items.map((it, i) => <mesh key={i} geometry={geometries[it.g]} material={material} position={it.p} rotation={it.q} scale={it.s} castShadow receiveShadow />)}</group>
}

export const VanillaPods = (props: G & { count?: number }) => {
  const { count = 7, ...rest } = props
  const { pods, material } = useMemo(() => {
    const random = seeded(31)
    const make = (k: number) => {
      const sway = (random() - 0.5) * 0.5
      const curve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(-1.7, 0, sway * 0.4), new THREE.Vector3(-0.8, 0.03, sway),
        new THREE.Vector3(0.3, 0, sway * 0.6), new THREE.Vector3(1.3, 0.02, -sway * 0.5),
        new THREE.Vector3(1.62, 0.05, -sway * 0.5 + 0.12), new THREE.Vector3(1.66, 0.08, -sway * 0.5 + 0.3),
      ])
      const geometry = new THREE.TubeGeometry(curve, 160, 0.075, 28, false)
      const position = geometry.attributes.position
      const p = new THREE.Vector3()
      for (let i = 0; i < position.count; i++) {
        const t = Math.floor(i / 29) / 160
        const a = ((i % 29) / 28) * Math.PI * 2
        const centre = curve.getPointAt(t)
        const taper = Math.min(1, Math.sin(Math.PI * Math.min(0.985, Math.max(0.015, t))) * 3.2)
        const wrinkle = 1 + 0.13 * Math.sin(a * 7 + Math.sin(t * 9 + k) * 1.4) + 0.07 * Math.sin(a * 13 + t * 22)
        p.fromBufferAttribute(position, i).sub(centre)
        p.multiplyScalar((0.35 + 0.65 * taper) * wrinkle)
        p.y *= 0.72
        p.add(centre)
        position.setXYZ(i, p.x, p.y, p.z)
      }
      geometry.computeVertexNormals()
      return geometry
    }
    return {
      pods: Array.from({ length: count }, (_, k) => make(k)),
      material: new THREE.MeshPhysicalMaterial({ color: '#170803', roughness: 0.42, clearcoat: 0.7, clearcoatRoughness: 0.35, sheen: 0.12, sheenColor: new THREE.Color('#8a4a24') }),
    }
  }, [count])
  return (
    <group {...rest}>
      {pods.map((g, i) => (
        <mesh key={i} geometry={g} material={material} position={[(i % 3) * 0.12 - 0.1, (i % 2) * 0.1 + Math.floor(i / 4) * 0.08, (i - count / 2) * 0.17]} rotation-y={((i * 37) % 11) * 0.035 - 0.18} castShadow receiveShadow />
      ))}
    </group>
  )
}

export const CardamomPods = ({ count = 26 }: { count?: number }) => {
  const { geometry, material, items } = useMemo(() => {
    const rings: Ring[] = Array.from({ length: 29 }, (_, i) => {
      const t = i / 28
      const w = 0.002 + 0.2 * Math.pow(Math.sin(Math.PI * Math.pow(t, 0.9)), 0.72)
      return { y: (t - 0.5) * 0.92, w, d: w * 0.86, r: 0 }
    })
    const random = seeded(5)
    const streaks = noiseTexture('streaks', 128, (x) => 0.5 + 0.3 * Math.sin(x * 6.28 * 9) + 0.2 * Math.sin(x * 6.28 * 23))
    return {
      geometry: loft({ kind: 'flute', count: 17, depth: 0.07 }, rings),
      material: new THREE.MeshPhysicalMaterial({ color: '#6d7138', roughness: 0.7, bumpMap: streaks, bumpScale: 1.5, sheen: 0.25, sheenColor: new THREE.Color('#e4dca0') }),
      items: Array.from({ length: count }, () => {
        const r = Math.sqrt(random()) * 1.35
        const a = random() * 6.28
        return {
          p: [Math.cos(a) * r, 0.17 + Math.max(0, 0.62 - r * 0.5) * random(), Math.sin(a) * r] as [number, number, number],
          q: [Math.PI / 2 + (random() - 0.5) * 0.5, random() * 0.6, random() * 6.28] as [number, number, number],
          s: 0.85 + random() * 0.3,
        }
      }),
    }
  }, [count])
  return <group>{items.map((it, i) => <mesh key={i} geometry={geometry} material={material} position={it.p} rotation={it.q} scale={it.s} castShadow receiveShadow />)}</group>
}

const lump = (seed: number, rough: number) => {
  const geometry = new THREE.IcosahedronGeometry(0.5, 24)
  const position = geometry.attributes.position
  const p = new THREE.Vector3()
  for (let i = 0; i < position.count; i++) {
    p.fromBufferAttribute(position, i)
    const n = Math.sin(p.x * 5 + seed) * Math.cos(p.y * 4.3 - seed) + Math.sin(p.z * 6.1 + p.x * 3 + seed * 2) * 0.6 + Math.sin(p.y * 13 + p.x * 9) * 0.12
    p.multiplyScalar(1 + n * rough)
    p.x *= 1.25
    p.y *= 0.85
    position.setXYZ(i, p.x, p.y, p.z)
  }
  geometry.computeVertexNormals()
  return geometry
}

/** Resin: a clear honey shell over a darker heart, lit from within as if held to a lamp. */
export const AmberResin = ({ seed = 1, ...props }: G & { seed?: number }) => {
  const { shell, heart, skin, core } = useMemo(() => {
    const core = new THREE.MeshPhysicalMaterial({ color: '#2e1403', roughness: 0.2, clearcoat: 1 })
    core.onBeforeCompile = (s) => {
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vL;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvL = position;')
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vL;').replace(
        '#include <emissivemap_fragment>',
        `#include <emissivemap_fragment>
        float swirl = sin(vL.x * 9.0 + sin(vL.y * 11.0 + vL.z * 6.0) * 1.8) * 0.5 + 0.5;
        float edge = pow(1.0 - abs(dot(normalize(normal), normalize(vViewPosition))), 1.3);
        totalEmissiveRadiance += mix(vec3(0.4, 0.13, 0.008), vec3(0.95, 0.46, 0.07), swirl) * (0.18 + edge * 0.85 + smoothstep(0.2, -0.5, vL.y) * 0.5);`,
      )
    }
    return {
      shell: lump(seed, 0.085), heart: lump(seed + 0.3, 0.1), core,
      skin: new THREE.MeshPhysicalMaterial({ transmission: 1, roughness: 0.05, ior: 1.54, thickness: 0.7, attenuationColor: new THREE.Color('#ffbe6a'), attenuationDistance: 1.1, envMapIntensity: 1.4 }),
    }
  }, [seed])
  return (
    <group {...props}>
      <mesh geometry={heart} material={core} scale={0.86} />
      <mesh geometry={shell} material={skin} />
    </group>
  )
}

export const Drape = ({ kind }: { kind: 'silk' | 'leather' }) => {
  const { geometry, material } = useMemo(() => {
    const geometry = new THREE.PlaneGeometry(9, 9, 260, 260)
    const position = geometry.attributes.position
    const soft = kind === 'silk'
    for (let i = 0; i < position.count; i++) {
      const x = position.getX(i)
      const y = position.getY(i)
      const u = x * 0.8 + y * 0.5
      const warp = Math.sin(y * 0.9 + x * 0.35) * 0.8 + Math.sin(x * 0.7 - y * 0.3) * 0.5
      const fold = Math.pow(Math.abs(Math.sin(u * (soft ? 1.7 : 1.05) + warp)), soft ? 0.75 : 1.2)
      const second = Math.sin(u * 3.9 + warp * 2.1 + y) * (soft ? 0.1 : 0.03)
      position.setZ(i, fold * (soft ? 0.7 : 0.95) + second)
    }
    geometry.computeVertexNormals()
    const material = soft
      ? new THREE.MeshPhysicalMaterial({ color: '#cdb79d', roughness: 0.34, sheen: 1, sheenRoughness: 0.3, sheenColor: new THREE.Color('#fff1dc'), side: THREE.DoubleSide })
      : new THREE.MeshPhysicalMaterial({ map: fileTexture('brown_leather_diff', true, 5), normalMap: fileTexture('brown_leather_nor', false, 5), color: '#b07a5c', roughness: 0.48, normalScale: new THREE.Vector2(1.3, 1.3), clearcoat: 0.15, clearcoatRoughness: 0.5 })
    return { geometry, material }
  }, [kind])
  return <mesh geometry={geometry} material={material} castShadow receiveShadow />
}

/** Pelargonium: five notched petals a flower, two dozen flowers a head. */
export const GeraniumHead = (props: G) => {
  const { petal, material, eye, flowers } = useMemo(() => {
    const petal = new THREE.PlaneGeometry(1, 1, 14, 14)
    const position = petal.attributes.position
    const colors: number[] = []
    const inside = new THREE.Color('#3a0418')
    const outside = new THREE.Color('#7a1233')
    const c = new THREE.Color()
    for (let i = 0; i < position.count; i++) {
      const u = position.getX(i) * 2
      const v = position.getY(i) + 0.5
      const width = 0.05 + 0.24 * Math.pow(Math.sin(Math.min(v * 0.8 + 0.06, 1) * Math.PI * 0.72), 1.1)
      const notch = v > 0.8 ? (1 - Math.abs(u)) * 0.05 * ((v - 0.8) / 0.2) : 0
      const round = v > 0.55 ? Math.sqrt(Math.max(0.04, 1 - Math.pow((v - 0.55) / 0.5, 2))) : 1
      position.setXYZ(i, u * width * round, v * 0.46 - notch, 0.05 * Math.sin(v * 2.6) + 0.035 * u * u - 0.03 * Math.cos(u * 6) * v * 0.4)
      const vein = 0.12 * Math.max(0, Math.cos(u * 14)) * (1 - v)
      c.lerpColors(inside, outside, Math.min(1, v * 1.7 + 0.1 - vein))
      colors.push(c.r, c.g, c.b)
    }
    petal.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3))
    petal.computeVertexNormals()
    const random = seeded(17)
    const flowers = Array.from({ length: 30 }, (_, i) => {
      const y = 1 - (i / 30) * 1.25
      const r = Math.sqrt(Math.max(0, 1 - y * y))
      const a = i * 2.39996
      const n = new THREE.Vector3(Math.cos(a) * r, y, Math.sin(a) * r)
      const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), n)
      return { p: n.clone().multiplyScalar(0.82 + random() * 0.12), q, spin: random() * 6.28, s: 0.82 + random() * 0.25 }
    })
    return {
      petal, flowers,
      material: new THREE.MeshPhysicalMaterial({ vertexColors: true, side: THREE.DoubleSide, roughness: 0.62, sheen: 0.4, sheenColor: new THREE.Color('#ff7a9a'), sheenRoughness: 0.5 }),
      eye: new THREE.MeshStandardMaterial({ color: '#d9b88a', roughness: 0.7 }),
    }
  }, [])
  return (
    <group {...props}>
      {flowers.map((f, i) => (
        <group key={i} position={f.p} quaternion={f.q} scale={f.s}>
          {[0, 1, 2, 3, 4].map((k) => (
            <group key={k} rotation-z={f.spin + (k / 5) * Math.PI * 2}>
              <mesh geometry={petal} material={material} position={[0, 0.03, k * 0.004]} rotation-x={0.25} castShadow receiveShadow />
            </group>
          ))}
          <mesh position-z={0.03} material={eye}><sphereGeometry args={[0.022, 10, 10]} /></mesh>
        </group>
      ))}
    </group>
  )
}

useGLTF.preload('/models/lemon.glb')
useGLTF.preload('/models/tree_stump_01.glb')
