const coarse = typeof matchMedia !== 'undefined' && matchMedia('(pointer: coarse)').matches
const small = typeof innerWidth !== 'undefined' && innerWidth < 768

/** Phones get single-sided glass, a lower pixel ratio and fewer mist sprites. */
export const quality = {
  high: !(coarse || small || (navigator.hardwareConcurrency ?? 8) < 4),
  maxDpr: coarse || small ? 1.5 : 1.75,
  mist: coarse || small ? 220 : 520,
}

export const reducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches

export const webglAvailable = (() => {
  try {
    return !!document.createElement('canvas').getContext('webgl2')
  } catch {
    return false
  }
})()
