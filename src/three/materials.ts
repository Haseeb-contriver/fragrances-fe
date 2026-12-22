import * as THREE from 'three'
import { brushedTexture, fileTexture, grainTexture } from './textures'
import { quality } from './quality'

const cache = new Map<string, THREE.Material>()
const once = <T extends THREE.Material>(key: string, make: () => T): T => {
  let material = cache.get(key) as T | undefined
  if (!material) cache.set(key, (material = make()))
  return material
}

export const GOLD = '#c9a468'

export const metal = (color = GOLD, roughness = 0.24) =>
  once(`metal${color}${roughness}`, () => {
    const bumpMap = brushedTexture()
    return new THREE.MeshStandardMaterial({ color, metalness: 1, roughness, bumpMap, bumpScale: 0.12, envMapIntensity: 1.25 })
  })

export const lacquer = (color = '#0b0706') =>
  once(`lacquer${color}`, () =>
    new THREE.MeshPhysicalMaterial({ color, roughness: 0.32, clearcoat: 1, clearcoatRoughness: 0.06, envMapIntensity: 1.1 }))

export const matte = (color: string) =>
  once(`matte${color}`, () =>
    new THREE.MeshPhysicalMaterial({
      color, roughness: 0.52, metalness: 0.25, clearcoat: 0.25, clearcoatRoughness: 0.5,
      bumpMap: grainTexture(), bumpScale: 0.06,
    }))

export const leather = () =>
  once('leather', () =>
    new THREE.MeshStandardMaterial({
      map: fileTexture('brown_leather_diff', true, 2), normalMap: fileTexture('brown_leather_nor', false, 2),
      color: '#a9806c', roughness: 0.55, normalScale: new THREE.Vector2(1.6, 1.6),
    }))

export const wood = () =>
  once('wood', () =>
    new THREE.MeshPhysicalMaterial({
      map: fileTexture('rosewood_veneer1_diff', true, 1), normalMap: fileTexture('rosewood_veneer1_nor', false, 1),
      color: '#8d7664', roughness: 0.42, clearcoat: 0.5, clearcoatRoughness: 0.35,
    }))

export const glass = (tint: string, density = 1) =>
  once(`glass${tint}${density}`, () => {
    const material = new THREE.MeshPhysicalMaterial({
      color: '#ffffff', roughness: 0.015, metalness: 0, transmission: 1, ior: 1.5,
      thickness: 0.55, attenuationColor: new THREE.Color(tint), attenuationDistance: 1.1 / density,
      specularIntensity: 1, envMapIntensity: 1.5,
    })
    material.side = quality.high ? THREE.DoubleSide : THREE.FrontSide
    return material
  })

/**
 * Perfume seen through thick glass is bright where the path is short and near-black where it is deep.
 * Real volumetrics are out of budget, so depth is approximated from the view angle and height.
 */
export const liquid = (deep: string, lit: string, glow = 1) =>
  once(`liquid${deep}${lit}${glow}`, () => {
    const material = new THREE.MeshPhysicalMaterial({ color: deep, roughness: 0.06, envMapIntensity: 0.55, clearcoat: 1, clearcoatRoughness: 0 })
    material.onBeforeCompile = (shader) => {
      shader.uniforms.uLit = { value: new THREE.Color(lit) }
      shader.uniforms.uGlow = { value: glow }
      shader.vertexShader = shader.vertexShader
        .replace('#include <common>', '#include <common>\nvarying vec3 vLocal;')
        .replace('#include <begin_vertex>', '#include <begin_vertex>\nvLocal = position;')
      shader.fragmentShader = shader.fragmentShader
        .replace('#include <common>', '#include <common>\nvarying vec3 vLocal;\nuniform vec3 uLit;\nuniform float uGlow;')
        .replace(
          '#include <emissivemap_fragment>',
          `#include <emissivemap_fragment>
          float facing = abs(dot(normalize(normal), normalize(vViewPosition)));
          float rim = pow(1.0 - facing, 1.6);
          float base = smoothstep(1.5, 0.05, vLocal.y);
          float pool = exp(-pow(vLocal.x * 1.7 - 0.45, 2.0) * 3.0);
          totalEmissiveRadiance += uLit * uGlow * (0.04 + rim * 0.7 + base * base * (0.18 + pool * 0.55));`,
        )
    }
    material.customProgramCacheKey = () => 'velmora-liquid'
    return material
  })

export const foil = (map: THREE.Texture, color = '#d9b777') =>
  once(`foil${map.uuid}${color}`, () =>
    new THREE.MeshStandardMaterial({
      color, metalness: 0.85, roughness: 0.34, alphaMap: map, transparent: true, depthWrite: false,
      polygonOffset: true, polygonOffsetFactor: -2, envMapIntensity: 1.5, emissive: color, emissiveIntensity: 0.12,
    }))
