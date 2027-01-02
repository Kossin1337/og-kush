import { Color, DoubleSide, MeshStandardMaterial, type Vector3, type WebGLProgramParametersWithUniforms } from 'three'
import type { NuggetConfig } from './nuggetConfig'
import { type Growth, sproutCall, sproutHead } from './nuggetGrowth'

/** Smooth 3D noise and a hashed dot pattern, both in object space so they turn with the bud. */
const NOISE = /* glsl */ `
float nHash(vec3 p){ p = fract(p * vec3(.1031, .1030, .0973)); p += dot(p, p.yxz + 33.33); return fract((p.x + p.y) * p.z); }
float nNoise(vec3 p){
  vec3 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
  return mix(
    mix(mix(nHash(i), nHash(i + vec3(1,0,0)), f.x), mix(nHash(i + vec3(0,1,0)), nHash(i + vec3(1,1,0)), f.x), f.y),
    mix(mix(nHash(i + vec3(0,0,1)), nHash(i + vec3(1,0,1)), f.x), mix(nHash(i + vec3(0,1,1)), nHash(i + vec3(1,1,1)), f.x), f.y), f.z);
}
float nDots(vec3 p, float radius){
  vec3 i = floor(p); vec3 f = fract(p) - .5;
  vec3 o = vec3(nHash(i + 7.), nHash(i + 19.), nHash(i + 31.)) - .5;
  float d = length(f - o * .5);
  return 1. - smoothstep(radius * .55, radius, d);
}
`

type Uniforms = Record<string, { value: number | Color | Vector3 } | Growth>

interface Patch {
  uniforms: Uniforms
  vertexHead: string
  vertexBody: string
  /** Runs after the view position is known; may change mvPosition. */
  vertexView?: string
  fragmentHead: string
  /** Runs after the base colour is known; may change diffuseColor. */
  color: string
  /** Runs after lighting; may change outgoingLight. */
  finish: string
}

function patch(material: MeshStandardMaterial, key: string, p: Patch): MeshStandardMaterial {
  material.onBeforeCompile = (shader: WebGLProgramParametersWithUniforms) => {
    Object.assign(shader.uniforms, p.uniforms)
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', `#include <common>\n${p.vertexHead}`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>\n${p.vertexBody}`)
      .replace('#include <project_vertex>', `#include <project_vertex>\n${p.vertexView ?? ''}`)
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', `#include <common>\n${NOISE}\n${p.fragmentHead}`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>\n${p.color}`)
      .replace('#include <opaque_fragment>', `${p.finish}\n#include <opaque_fragment>`)
  }
  material.customProgramCacheKey = () => key
  return material
}

const SKIN_VERTEX_HEAD = /* glsl */ `
attribute vec2 aShade; attribute vec2 aTint;
varying vec2 vShade; varying vec2 vTint; varying vec2 vUvw; varying vec3 vObj;
`
const skinVertexBody = (part: 'calyx' | 'leaf') => /* glsl */ `
vShade = aShade; vTint = aTint; vUvw = uv;
vObj = (instanceMatrix * vec4(transformed, 1.)).xyz;
transformed *= ${sproutCall(part)};
`
const SKIN_FRAGMENT_HEAD = /* glsl */ `
varying vec2 vShade; varying vec2 vTint; varying vec2 vUvw; varying vec3 vObj;
uniform vec3 uDeep, uMid, uFresh, uPurple, uFrost;
uniform float uFrostAmount, uEdgeFrost, uTranslucency;
`

/** Frost that both calyxes and leaves share. Expects shade (0..1) and facing to be set. */
const FROST = /* glsl */ `
float facing = saturate(dot(normal, normalize(vViewPosition)));
float edge = pow(1. - facing, 3.);
float dust = nNoise(vObj * 95.) * .6 + nNoise(vObj * 210.) * .4;
float dots = max(nDots(vObj * 62., .3), nDots(vObj * 91. + 5., .28));
float pixel = length(fwidth(vObj)) * 62.;
dots = mix(dots, .16, smoothstep(.45, 1.3, pixel));
float frost = uFrostAmount * (dots * .8 + smoothstep(.4, .75, dust) * .42) * (.35 + .65 * shade) * (.55 + .7 * vUvw.y);
frost = max(frost, uEdgeFrost * edge * (.5 + .5 * dust) * shade);
`

function skinUniforms(cfg: NuggetConfig, growth: Growth, deep: string, mid: string, fresh: string, purple: string): Uniforms {
  return {
    uGrow: growth,
    uDeep: { value: new Color(deep) },
    uMid: { value: new Color(mid) },
    uFresh: { value: new Color(fresh) },
    uPurple: { value: new Color(purple) },
    uFrost: { value: new Color(cfg.colors.frost) },
    uFrostAmount: { value: cfg.surface.frost },
    uEdgeFrost: { value: cfg.surface.edgeFrost },
    uTranslucency: { value: cfg.surface.translucency },
  }
}

/** The last step of a calyx's own colour. Paint goes on right before it. */
const SKIN_TONE = 'skin *= (.8 + .4 * vTint.x) * (1. - .22 * veins);'

export function createCalyxMaterial(cfg: NuggetConfig, growth: Growth): MeshStandardMaterial {
  const c = cfg.colors
  return patch(new MeshStandardMaterial({ roughness: cfg.surface.roughness }), 'nugget-calyx', {
    uniforms: skinUniforms(cfg, growth, c.deep, c.mid, c.fresh, c.purple),
    vertexHead: SKIN_VERTEX_HEAD + sproutHead(cfg.shape),
    vertexBody: skinVertexBody('calyx'),
    fragmentHead: SKIN_FRAGMENT_HEAD,
    color: /* glsl */ `
      float along = vUvw.y;
      float shade = mix(vShade.x, vShade.y, smoothstep(.3, .95, along));
      float mottle = nNoise(vObj * 9.) * .6 + nNoise(vObj * 31.) * .4;
      float veins = smoothstep(.55, 1., cos(vUvw.x * 6.2832 * 9. + mottle * 2.5)) * (1. - along);
      vec3 skin = mix(uDeep, uMid, smoothstep(.2, .62, along + (mottle - .5) * .5));
      skin = mix(skin, uFresh, smoothstep(.45, 1.05, along * .75 + vTint.x * .35 + (mottle - .5) * .5));
      float purple = saturate(vTint.y * 1.1 + (mottle - .5) * .6 * step(.02, vTint.y));
      skin = mix(skin, uPurple * (.7 + .8 * along), purple * .85);
      ${SKIN_TONE}
      ${FROST}
      diffuseColor.rgb = mix(skin, uFrost, frost);
      vec3 crumple = vec3(nNoise(vObj * 26.), nNoise(vObj * 26. + 9.), nNoise(vObj * 26. + 23.)) - .5;
      vec3 grain = vec3(dust, nNoise(vObj * 95. + 9.), nNoise(vObj * 95. + 23.)) - .5;
      normal = normalize(normal + crumple * 1.1 + grain * .6);
    `,
    finish: /* glsl */ `
      outgoingLight += skin * uTranslucency * shade * (.35 + along) * (.4 + .6 * edge);
      outgoingLight *= mix(.16, 1., shade);
    `,
  })
}

export function createLeafMaterial(cfg: NuggetConfig, growth: Growth): MeshStandardMaterial {
  const c = cfg.colors
  return patch(new MeshStandardMaterial({ roughness: cfg.surface.roughness, side: DoubleSide }), 'nugget-leaf', {
    uniforms: skinUniforms(cfg, growth, c.leaf, c.leaf, c.fresh, c.leafPurple),
    vertexHead: SKIN_VERTEX_HEAD + sproutHead(cfg.shape),
    vertexBody: skinVertexBody('leaf'),
    fragmentHead: SKIN_FRAGMENT_HEAD,
    color: /* glsl */ `
      float along = vUvw.y;
      float shade = mix(vShade.x, vShade.y, smoothstep(0., .6, along));
      float side = abs(vUvw.x - .5) * 2.;
      float mottle = nNoise(vObj * 14.);
      vec3 skin = mix(uMid, uFresh, .1 + .45 * mottle * vTint.x);
      skin = mix(skin, uPurple, saturate(vTint.y) * .8);
      float midrib = 1. - smoothstep(.02, .12, side);
      float ribs = smoothstep(.75, 1., cos((along * 11. - side * 1.6) * 6.2832));
      skin = mix(skin, uFresh, midrib * .55 + ribs * .14);
      ${FROST}
      frost = max(frost, uEdgeFrost * .55 * smoothstep(.72, 1., side) * shade);
      diffuseColor.rgb = mix(skin, uFrost, frost * .6);
    `,
    finish: /* glsl */ `
      outgoingLight += skin * uTranslucency * shade * .8;
      outgoingLight *= mix(.12, 1., shade);
    `,
  })
}

export function createTrichomeMaterial(cfg: NuggetConfig, growth: Growth, glint: { value: Vector3 }): MeshStandardMaterial {
  const c = cfg.colors
  return patch(new MeshStandardMaterial({ roughness: 0.1, metalness: 0, alphaToCoverage: true }), 'nugget-trichome', {
    uniforms: {
      uGrow: growth,
      uGlint: glint,
      uClear: { value: new Color(c.trichome) },
      uAmber: { value: new Color(c.trichomeAmber) },
      uBody: { value: new Color(c.fresh) },
      uAmberShare: { value: cfg.trichomes.amberShare },
    },
    vertexHead: /* glsl */ `
      attribute float aShade; attribute float aTint;
      varying float vShadeT; varying float vTintT; varying float vHead; varying float vUpT; varying vec2 vCorner;
      ${sproutHead(cfg.shape)}
    `,
    vertexBody: /* glsl */ `
      float grown = ${sproutCall('trichome')};
      vShadeT = aShade; vTintT = aTint; vHead = uv.y; vUpT = uv.x;
      vCorner = uv.y > .5 ? position.xz * 1.15 : vec2(0.);
      if (uv.y > .5) {
        float ratio = length(instanceMatrix[0].xyz) / length(instanceMatrix[1].xyz);
        transformed = vec3(0., 1. + ratio * .6, 0.);
      }
      transformed *= grown;
    `,
    vertexView: /* glsl */ `
      if (uv.y > .5) {
        float headRadius = length((modelViewMatrix * vec4(instanceMatrix[0].xyz, 0.)).xyz) * grown;
        mvPosition.xy += vCorner * headRadius;
        gl_Position = projectionMatrix * mvPosition;
      }
    `,
    fragmentHead: /* glsl */ `
      varying float vShadeT; varying float vTintT; varying float vHead; varying float vUpT; varying vec2 vCorner;
      uniform vec3 uClear, uAmber, uBody; uniform float uAmberShare; uniform vec3 uGlint;
    `,
    color: /* glsl */ `
      if (vHead > .5) {
        float reach = length(vCorner);
        float soft = max(fwidth(reach), .001);
        diffuseColor.a = 1. - smoothstep(1. - soft, 1. + soft, reach);
        if (diffuseColor.a < .02) discard;
        normal = vec3(vCorner, sqrt(max(0., 1. - reach * reach)));
      }
      float facing = saturate(dot(normal, normalize(vViewPosition)));
      vec3 glass = mix(uClear, uAmber, step(vTintT, uAmberShare));
      // Fake refraction: the middle of the drop shows some of the green behind it, the edge is bright.
      vec3 inside = mix(glass, uBody * 1.15, .62 * smoothstep(.35, 1., facing));
      diffuseColor.rgb = mix(mix(uBody, uClear, .35 + .5 * vUpT), inside, vHead);
    `,
    finish: /* glsl */ `
      // The key light collects at the far side of a clear drop and leaves a small hard glint on the near side.
      outgoingLight += glass * vHead * (pow(1. - facing, 2.) * .4 + smoothstep(.55, 1., dot(normal, normalize(vec3(-uGlint.xy, .45)))) * .35);
      outgoingLight += vHead * smoothstep(.93, .97, dot(normal, normalize(uGlint + vec3(0., 0., .75))));
      // A few heads catch the lamp fully, others as it moves.
      vec3 lean = vec3(fract(vTintT * 91.7), fract(vTintT * 47.3), 0.) * 2. - vec3(1., 1., 0.);
      outgoingLight += glass * vHead * smoothstep(.9, 1., 1. - distance(lean.xy, uGlint.xy * 1.2)) * 3.5;
      outgoingLight *= mix(.15, 1., vShadeT);
    `,
  })
}

/** Lets every calyx carry a colour of its own (`aPaint`: red, green, blue, strength) under the same frost. */
export function paintable(material: MeshStandardMaterial): MeshStandardMaterial {
  const before = material.onBeforeCompile
  material.onBeforeCompile = (shader, renderer) => {
    before.call(material, shader, renderer)
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nattribute vec4 aPaint; varying vec4 vPaint;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvPaint = aPaint;')
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying vec4 vPaint;')
      .replace(SKIN_TONE, `skin = mix(skin, vPaint.rgb * (.42 + .95 * along), vPaint.a * .9);\n      ${SKIN_TONE}`)
  }
  material.customProgramCacheKey = () => 'nugget-calyx-painted'
  return material
}
