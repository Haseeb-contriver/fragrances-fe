import { PerformanceMonitor } from '@react-three/drei'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Suspense, useEffect, useMemo, useState } from 'react'
import * as THREE from 'three'
import { anyOverlay, useUI } from '../store/ui'
import { Backdrop } from './Backdrop'
import { DARK, lerpLook, lookFor, type Look } from './looks'
import { quality, reducedMotion } from './quality'
import { Sets } from './scenes/Sets'
import { anyStageVisible, intro, type StageId, stages, updateStages } from './stage'
import { StudioLight } from './Studio3D'
import { loadLabelFonts } from './textures'

const cloneLook = (l: Look): Look => ({ ...l, top: l.top.clone(), bottom: l.bottom.clone(), glow: l.glow.clone() })

/** Reads the page once per frame, then sets the environment every set is lit by. */
const Director = () => {
  const look = useMemo(() => cloneLook(DARK), [])
  const target = useMemo(() => cloneLook(DARK), [])
  const scene = useThree((s) => s.scene)
  useFrame(({ clock }, dt) => {
    updateStages()
    let active: StageId = 'hero'
    let best = 9
    for (const id of Object.keys(stages) as StageId[]) {
      const distance = stages[id].distance
      if (distance < best) { best = distance; active = id }
    }
    lerpLook(target, DARK, lookFor(active, stages[active].progress), active === 'hero' ? intro.light : 1)
    lerpLook(look, look, target, 1 - Math.exp(-5 * Math.min(dt, 0.1)))
    scene.environmentIntensity = look.light
    // Turning the light rather than the bottle is what makes highlights travel across glass.
    const drift = reducedMotion() ? 0 : Math.sin(clock.elapsedTime * 0.22) * 0.16
    scene.environmentRotation.y = drift + (active === 'hero' ? (1 - intro.sweep) * 2.4 + stages.hero.progress * 0.9 : active === 'discovery' ? 0.5 : stages[active].progress * 1.2)
  }, -2)
  return <Backdrop look={look} />
}

/** Compiles every shader before the curtain goes up, so no set stutters the first time it appears. */
const Ready = () => {
  const { gl, scene, camera } = useThree()
  useEffect(() => {
    let live = true
    const done = () => live && useUI.getState().setReady()
    gl.compileAsync(scene, camera).then(done, done)
    return () => { live = false }
  }, [gl, scene, camera])
  return null
}

export default function Experience() {
  const [fonts, setFonts] = useState(false)
  const [onStage, setOnStage] = useState(true)
  const [dpr, setDpr] = useState(Math.min(devicePixelRatio, quality.high ? 1.25 : 1.1))
  const covered = useUI((s) => s.product !== null || s.panel === 'checkout')
  const overlay = useUI(anyOverlay)
  // Drawing before shaders are linked forces the driver to finish them one by one on the main thread.
  const ready = useUI((s) => s.ready)

  useEffect(() => { void loadLabelFonts().finally(() => setFonts(true)) }, [])
  useEffect(() => {
    // Opaque editorial sections hide the canvas completely, so it stops drawing behind them.
    const check = () => { updateStages(); setOnStage(anyStageVisible() && !document.hidden) }
    addEventListener('scroll', check, { passive: true })
    addEventListener('resize', check)
    document.addEventListener('visibilitychange', check)
    return () => {
      removeEventListener('scroll', check)
      removeEventListener('resize', check)
      document.removeEventListener('visibilitychange', check)
    }
  }, [])

  if (!fonts) return null
  return (
    <div className="experience" aria-hidden="true">
      <Canvas
        dpr={dpr}
        frameloop={ready && onStage && !covered ? 'always' : 'never'}
        camera={{ position: [0, 0, 10], fov: 30, near: 1, far: 30 }}
        gl={{ antialias: true, alpha: false, powerPreference: 'high-performance' }}
        onCreated={({ gl }) => { gl.toneMapping = THREE.ACESFilmicToneMapping; gl.debug.checkShaderErrors = import.meta.env.DEV; gl.transmissionResolutionScale = quality.high ? 0.75 : 0.5 }}
        events={undefined}
      >
        <PerformanceMonitor
          factor={0.7}
          onChange={({ factor }) => !overlay && setDpr(Math.round(THREE.MathUtils.lerp(0.75, Math.min(devicePixelRatio, quality.maxDpr), factor) * 8) / 8)}
        />
        <Director />
        <StudioLight />
        <Suspense>
          <Sets />
          <Ready />
        </Suspense>
      </Canvas>
    </div>
  )
}
