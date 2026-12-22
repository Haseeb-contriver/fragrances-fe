import { useFrame } from '@react-three/fiber'
import { useMemo } from 'react'
import * as THREE from 'three'
import type { Look } from './looks'

const fragment = /* glsl */ `
uniform vec3 uTop, uBottom, uGlow;
uniform vec4 uShape; // glow x, glow y, size, beam
uniform float uMist, uTime, uAspect;
varying vec2 vUv;

float hash(vec2 p) {
  vec3 q = fract(vec3(p.xyx) * 0.1031);
  q += dot(q, q.yzx + 33.33);
  return fract((q.x + q.y) * q.z);
}
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
}
float smoke(vec2 p) {
  float v = 0.0, a = 0.5;
  for (int i = 0; i < 4; i++) { v += a * noise(p); p = p * 2.03 + vec2(1.7, 9.2); a *= 0.5; }
  return v;
}

void main() {
  vec2 p = (vUv - 0.5) * vec2(uAspect, 1.0);
  vec3 color = mix(uBottom, uTop, smoothstep(0.0, 1.0, vUv.y));

  // Pool of light behind the product.
  float d = length((p - uShape.xy) * vec2(1.0, 0.85));
  float pool = exp(-d * d / (uShape.z * uShape.z * 0.5));
  color = mix(color, uGlow, pool * 0.75);

  // A single key beam falling from above frame, softening as it drops.
  float fall = 0.62 - p.y;
  float axis = p.x - uShape.x + fall * 0.24 - 0.13;
  float beam = exp(-pow(axis / (0.05 + fall * 0.2), 2.0)) * smoothstep(1.35, 0.0, fall);

  // Mist sits low and behind, lit only where there is light.
  vec2 q = p * vec2(1.5, 2.2);
  float drift = smoke(q + vec2(uTime * 0.025, -uTime * 0.012));
  float mist = smoke(q * 1.2 + drift * 1.7 + vec2(-uTime * 0.02, uTime * 0.018));
  mist = smoothstep(0.35, 0.85, mist) * smoothstep(0.55, -0.45, p.y + 0.05);
  color += uGlow * beam * uShape.w * (0.35 + mist * 0.5);
  color = mix(color, uGlow * 1.15, mist * uMist * (0.22 + pool * 0.45));

  color *= 1.0 - 0.38 * smoothstep(0.45, 1.15, length(p * vec2(0.72, 0.9)));
  color += (hash(gl_FragCoord.xy + fract(uTime) * 61.0) - 0.5) * 0.007;
  gl_FragColor = vec4(max(color, 0.0), 1.0);
  #include <colorspace_fragment>
}`

export const Backdrop = ({ look }: { look: Look }) => {
  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        depthTest: false, depthWrite: false, toneMapped: false, fragmentShader: fragment,
        vertexShader: 'varying vec2 vUv; void main() { vUv = position.xy * 0.5 + 0.5; gl_Position = vec4(position.xy, 1.0, 1.0); }',
        uniforms: {
          uTop: { value: look.top }, uBottom: { value: look.bottom }, uGlow: { value: look.glow },
          uShape: { value: new THREE.Vector4() }, uMist: { value: 0 }, uTime: { value: 0 }, uAspect: { value: 1 },
        },
      }),
    [look],
  )
  useFrame(({ clock, size }) => {
    const u = material.uniforms
    u.uShape.value.set(look.x, look.y, look.size, look.beam)
    u.uMist.value = look.mist
    u.uTime.value = clock.elapsedTime
    u.uAspect.value = size.width / size.height
  })
  return (
    <mesh frustumCulled={false} renderOrder={-10} material={material}>
      <planeGeometry args={[2, 2]} />
    </mesh>
  )
}
