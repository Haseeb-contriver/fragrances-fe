import { useEffect, useRef } from 'react'

// Kept free of three.js imports: the DOM sections use this module and must not pull the 3D engine into the first chunk.
const clamp01 = (n: number) => Math.min(1, Math.max(0, n))

/**
 * The page has one WebGL canvas, fixed behind the document. A "stage" is a tall section with a
 * sticky frame; its 3D set follows that frame, so sets scroll, pin and leave exactly like DOM.
 * Positions are measured on layout and derived from scrollY, so no frame reads layout.
 */
export type StageId = 'hero' | 'collection' | 'notes' | 'grooming' | 'statement' | 'finder' | 'discovery' | 'finale'
export type Stage = { top: number; height: number; frame: number; progress: number; offset: number; distance: number; visible: boolean }

const elements = new Map<StageId, HTMLElement>()
export const stages = Object.fromEntries(
  (['hero', 'collection', 'notes', 'grooming', 'statement', 'finder', 'discovery', 'finale'] as const).map((id) => [
    id, { top: 1e9, height: 1, frame: 1, progress: 0, offset: 1e9, distance: 1e9, visible: false },
  ]),
) as Record<StageId, Stage>

const measure = () => {
  for (const [id, el] of elements) {
    const rect = el.getBoundingClientRect()
    stages[id].top = rect.top + scrollY
    stages[id].height = rect.height
    stages[id].frame = (el.firstElementChild as HTMLElement).offsetHeight
  }
  updateStages()
}

export const updateStages = () => {
  const vh = innerHeight
  for (const s of Object.values(stages)) {
    const y = s.top - scrollY
    const travel = Math.max(1, s.height - s.frame)
    const frameTop = y > 0 ? y : -y > travel ? y + travel : 0
    s.progress = clamp01(-y / travel)
    s.offset = (frameTop + s.frame / 2 - vh / 2) / vh
    // Measured to the frame's edges, because on phones the finder is taller than the screen.
    s.distance = Math.max(0, frameTop - vh / 2, vh / 2 - frameTop - s.frame) / vh
    s.visible = frameTop < vh && frameTop + s.frame > 0
  }
}

export const anyStageVisible = () => Object.values(stages).some((s) => s.visible)

let observer: ResizeObserver | undefined

export const useStage = <T extends HTMLElement = HTMLElement>(id: StageId) => {
  const ref = useRef<T>(null)
  useEffect(() => {
    elements.set(id, ref.current!)
    observer ??= new ResizeObserver(measure)
    observer.observe(document.body)
    measure()
    return () => { elements.delete(id) }
  }, [id])
  return ref
}

/** Turns even scroll into hold, move, hold, so each product gets a beat of stillness. */
export const dwell = (value: number, hold = 0.3) => {
  const i = Math.floor(value)
  const t = clamp01((value - i - hold) / (1 - 2 * hold))
  return i + t * t * t * (t * (t * 6 - 15) + 10)
}

export const COLLECTION_COUNT = 6
export const collectionPosition = (p: number) => dwell(p * (COLLECTION_COUNT - 1), 0.27)
export const actPosition = (p: number) => dwell(Math.min(p * 3, 2.9999) - 0.5 < 0 ? 0 : Math.min(p * 3 - 0.5, 2), 0.3)

/** The mood picked in the finder, which colours the backdrop behind it. */
export const finder = { mood: 'gentleman' }

/** Written by the intro timeline, read by the hero set. */
export const intro = { light: 0, drop: 0, turn: 0, sweep: 0 }
/** Canvas-clock time of the last press of the body-spray nozzle, and of the current frame. */
export const spray = { at: -100, now: 0 }
