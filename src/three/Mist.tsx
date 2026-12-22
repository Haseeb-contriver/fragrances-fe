import { useFrame } from '@react-three/fiber'
import { useMemo } from 'react'
import * as THREE from 'three'
import { quality } from './quality'
import { spray } from './stage'

const LIFE = 2.6
const BURST = 1.15

/**
 * Aerosol, solved in closed form on the GPU. Each droplet leaves the nozzle fast, loses speed to drag
 * within a hand's width, then hangs, spreads and sinks. Position depends only on age, so a burst can
 * be replayed or scrubbed with no simulation state.
 */
export const Mist = (props: Omit<React.ComponentProps<'points'>, 'id'>) => {
  const { geometry, material } = useMemo(() => {
    const n = quality.mist
    const seeds = new Float32Array(n * 4)
    for (let i = 0; i < seeds.length; i++) seeds[i] = Math.random()
    const geometry = new THREE.BufferGeometry()
    geometry.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3))
    geometry.setAttribute('seed', new THREE.BufferAttribute(seeds, 4))
    const material = new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false,
      uniforms: { uSince: { value: 100 }, uScale: { value: 1 } },
      vertexShader: /* glsl */ `
        attribute vec4 seed;
        uniform float uSince, uScale;
        varying float vAlpha;
        varying float vFine;
        void main() {
          float born = seed.x * ${BURST.toFixed(2)};
          float age = uSince - born;
          float life = ${LIFE.toFixed(2)} * (0.55 + seed.w * 0.45);
          float t = clamp(age / life, 0.0, 1.0);
          vFine = step(0.62, fract(seed.w * 7.3));
          float angle = seed.y * 6.2832;
          float spread = sqrt(seed.z) * 0.25;
          vec3 dir = normalize(vec3(cos(angle) * spread, sin(angle) * spread + 0.02, 1.0));
          float speed = mix(5.2, 7.4, fract(seed.z * 13.7));
          float drag = mix(2.3, 3.4, vFine);
          vec3 p = dir * speed * (1.0 - exp(-drag * max(age, 0.0))) / drag;
          p.y -= 0.09 * age * age;
          p.x += sin(age * 1.4 + seed.y * 20.0) * 0.09 * age;
          p.y += cos(age * 1.1 + seed.z * 20.0) * 0.05 * age;
          vec4 mv = modelViewMatrix * vec4(p, 1.0);
          gl_Position = projectionMatrix * mv;
          float size = mix(0.1 + 1.05 * pow(t, 0.6), 0.022, vFine);
          gl_PointSize = size * uScale / -mv.z;
          vAlpha = step(0.0, age) * step(age, life) * smoothstep(0.0, 0.05, t) * pow(1.0 - t, 1.7);
          if (vAlpha <= 0.0) gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
        }`,
      fragmentShader: /* glsl */ `
        varying float vAlpha;
        varying float vFine;
        void main() {
          float d = length(gl_PointCoord - 0.5) * 2.0;
          float soft = exp(-d * d * 3.5) * smoothstep(1.0, 0.7, d);
          vec3 color = mix(vec3(0.95, 0.88, 0.78), vec3(1.0, 0.96, 0.88), vFine);
          gl_FragColor = vec4(color, soft * vAlpha * mix(0.042, 0.6, vFine));
        }`,
    })
    return { geometry, material }
  }, [])
  useFrame(({ clock, size, gl }) => {
    material.uniforms.uSince.value = (spray.now = clock.elapsedTime) - spray.at
    material.uniforms.uScale.value = (size.height * gl.getPixelRatio()) / (2 * Math.tan(THREE.MathUtils.degToRad(15)))
  })
  return <points geometry={geometry} material={material} frustumCulled={false} renderOrder={5} {...props} />
}
