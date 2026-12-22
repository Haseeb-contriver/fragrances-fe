import type { Section } from './loft'

export type CapKind = 'gold' | 'lacquer' | 'fluted' | 'knurled' | 'satin' | 'wood' | 'leather'

export type BottleSpec = {
  id: string
  name: string
  concentration: string
  section: Section
  /** Half-width, half-depth, height, corner radius of the glass. */
  w: number
  d: number
  h: number
  r: number
  shoulder: number
  /** Thickness of the solid glass foot. */
  base: number
  wall: number
  glass: string
  density: number
  deep: string
  lit: string
  glow: number
  cap: CapKind
  capW: number
  capD: number
  capH: number
  label: 'print' | 'plate' | 'band'
  foil?: string
}

const rect: Section = { kind: 'rect' }

export const BOTTLES: Record<string, BottleSpec> = {
  signature: {
    id: 'signature', name: '', concentration: 'EAU DE PARFUM', section: rect,
    w: 0.82, d: 0.38, h: 2.1, r: 0.11, shoulder: 0.13, base: 0.27, wall: 0.085,
    glass: '#c98a94', density: 0.7, deep: '#19060b', lit: '#9b1d38', glow: 1,
    cap: 'gold', capW: 0.44, capD: 0.31, capH: 0.74, label: 'print',
  },
  noir: {
    id: 'noir', name: 'NOIR', concentration: 'EAU DE PARFUM', section: rect,
    w: 0.7, d: 0.4, h: 2.2, r: 0.07, shoulder: 0.07, base: 0.3, wall: 0.08,
    glass: '#8d7f78', density: 1, deep: '#070403', lit: '#4a2a1c', glow: 0.75,
    cap: 'lacquer', capW: 0.5, capD: 0.33, capH: 0.7, label: 'plate',
  },
  oud: {
    id: 'oud', name: 'OUD', concentration: 'EXTRAIT DE PARFUM', section: { kind: 'flute', count: 26, depth: 0.045 },
    w: 0.76, d: 0.76, h: 1.72, r: 0, shoulder: 0.24, base: 0.24, wall: 0.1,
    glass: '#d79a5a', density: 0.8, deep: '#2b0d05', lit: '#b9501a', glow: 1,
    cap: 'fluted', capW: 0.42, capD: 0.42, capH: 0.86, label: 'band',
  },
  elixir: {
    id: 'elixir', name: 'ELIXIR', concentration: 'ELIXIR DE PARFUM', section: { kind: 'facet', cut: 0.24 },
    w: 0.78, d: 0.46, h: 1.9, r: 0, shoulder: 0.2, base: 0.3, wall: 0.1,
    glass: '#d0566c', density: 0.8, deep: '#2e060f', lit: '#b01c3a', glow: 1,
    cap: 'knurled', capW: 0.34, capD: 0.34, capH: 0.66, label: 'print',
  },
  absolute: {
    id: 'absolute', name: 'ABSOLUTE', concentration: 'EAU DE TOILETTE', section: { kind: 'round' },
    w: 0.58, d: 0.58, h: 2.25, r: 0, shoulder: 0.1, base: 0.26, wall: 0.08,
    glass: '#f3ead2', density: 0.5, deep: '#b89a5c', lit: '#e8c878', glow: 0.5,
    cap: 'satin', capW: 0.58, capD: 0.58, capH: 0.62, label: 'print', foil: '#3a241a',
  },
  vert: {
    id: 'vert', name: 'VERT', concentration: 'EAU DE PARFUM', section: rect,
    w: 0.8, d: 0.42, h: 1.9, r: 0.38, shoulder: 0.32, base: 0.25, wall: 0.085,
    glass: '#c4c5a0', density: 0.8, deep: '#23251a', lit: '#8a8c5c', glow: 0.7,
    cap: 'wood', capW: 0.36, capD: 0.36, capH: 0.72, label: 'print',
  },
  intense: {
    id: 'intense', name: 'INTENSE', concentration: 'EXTRAIT DE PARFUM', section: rect,
    w: 0.94, d: 0.4, h: 1.68, r: 0.09, shoulder: 0.08, base: 0.24, wall: 0.085,
    glass: '#c98f5b', density: 1, deep: '#1d0c05', lit: '#a4541c', glow: 0.95,
    cap: 'leather', capW: 0.62, capD: 0.33, capH: 0.66, label: 'plate',
  },
}

export const bottleHeight = (s: BottleSpec) => s.h + 0.1 + s.capH
