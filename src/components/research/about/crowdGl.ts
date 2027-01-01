import { seedAt } from '../bloom'
import { ORDER, type View, type World } from './world'

type Rgb = [number, number, number]
/** `plain` for cannabis, `terpene` for a terpene alone, `effect` and `safety` where a result has its own colour. */
export type Colours = Record<'above' | 'aboveTerpene' | 'plain' | 'effect' | 'terpene' | 'safety', Rgb>
export const COLOURS = ['above', 'aboveTerpene', 'plain', 'effect', 'terpene', 'safety'] as const

/** Draws all seeds of a world. One draw call, so tens of thousands of people stay smooth. */
export interface Painter {
  /**
   * `split`: how far down the dark ground begins, in CSS pixels. Above it the seeds are dark. `lit`: how brightly each
   * head shines. `open`: 0 to 1, the heads opening from their middles.
   */
  draw: (view: View, split: number, lit: number[], open: number) => void
  resize: () => void
  /** Seed colours from the page: on the opening ground, then on the ground below. */
  paint: (colours: Colours) => void
  dispose: () => void
}

const MAX_HEADS = 16

const VERTEX = `#version 300 es
layout(location=0) in vec2 corner;
layout(location=1) in vec2 spot;
layout(location=2) in vec4 kind; // head, result, sheet, place from the middle outwards
layout(location=3) in vec2 more; // a terpene alone, and faint (1) or on placebo (2) or both (3)
uniform vec3 view; // middle, and pixels per seed
uniform vec2 canvas;
uniform vec3 heads[${MAX_HEADS}]; // middle and brightness
uniform float open;
uniform float sheet;
out vec2 at;
out float light;
flat out vec2 shape;
flat out vec2 mark;
flat out float size;
void main() {
  vec3 head = heads[int(kind.x + .5)];
  float grown = smoothstep(0., 1., clamp(open * 1.7 - kind.w * .7, 0., 1.));
  float wide = view.z * (kind.z > .5 ? sheet : 1.) * grown;
  // From far away the even order of the seeds beats against the pixels and draws crosses and rings that are not there.
  // A small random step for each seed breaks that up, and is gone once one can see single seeds.
  vec2 stray = fract(sin(vec2(dot(spot, vec2(12.9898, 78.233)), dot(spot, vec2(39.346, 11.135)))) * 43758.5453) - .5;
  stray *= kind.z > .5 ? 0. : 1. - smoothstep(3.5, 7., view.z);
  vec2 place = (head.xy + spot * mix(.35, 1., grown) + stray - view.xy) * view.z;
  // Never thinner than a pixel and a half: someone far away turns paler, but stays.
  size = max(wide, 1.5);
  light = head.z * min(1., wide / size) * grown;
  float reach = size * .5 + 1.;
  at = corner * reach / (size * .5);
  shape = kind.yz;
  mark = more;
  gl_Position = vec4((place + corner * reach) / (canvas * .5) * vec2(1., -1.), 0., 1.);
}`

/** The shapes of ResultMark: ring, half disc, disc, square, triangle. Sheets carry the same signs. */
const FRAGMENT = `#version 300 es
precision highp float;
in vec2 at;
in float light;
flat in vec2 shape;
flat in vec2 mark;
flat in float size;
uniform float split;
uniform vec3 colours[6];
out vec4 color;
float box(vec2 p, vec2 b, float r) {
  vec2 q = abs(p) - b + r;
  return length(max(q, 0.)) + min(max(q.x, q.y), 0.) - r;
}
float triangle(vec2 p, float r) {
  const float k = 1.7320508;
  p = vec2(abs(p.x) - r, -p.y + r / k);
  if (p.x + k * p.y > 0.) p = vec2(p.x - k * p.y, -k * p.x - p.y) / 2.;
  p.x -= clamp(p.x, -2. * r, 0.);
  return -length(p) * sign(p.y);
}
void main() {
  int result = int(shape.x + .5);
  bool sheet = shape.y > .5;
  // A seed too small to show its shape fills its place, so a large head stays bright.
  float body = sheet ? box(at, vec2(.6, .78), .12) : length(at) - mix(1.15, .83, smoothstep(1.5, 4., size));
  float line = sheet ? .14 : .32;
  float d = body;
  // Below five pixels a ring is only grey, so a seed stays whole.
  if (size > 5.) {
    if (result == 0) d = max(body, -(body + line));
    if (result == 1) d = min(max(body, -(body + line * .72)), max(body, -at.x));
    if (result == 3 && !sheet) d = box(at, vec2(.68), .18);
    if (result == 4) d = sheet ? max(body, -(triangle(at + vec2(0., -.06), .3) - .04)) : triangle(at + vec2(0., -.12), .7) - .1;
  }
  // Placebo, or no cannabis: nothing but a thin line, whatever the result was.
  bool hollow = mark.y > 1.5;
  if (hollow) d = max(body, size > 3.5 ? -(body + max(.16, 2. / size)) : -1.);
  float soft = 1. / size;
  float ink = 1. - smoothstep(-soft, soft, d);
  bool alone = mark.x > .5;
  vec3 glowing = result == 4 ? colours[5] : alone ? colours[4] : result == 2 ? colours[3] : colours[2];
  vec3 tone = gl_FragCoord.y > split ? colours[alone ? 1 : 0] : glowing;
  // Low certainty: an outline around a pale seed.
  if (hollow) ink *= size > 3.5 ? .85 : .35;
  if (mod(mark.y + .1, 2.) > 1.) ink *= hollow ? .6 : size > 5. ? mix(.2, .8, smoothstep(-.13 - soft, -.13 + soft, d)) : .42;
  float a = ink * light;
  color = vec4(tone * a, a);
}`

/** Null where the browser has no WebGL 2. The page then shows one circle per study instead. */
export function createPainter(canvas: HTMLCanvasElement, world: World): Painter | null {
  const gl = canvas.getContext('webgl2', { alpha: true, antialias: false, premultipliedAlpha: true })
  if (!gl || world.heads.length > MAX_HEADS) return null
  const program = gl.createProgram()
  for (const [type, source] of [
    [gl.VERTEX_SHADER, VERTEX],
    [gl.FRAGMENT_SHADER, FRAGMENT],
  ] as const) {
    const shader = gl.createShader(type)
    if (!shader) return null
    gl.shaderSource(shader, source)
    gl.compileShader(shader)
    gl.attachShader(program, shader)
    gl.deleteShader(shader)
  }
  gl.linkProgram(program)
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null
  gl.useProgram(program)

  const total = world.heads.reduce((sum, { count }) => sum + count, 0)
  const seeds = new Float32Array(total * 8)
  let at = 0
  world.heads.forEach(({ count, sheets, result, side, faint, hollow = 0 }, head) => {
    const grow = sheets ? world.sheet : 1
    for (let index = 0; index < count; index++) {
      const [x, y] = seedAt(index)
      seeds.set([x * grow, y * grow, head, ORDER.indexOf(result), sheets ? 1 : 0, Math.sqrt(index / count), side === 'terpene' ? 1 : 0, (faint ? 1 : 0) + (index >= count - hollow ? 2 : 0)], at)
      at += 8
    }
  })

  const array = gl.createVertexArray()
  gl.bindVertexArray(array)
  const corners = gl.createBuffer()
  gl.bindBuffer(gl.ARRAY_BUFFER, corners)
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW)
  gl.enableVertexAttribArray(0)
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0)
  const marks = gl.createBuffer()
  gl.bindBuffer(gl.ARRAY_BUFFER, marks)
  gl.bufferData(gl.ARRAY_BUFFER, seeds, gl.STATIC_DRAW)
  for (const [place, size, offset] of [
    [1, 2, 0],
    [2, 4, 8],
    [3, 2, 24],
  ] as const) {
    gl.enableVertexAttribArray(place)
    gl.vertexAttribPointer(place, size, gl.FLOAT, false, 32, offset)
    gl.vertexAttribDivisor(place, 1)
  }
  gl.enable(gl.BLEND)
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA)

  const uniform = (name: string) => gl.getUniformLocation(program, name)
  const [view, size, heads, opened, ground] = ['view', 'canvas', 'heads', 'open', 'split'].map(uniform)
  gl.uniform1f(uniform('sheet')!, world.sheet)
  let ratio = 1

  return {
    resize() {
      ratio = Math.min(2, window.devicePixelRatio || 1)
      canvas.width = Math.max(1, Math.round(canvas.clientWidth * ratio))
      canvas.height = Math.max(1, Math.round(canvas.clientHeight * ratio))
      gl.viewport(0, 0, canvas.width, canvas.height)
    },
    paint(colours) {
      gl.uniform3fv(uniform('colours')!, COLOURS.flatMap((name) => colours[name]))
    },
    draw(camera, split, lit, open) {
      const { width, height } = canvas
      gl.clearColor(0, 0, 0, 0)
      gl.clear(gl.COLOR_BUFFER_BIT)
      gl.uniform3f(view!, camera.x, camera.y, Math.min(width, height) / camera.across)
      gl.uniform2f(size!, width, height)
      gl.uniform1f(opened!, open)
      gl.uniform1f(ground!, height - split * ratio)
      gl.uniform3fv(
        heads!,
        world.heads.flatMap(({ x, y }, index) => [x, y, lit[index] ?? 1]),
      )
      gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, total)
    },
    dispose() {
      gl.deleteBuffer(corners)
      gl.deleteBuffer(marks)
      gl.deleteVertexArray(array)
      gl.deleteProgram(program)
    },
  }
}
