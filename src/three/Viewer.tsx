import { Canvas, useFrame } from '@react-three/fiber'
import { Suspense, useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import { BOTTLES } from './bottleSpecs'
import { Model } from './Model'
import { quality, reducedMotion } from './quality'
import { StudioLight } from './Studio3D'

/** Drag, or use the arrow keys, to turn the product. It keeps a little momentum and never spins by itself. */
const Turntable = ({ id, drag }: { id: string; drag: React.RefObject<{ target: number; tilt: number }> }) => {
  const ref = useRef<THREE.Group>(null!)
  useFrame((_, dt) => {
    const k = Math.min(dt, 0.05)
    ref.current.rotation.y = THREE.MathUtils.damp(ref.current.rotation.y, drag.current.target, 5, k)
    ref.current.rotation.x = THREE.MathUtils.damp(ref.current.rotation.x, drag.current.tilt, 5, k)
  })
  const box = id === 'discovery-set'
  return <group ref={ref} rotation-y={reducedMotion() ? -0.35 : -1.5} scale={box ? 0.72 : BOTTLES[id] ? 1.12 : 0.98} position-y={box ? -0.5 : 0}><Model id={id} /></group>
}

export default function Viewer({ id }: { id: string }) {
  const [live, setLive] = useState(false)
  const box = id === 'discovery-set'
  const drag = useRef({ target: -0.35, tilt: box ? 0.62 : 0.04 })
  const last = useRef<[number, number] | null>(null)
  const surface = useRef<HTMLDivElement>(null)
  const turn = (dx: number, dy: number) => {
    drag.current.target += dx
    drag.current.tilt = THREE.MathUtils.clamp(drag.current.tilt + dy, box ? 0.25 : -0.25, box ? 1.1 : 0.5)
  }
  useEffect(() => { surface.current?.closest('.detail-view')?.classList.toggle('is-live', live) }, [live])
  return (
    <div
      ref={surface} className="viewer" tabIndex={0} role="application" aria-label="Product viewer. Use the left and right arrow keys to turn the product."
      onPointerDown={(e) => { last.current = [e.clientX, e.clientY]; e.currentTarget.setPointerCapture(e.pointerId) }}
      onPointerMove={(e) => {
        if (!last.current) return
        turn((e.clientX - last.current[0]) * 0.011, (e.clientY - last.current[1]) * 0.004)
        last.current = [e.clientX, e.clientY]
      }}
      onPointerUp={() => { last.current = null }} onPointerCancel={() => { last.current = null }}
      onKeyDown={(e) => {
        if (e.key === 'ArrowLeft') turn(-0.35, 0)
        else if (e.key === 'ArrowRight') turn(0.35, 0)
        else return
        e.preventDefault()
      }}
    >
      <Canvas dpr={[1, quality.maxDpr]} camera={{ position: [0, 0, 10], fov: 26 }} gl={{ antialias: true, alpha: true }}>
        <Tone />
        <StudioLight />
        <Suspense><Turntable id={id} drag={drag} /><Live onLive={() => setLive(true)} /></Suspense>
      </Canvas>
      <p className="viewer-hint">Drag to turn</p>
    </div>
  )
}

/** Glass has to refract something, so the set takes its colour from the panel behind it. */
const Tone = () => {
  const [color] = useState(() => getComputedStyle(document.querySelector('.detail')!).getPropertyValue('--tone').trim())
  return <color attach="background" args={[color]} />
}

const Live = ({ onLive }: { onLive: () => void }) => {
  const frames = useRef(0)
  useFrame(() => { if (++frames.current === 3) onLive() })
  return null
}
