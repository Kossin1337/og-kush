/** Every position arrives in CSS pixels from the top left, so the shaders only place quads and colour them. */
const PLACE = /* glsl */ `
uniform vec2 uSize;
vec4 place(vec2 px) { return vec4(px.x / uSize.x * 2. - 1., 1. - px.y / uSize.y * 2., 0., 1.); }
vec2 corner() { return vec2(gl_VertexID & 1, gl_VertexID >> 1) * 2. - 1.; }
`

export const GROUND_VERTEX = /* glsl */ `
out vec2 vUv;
void main() {
  vUv = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2);
  gl_Position = vec4(vUv * 2. - 1., 0., 1.);
}`

/** The lit stage of the site. The lamp can move and tighten, and each terpene colours the light around its strains. */
export const GROUND_FRAGMENT = /* glsl */ `
in vec2 vUv;
out vec4 color;
uniform vec2 uSize;
uniform vec4 uLamp;
uniform float uShade;
uniform vec4 uField;
uniform float uTint;
uniform sampler2D uColors;
float noise(vec2 p) { return fract(52.9829189 * fract(dot(p, vec2(.06711056, .00583715)))); }
void main() {
  vec2 px = vec2(vUv.x, 1. - vUv.y) * uSize;
  float d = length((px - uLamp.xy) / uLamp.zw);
  vec3 glow = vec3(.769, 1., .471), lit = vec3(.510, .925, .298), lime = vec3(.196, .804, .196);
  vec3 edge = mix(vec3(.122, .682, .180), vec3(.040, .470, .150), uShade);
  vec3 c = mix(glow, lit, smoothstep(0., .3, d));
  c = mix(c, lime, smoothstep(.22, .66, d));
  c = mix(c, edge, smoothstep(.56, 1.2, d));
  vec4 tint = texture(uColors, (px - uField.xy) / uField.zw);
  // Green turns to light before it takes a colour, so no edge goes brown.
  float a = tint.a * uTint;
  c = mix(c, vec3(.72, 1., .42), smoothstep(0., .7, a) * .85);
  c = mix(c, tint.rgb * mix(.93, 1.05, smoothstep(1.2, 0., d)), smoothstep(.25, 1., a));
  c += (noise(gl_FragCoord.xy) - .5) / 200.;
  color = vec4(c, 1.);
}`

export const BLOOM_VERTEX = /* glsl */ `
${PLACE}
layout(location = 0) in vec4 aPlace; // x, y, radius, turn
layout(location = 1) in vec4 aLook;  // column, row, opacity, blur
layout(location = 2) in vec4 aExtra; // shadow distance, sharp picture, haze, 0
layout(location = 3) in vec4 aColor; // leading terpene
uniform vec4 uSheet; // columns, rows, padding, cell size in pixels
uniform float uRatio;
out vec2 vAt;
out vec2 vTurned;
flat out vec4 vLook;
flat out vec4 vExtra;
flat out vec3 vColor;
flat out float vLod;
const float REACH = 2.15;
void main() {
  vAt = corner() * REACH;
  float c = cos(aPlace.w), s = sin(aPlace.w);
  vTurned = mat2(c, s, -s, c) * vAt;
  vLook = aLook;
  vExtra = aExtra;
  vColor = aColor.rgb;
  float drawn = max(1., 2. * aPlace.z * uRatio);
  vLod = max(0., log2(uSheet.w * (1. - 2. * uSheet.z) / drawn) - .25) + aLook.w;
  gl_Position = place(aPlace.xy + vAt * aPlace.z);
}`

export const BLOOM_FRAGMENT = /* glsl */ `
in vec2 vAt;
in vec2 vTurned;
flat in vec4 vLook;
flat in vec4 vExtra;
flat in vec3 vColor;
flat in float vLod;
out vec4 color;
uniform vec4 uSheet;
uniform sampler2D uBlooms;
uniform sampler2D uSharp;
void main() {
  vec2 cell = .5 + vTurned * (.5 - uSheet.z);
  vec4 bloom = vec4(0.);
  if (all(greaterThan(cell, vec2(.004))) && all(lessThan(cell, vec2(.996)))) {
    bloom = textureLod(uBlooms, (vLook.xy + cell) / uSheet.xy, vLod);
    if (vExtra.y > 0.) {
      vec2 full = .5 + vTurned * .5;
      vec2 inside = step(vec2(0.), full) * step(full, vec2(1.));
      bloom = mix(bloom, texture(uSharp, full) * inside.x * inside.y, vExtra.y);
    }
  }
  // Air between the eye and the far blooms.
  bloom.rgb = mix(bloom.rgb, vec3(.33, .84, .28) * bloom.a, vExtra.z);
  // The shadow falls on whatever is behind, tinted by the light that came through the petals.
  float shade = exp(-2.9 * pow(length((vAt - vec2(vExtra.x * .18, vExtra.x)) * vec2(1., 1.12)), 2.));
  vec3 dark = mix(vec3(.01, .20, .08), vColor * .5, .42);
  vec4 shadow = vec4(dark, 1.) * shade * .62;
  color = (bloom + shadow * (1. - bloom.a)) * vLook.z;
}`

export const WORD_VERTEX = /* glsl */ `
${PLACE}
layout(location = 0) in vec4 aPlace; // x, y, half width, half height
layout(location = 1) in vec4 aRect;  // left, top, width, height in the sheet, 0 to 1
layout(location = 2) in vec4 aColor; // colour, opacity
out vec2 vUv;
flat out vec4 vColor;
void main() {
  vec2 at = corner();
  vUv = aRect.xy + (at * .5 + .5) * aRect.zw;
  vColor = aColor;
  gl_Position = place(aPlace.xy + at * aPlace.zw);
}`

/** Names in the space: the texture holds the distance to the outline, so they stay sharp at any size. */
export const WORD_FRAGMENT = /* glsl */ `
in vec2 vUv;
flat in vec4 vColor;
out vec4 color;
uniform sampler2D uWords;
void main() {
  float d = texture(uWords, vUv).r;
  float w = max(fwidth(d) * .75, .002);
  color = vec4(vColor.rgb, 1.) * smoothstep(.5 - w, .5 + w, d) * vColor.a;
}`

/** Strain names under the blooms, drawn from a sheet of finished text. */
export const LABEL_FRAGMENT = /* glsl */ `
in vec2 vUv;
flat in vec4 vColor;
out vec4 color;
uniform sampler2D uWords;
void main() { color = texture(uWords, vUv) * vColor.a; }`

export const LINE_STEPS = 40

export const LINE_VERTEX = /* glsl */ `
${PLACE}
layout(location = 0) in vec4 aEnds;  // from x, y, to x, y
layout(location = 1) in vec4 aStyle; // width, bow, drawn part, opacity
layout(location = 2) in vec4 aGaps;  // start gap, end gap, dashed, 0
out float vSide;
out float vAlong;
flat out vec4 vStyle;
flat out float vDashed;
flat out float vLength;
void main() {
  vec2 a = aEnds.xy, b = aEnds.zw;
  float l = max(1., length(b - a));
  vec2 dir = (b - a) / l, normal = vec2(-dir.y, dir.x);
  float from = min(.49, aGaps.x / l), to = 1. - min(.49, aGaps.y / l);
  float t = mix(from, to, float(gl_VertexID >> 1) / ${LINE_STEPS}.);
  float side = float(gl_VertexID & 1) * 2. - 1.;
  vec2 middle = (a + b) * .5 + normal * aStyle.y * l;
  vec2 p = mix(mix(a, middle, t), mix(middle, b, t), t);
  vec2 tangent = normalize(mix(middle - a, b - middle, t));
  float half_ = aStyle.x * .5 + 1.;
  vSide = side * half_;
  vAlong = (t - from) / (to - from);
  vStyle = aStyle;
  vDashed = aGaps.z;
  vLength = l * (to - from);
  gl_Position = place(p + vec2(-tangent.y, tangent.x) * side * half_);
}`

export const LINE_FRAGMENT = /* glsl */ `
in float vSide;
in float vAlong;
flat in vec4 vStyle;
flat in float vDashed;
flat in float vLength;
out vec4 color;
uniform vec3 uInk;
void main() {
  float a = smoothstep(vStyle.x * .5 + .6, vStyle.x * .5 - .6, abs(vSide));
  a *= step(vAlong, vStyle.z);
  // Round dots for comparisons that only know the order.
  if (vDashed > .5) {
    float gap = vStyle.x * 2.6;
    vec2 dot_ = vec2((fract(vAlong * vLength / gap) - .5) * gap, vSide);
    a *= smoothstep(vStyle.x * .5 + .7, vStyle.x * .5 - .5, length(dot_));
  }
  color = vec4(uInk, 1.) * a * vStyle.w;
}`
