import { useFrame, useThree } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { FRAGRANCES } from '../../data/products'
import { Bottle } from '../Bottle'
import { DiscoveryBox } from '../DiscoveryBox'
import { BodySpray, NOZZLE } from '../Grooming'
import { AmberResin, Bergamot, OudWood, PeelSpiral, seeded, useSaffron } from '../Ingredients'
import { block } from '../loft'
import { glass } from '../materials'
import { Mist } from '../Mist'
import { quality, reducedMotion } from '../quality'
import { actPosition, collectionPosition, intro, spray, stages, type StageId } from '../stage'

const { damp, lerp, smoothstep, clamp } = THREE.MathUtils
const still = reducedMotion()

/** Keeps a set glued to its section's sticky frame and out of the render when off screen. */
const Set = ({ id, children }: { id: StageId; children: React.ReactNode }) => {
  const ref = useRef<THREE.Group>(null!)
  const height = useThree((s) => s.viewport.height)
  useFrame(() => {
    ref.current.visible = stages[id].visible
    ref.current.position.y = -stages[id].offset * height
  }, -1)
  return <group ref={ref} visible={false}>{children}</group>
}

/** 1 on a wide desktop, easing down so products never touch the edges of a phone. */
const useFit = (need = 2.5) => {
  const width = useThree((s) => s.viewport.width)
  return Math.min(1, width / need)
}
const usePortrait = () => useThree((s) => s.size.width < s.size.height * 0.95)

const Hero = () => {
  const bottle = useRef<THREE.Group>(null!)
  const fit = useFit(2.9)
  const portrait = usePortrait()
  useFrame(({ clock }) => {
    const p = stages.hero.progress
    const t = still ? 0 : clock.elapsedTime
    const b = bottle.current
    b.position.set(0, lerp(4.8, portrait ? 0.15 : 0.32, intro.drop) + Math.sin(t * 0.6) * 0.025 * intro.drop - p * 0.2, lerp(-1.6, 0.1, intro.drop) + smoothstep(p, 0, 1) * 2.6)
    b.rotation.y = lerp(-1.5, -0.34, intro.turn) + p * 0.75 + Math.sin(t * 0.35) * 0.05
    b.rotation.x = 0.04
  })
  return <Set id="hero"><group scale={fit}><group ref={bottle}><Bottle id="signature" scale={1.2} /></group></group></Set>
}

const SPACING = 7
const WORD_INK = ['#3a2a22', '#6a2a22', '#7a2a3f', '#d8c4a4', '#70745a', '#4a2e1c']

/** The name, set behind the glass and drawn in the opaque pass so the bottle really refracts it. */
const Word = ({ text, color }: { text: string; color: string }) => {
  const material = useMemo(() => {
    const canvas = document.createElement('canvas')
    canvas.width = 2048
    canvas.height = 560
    const g = canvas.getContext('2d')!
    g.font = '500 460px "Bodoni Moda"'
    const k = Math.min(1, 1960 / g.measureText(text).width)
    g.setTransform(k, 0, 0, 1, 1024, 300)
    g.textAlign = 'center'
    g.textBaseline = 'middle'
    g.fillStyle = '#fff'
    g.fillText(text, 0, 0)
    const map = new THREE.CanvasTexture(canvas)
    map.anisotropy = 8
    return new THREE.MeshBasicMaterial({ color, alphaMap: map, alphaTest: 0.45, alphaToCoverage: true, toneMapped: false })
  }, [text, color])
  return <mesh material={material} renderOrder={-5}><planeGeometry args={[9.4, 2.57]} /></mesh>
}

const Collection = () => {
  const items = useRef<(THREE.Group | null)[]>([])
  const words = useRef<(THREE.Group | null)[]>([])
  const fit = useFit(2.9)
  const portrait = usePortrait()
  useFrame(({ clock }) => {
    if (!stages.collection.visible) return
    const f = collectionPosition(stages.collection.progress)
    const t = still ? 0 : clock.elapsedTime
    const enter = stages.collection.offset
    items.current.forEach((item, i) => {
      if (!item) return
      const away = i - f
      item.visible = Math.abs(away) < 0.98
      item.position.set(away * SPACING * (portrait ? 0.6 : 1), Math.sin(t * 0.55 + i) * 0.025, -Math.abs(away) * 2.2)
      item.rotation.y = -0.32 + away * 1.9 + Math.sin(t * 0.3 + i) * 0.06 - enter * 0.8
      item.rotation.z = -away * 0.05
      const word = words.current[i]
      if (word) {
        word.visible = item.visible
        word.position.x = away * SPACING * 1.35
      }
    })
  })
  return (
    <Set id="collection">
      {FRAGRANCES.map((p, i) => (
        <group key={p.id}>
          <group position={[0, portrait ? 1.15 : 0.1, -3]} scale={portrait ? 0.42 : 1}><group ref={(g) => { words.current[i] = g }} visible={false}><Word text={p.name.replace('Velmora ', '').toUpperCase()} color={WORD_INK[i]} /></group></group>
          <group scale={fit * (portrait ? 0.74 : 1.12)} position-y={portrait ? 0.95 : 0.12}><group ref={(g) => { items.current[i] = g }} visible={false}><Bottle id={p.id} /></group></group>
        </group>
      ))}
    </Set>
  )
}

const ACT_LIQUID = ['#c9b25a', '#8a1f33', '#7a3608'].map((c) => new THREE.Color(c))
const ACT_DEEP = ['#6e6228', '#2c0710', '#1f0b03'].map((c) => new THREE.Color(c))

/** A tall cylinder of perfume that darkens and drops as the hours pass. */
const Vessel = () => {
  const shell = useMemo(() => block({ kind: 'round' }, { y: -1.75, w: 0.62, d: 0.62, h: 3.5, r: 0, foot: 0.08, shoulder: 0.04 }), [])
  const uniforms = useMemo(() => ({ uTime: { value: 0 }, uLevel: { value: 1 }, uLit: { value: ACT_LIQUID[0].clone() } }), [])
  const material = useMemo(() => {
    const m = new THREE.MeshPhysicalMaterial({ color: '#6e6228', roughness: 0.05, clearcoat: 1, envMapIntensity: 0.6, side: THREE.DoubleSide })
    m.onBeforeCompile = (s) => {
      Object.assign(s.uniforms, uniforms)
      s.vertexShader = s.vertexShader
        .replace('#include <common>', '#include <common>\nuniform float uTime, uLevel;\nvarying vec3 vL;')
        .replace('#include <begin_vertex>', `vec3 transformed = position;
          float up = position.y;
          transformed.y = up * uLevel + (sin(uTime * 0.7 + position.x * 3.2) * 0.035 + sin(uTime * 0.53 + position.z * 4.1) * 0.025) * smoothstep(0.7, 1.0, up / 2.9);
          vL = transformed;`)
      s.fragmentShader = s.fragmentShader
        .replace('#include <common>', '#include <common>\nuniform float uTime;\nuniform vec3 uLit;\nvarying vec3 vL;')
        .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
          float edge = pow(1.0 - abs(dot(normalize(normal), normalize(vViewPosition))), 1.5);
          float swirl = sin(vL.y * 3.0 + sin(vL.x * 4.0 + uTime * 0.35) * 1.3 + uTime * 0.25) * 0.5 + 0.5;
          totalEmissiveRadiance += uLit * (0.12 + edge * 0.7 + swirl * 0.16 + smoothstep(1.2, 0.0, vL.y) * 0.35);`)
    }
    return m
  }, [uniforms])
  const fill = useMemo(() => {
    const g = new THREE.CylinderGeometry(0.53, 0.53, 2.9, 64, 40)
    g.translate(0, 1.45, 0)
    return g
  }, [])
  useFrame(({ clock }) => {
    if (!stages.notes.visible) return
    const f = actPosition(stages.notes.progress)
    const i = Math.min(1, Math.floor(f))
    uniforms.uTime.value = still ? 0 : clock.elapsedTime
    uniforms.uLevel.value = lerp(1, 0.4, f / 2)
    uniforms.uLit.value.lerpColors(ACT_LIQUID[i], ACT_LIQUID[i + 1], f - i)
    material.color.lerpColors(ACT_DEEP[i], ACT_DEEP[i + 1], f - i)
  })
  return (
    <group>
      <mesh geometry={fill} material={material} position-y={-1.52} />
      <mesh geometry={shell} material={glass('#f6e8d4', 0.35)} />
    </group>
  )
}

const Threads = ({ count = 44 }) => {
  const { geometries, material } = useSaffron()
  const group = useRef<THREE.Group>(null!)
  const items = useMemo(() => {
    const random = seeded(8)
    return Array.from({ length: count }, () => ({
      g: Math.floor(random() * 5), x: (random() - 0.5) * 3.6, y: random() * 5, z: (random() - 0.35) * 2.6,
      fall: 0.05 + random() * 0.07, spin: 0.1 + random() * 0.25, s: 0.45 + random() * 0.45, r: random() * 6.28,
    }))
  }, [count])
  useFrame(({ clock }) => {
    if (!group.current.parent?.visible) return
    const t = still ? 0 : clock.elapsedTime
    group.current.children.forEach((child, i) => {
      const it = items[i]
      // Falls with the beam, recycled above frame.
      child.position.set(it.x + Math.sin(t * 0.3 + it.r) * 0.12, 2.5 - ((it.y + t * it.fall) % 5), it.z)
      child.rotation.set(it.r + t * it.spin, it.r * 2, it.r * 0.5 + Math.sin(t * it.spin) * 0.5)
    })
  })
  return <group ref={group}>{items.map((it, i) => <mesh key={i} geometry={geometries[it.g]} material={material} scale={it.s} />)}</group>
}

const Notes = () => {
  const acts = useRef<(THREE.Group | null)[]>([])
  const peel = useRef<THREE.Group>(null!)
  const fruit = useRef<THREE.Group>(null!)
  const base = useRef<THREE.Group>(null!)
  const fit = useFit(3.4)
  const portrait = usePortrait()
  useFrame(({ clock }) => {
    if (!stages.notes.visible) return
    const f = actPosition(stages.notes.progress)
    const t = still ? 0 : clock.elapsedTime
    acts.current.forEach((act, i) => {
      if (!act) return
      const away = f - i
      act.visible = Math.abs(away) < 0.96
      // Light notes lift away; the next, heavier act arrives from below.
      act.position.y = away * 4.2
      act.position.z = -Math.abs(away) * 1.2
    })
    peel.current.rotation.y = t * 0.16 + f * 2
    fruit.current.rotation.y = -t * 0.1 + f
    base.current.rotation.y = Math.sin(t * 0.12) * 0.15 + (f - 2) * 0.9
  })
  return (
    <Set id="notes">
      <group scale={fit * (portrait ? 0.62 : 1)} position={[0, portrait ? 1.1 : 0, 0]}>
        <Vessel />
        <group ref={(g) => { acts.current[0] = g }}>
          <group ref={peel} position={[1.12, 0.62, 0.4]}><PeelSpiral scale={0.95} rotation-z={0.25} /></group>
          <group ref={fruit} position={[0.78, -1.18, 1]}><Bergamot scale={1.02} rotation={[0.4, 0.6, 0.3]} /></group>
          <Bergamot scale={0.78} position={[-0.86, -1.38, 0.2]} rotation={[1.2, 0, 0.8]} />
        </group>
        <group ref={(g) => { acts.current[1] = g }} visible={false}><Threads count={quality.high ? 44 : 24} /></group>
        <group ref={(g) => { acts.current[2] = g }} visible={false}>
          <group ref={base}>
            <OudWood scale={1.55} position={[-0.72, -1.5, 0.55]} rotation={[0.35, 0.6, 0.1]} />
            <AmberResin scale={0.78} position={[1.02, -1.35, 0.75]} />
            <AmberResin seed={4} scale={0.42} position={[1.6, -1.55, 0.2]} />
          </group>
        </group>
      </group>
    </Set>
  )
}

const Grooming = () => {
  const can = useRef<THREE.Group>(null!)
  const pressed = useRef(false)
  const fit = useFit(2.6)
  const portrait = usePortrait()
  useFrame(({ clock }) => {
    if (!stages.grooming.visible) return
    const { progress: p, offset } = stages.grooming
    const rise = smoothstep(p, 0, 0.42)
    const settle = smoothstep(p, 0.72, 1)
    can.current.position.y = lerp(-3.4, 0, rise)
    can.current.position.z = lerp(0, 0.5, rise) - settle * 0.7
    // It arrives turned away, comes round to its name, then aims past the camera.
    can.current.rotation.y = lerp(-2.6, 0.62, rise) - settle * 0.85 + (still ? 0 : Math.sin(clock.elapsedTime * 0.4) * 0.03)
    if (p > 0.45 && !pressed.current && Math.abs(offset) < 0.1) {
      pressed.current = true
      if (!still) spray.at = clock.elapsedTime
    }
    if (p < 0.2) pressed.current = false
  })
  return (
    <Set id="grooming">
      <group scale={fit * (portrait ? 0.68 : 1.08)} position={[0, portrait ? 0.8 : -0.24, 0]}>
        <group ref={can}>
          <BodySpray />
          <Mist position={[NOZZLE[0], NOZZLE[1], 0.26]} rotation-x={0.2} />
        </group>
      </group>
    </Set>
  )
}

const Discovery = () => {
  const hinge = useRef<THREE.Group>(null)
  const minis = useRef<THREE.Group>(null)
  const box = useRef<THREE.Group>(null!)
  const width = useThree((s) => s.viewport.width)
  const portrait = usePortrait()
  useFrame(({ clock }, dt) => {
    if (!stages.discovery.visible) return
    const p = stages.discovery.progress
    const open = smoothstep(p, 0.08, 0.62)
    if (hinge.current) hinge.current.rotation.x = -1.83 * open
    minis.current?.children.forEach((mini, i) => {
      const lift = smoothstep(p, 0.42 + i * 0.045, 0.66 + i * 0.045)
      const bottle = mini.children[2]
      bottle.position.y = lift * 0.26
      bottle.rotation.x = -Math.PI / 2 + lift * 0.24
    })
    const sway = still ? 0 : Math.sin(clock.elapsedTime * 0.3) * 0.02
    box.current.rotation.x = damp(box.current.rotation.x, lerp(0.95, 0.72, open), 6, dt)
    box.current.rotation.y = lerp(-0.62, -0.3, clamp(p, 0, 1)) + sway
  })
  const scale = portrait ? Math.min(0.62, width / 5.4) : Math.min(0.92, width / 11)
  return (
    <Set id="discovery">
      <group position={portrait ? [0, 0.75, 0] : [width * 0.205, -0.95, 0]} scale={scale}>
        <group ref={box}><DiscoveryBox ref={hinge} minis={minis} /></group>
      </group>
    </Set>
  )
}

const Finale = () => {
  const bottle = useRef<THREE.Group>(null!)
  const fit = useFit(2.9)
  useFrame(({ clock }) => {
    if (!stages.finale.visible) return
    const rise = smoothstep(stages.finale.progress, 0, 0.8)
    const t = still ? 0 : clock.elapsedTime
    bottle.current.position.y = lerp(-3.6, 0.2, rise) + Math.sin(t * 0.6) * 0.025
    bottle.current.rotation.y = lerp(1.1, -0.3, rise) + Math.sin(t * 0.35) * 0.05
  })
  return <Set id="finale"><group scale={fit * 1.1}><group ref={bottle}><Bottle id="signature" /></group></group></Set>
}

export const Sets = () => (
  <>
    <Hero />
    <Collection />
    <Notes />
    <Grooming />
    <Discovery />
    <Finale />
  </>
)
