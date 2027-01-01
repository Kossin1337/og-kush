import type { Material, WebGLProgramParametersWithUniforms } from 'three'
import type { NuggetConfig } from './nuggetConfig'

/** 0 is a bare stem, 1 the finished bud. Every material of one bud shares the same object. */
export interface Growth {
  readonly value: number
}

export type Part = 'core' | 'calyx' | 'leaf' | 'pistil' | 'trichome'

/** When a part starts to open, and how long it takes, as shares of the whole growth: body first, then hairs, frost last. */
const TIMING: Record<Part, readonly [start: number, span: number]> = {
  core: [0, 0.3],
  calyx: [0.02, 0.36],
  leaf: [0.1, 0.34],
  pistil: [0.32, 0.26],
  trichome: [0.4, 0.14],
}

/** Opens from the stem upwards and swings a little past its full size. Needs instanceMatrix, so only for vertex shaders. */
export const sproutHead = (shape: NuggetConfig['shape']): string => /* glsl */ `
uniform float uGrow;
float sprout(float start, float span) {
  if (uGrow >= 1.) return 1.;
  vec3 root = instanceMatrix[3].xyz;
  float up = clamp(root.y / ${shape.height.toFixed(2)} + .5, 0., 1.);
  float late = fract(sin(dot(root, vec3(12.9898, 78.233, 37.719))) * 43758.5453);
  float t = clamp((uGrow - start - up * .34 - late * .06) / span, 0., 1.) - 1.;
  return 1. + 2.3 * t * t * t + 1.3 * t * t;
}
`

export const sproutCall = (part: Part): string => `sprout(${TIMING[part].map((n) => n.toFixed(2)).join(', ')})`

/** For plain materials that have no shader changes of their own. */
export function growing<M extends Material>(material: M, part: Part, growth: Growth, shape: NuggetConfig['shape']): M {
  material.onBeforeCompile = (shader: WebGLProgramParametersWithUniforms) => {
    shader.uniforms.uGrow = growth
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', `#include <common>\n${sproutHead(shape)}`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>\ntransformed *= ${sproutCall(part)};`)
  }
  material.customProgramCacheKey = () => `nugget-grow-${part}`
  return material
}
