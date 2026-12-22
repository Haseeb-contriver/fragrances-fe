import { Canvas, useThree } from '@react-three/fiber'
import { Suspense, useEffect, useState } from 'react'
import * as THREE from 'three'
import { Bottle } from '../three/Bottle'
import { BOTTLES } from '../three/bottleSpecs'
import { Model } from '../three/Model'
import { StudioLight } from '../three/Studio3D'
import { loadLabelFonts } from '../three/textures'
import { INGREDIENTS } from './ingredients'

/**
 * Offline photo studio. ?studio=<id>&w=&h=&bg=<hex|none>
 * Product shots are single frames; ingredient shots accumulate a lens for real depth of field.
 */
const q = new URLSearchParams(location.search)
const id = q.get('studio')!
const bg = q.get('bg') ?? 'none'

const Subject = () => {
  if (INGREDIENTS[id]) return INGREDIENTS[id].scene
  if (BOTTLES[id]) return <Bottle id={id} rotation-y={Number(q.get('ry') ?? -0.42)} />
  if (id === 'discovery-set')
    return <group rotation={[0.62, -0.32, 0]} position-y={-0.75} scale={0.92}><Model id={id} /></group>
  return <group rotation-y={-0.2}><Model id={id} /></group>
}

const Shutter = () => {
  const { gl, scene, camera, size } = useThree()
  useEffect(() => {
    let cancelled = false
    const shoot = async () => {
      await new Promise((r) => setTimeout(r, 1800))
      if (cancelled) return
      const lens = INGREDIENTS[id]?.lens
      if (!lens) {
        gl.render(scene, camera)
      } else {
        await accumulate(gl, scene, camera as THREE.PerspectiveCamera, size, lens)
      }
      document.title = 'shot'
    }
    void shoot()
    return () => { cancelled = true }
  }, [gl, scene, camera, size])
  return null
}

/** Averages many renders from points across a lens, all aimed at one focal plane. */
const accumulate = async (gl: THREE.WebGLRenderer, scene: THREE.Scene, camera: THREE.PerspectiveCamera, size: { width: number; height: number }, lens: { focus: number; aperture: number }) => {
  const N = 48
  const canvas = document.createElement('canvas')
  canvas.width = size.width
  canvas.height = size.height
  canvas.style.cssText = 'position:fixed;inset:0;z-index:9'
  const g = canvas.getContext('2d', { willReadFrequently: true })!
  const sum = new Float32Array(size.width * size.height * 4)
  const origin = camera.position.clone()
  const h = 2 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * lens.focus
  const w = h * camera.aspect
  for (let i = 0; i < N; i++) {
    const r = Math.sqrt((i + 0.5) / N) * lens.aperture
    const a = i * 2.399963
    const dx = Math.cos(a) * r
    const dy = Math.sin(a) * r
    camera.position.set(origin.x + dx, origin.y + dy, origin.z)
    camera.setViewOffset(size.width, size.height, (-dx / w) * size.width, (dy / h) * size.height, size.width, size.height)
    gl.render(scene, camera)
    g.drawImage(gl.domElement, 0, 0, size.width, size.height)
    const data = g.getImageData(0, 0, size.width, size.height).data
    for (let p = 0; p < data.length; p++) sum[p] += (data[p] / 255) ** 2.2
  }
  const out = g.createImageData(size.width, size.height)
  for (let p = 0; p < sum.length; p++) out.data[p] = (sum[p] / N) ** (1 / 2.2) * 255
  g.putImageData(out, 0, 0)
  document.body.append(canvas)
}

export default function Studio() {
  const [ready, setReady] = useState(false)
  useEffect(() => { void loadLabelFonts().then(() => setReady(true)) }, [])
  if (!ready) return null
  return (
    <div style={{ position: 'fixed', inset: 0, background: bg === 'none' ? 'transparent' : `#${bg}` }}>
      <Canvas shadows dpr={1} frameloop="demand" gl={{ alpha: true, antialias: true, preserveDrawingBuffer: true }} camera={{ position: [0, 0, 10], fov: Number(q.get('fov') ?? 22) }}>
        {bg !== 'none' && <color attach="background" args={[`#${bg}`]} />}
        <StudioLight />
        <Suspense>
          <Subject />
          <Shutter />
        </Suspense>
      </Canvas>
    </div>
  )
}
