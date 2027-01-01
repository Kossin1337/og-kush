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

/**
 * Clouds of light around the strains, painted once into a texture: the field of terpene colours, torn and folded by
 * noise. `rgb` is the square root of the light, which keeps dark gradients smooth, and `a` holds thin wisps on their own.
 */
export const NEBULA_FRAGMENT = /* glsl */ `
in vec2 vUv;
out vec4 color;
uniform sampler2D uColors;
float hash(vec2 p) { vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * f * (f * (f * 6. - 15.) + 10.);
  return mix(mix(hash(i), hash(i + vec2(1., 0.)), f.x), mix(hash(i + vec2(0., 1.)), hash(i + 1.), f.x), f.y);
}
float clouds(vec2 p) {
  float sum = 0., part = .5;
  for (int i = 0; i < 6; i++) { sum += noise(p) * part; p = mat2(1.6, 1.2, -1.2, 1.6) * p + 7.3; part *= .5; }
  return sum;
}
void main() {
  vec2 at = (vUv * 2. - 1.) * 36.;
  vec2 q = vec2(clouds(at * .1 + 3.), clouds(at * .1 + 41.)) - .5;
  vec2 r = vec2(clouds(at * .15 + q * 3. + 9.), clouds(at * .15 + q * 3. + 77.)) - .5;
  vec4 field = texture(uColors, vec2(vUv.x, 1. - vUv.y) + vec2(r.x, -r.y) * .1);
  float body = smoothstep(.3, .74, clouds(at * .17 + r * 3.4 + 20.));
  float ridge = 1. - abs(2. * clouds(at * .2 + q * 4. + 55.) - 1.);
  float wisps = pow(ridge, 9.);
  // Dust in front of the light leaves dark lanes.
  float dust = smoothstep(.42, .7, clouds(at * .26 - r * 2.6 + 90.));
  vec3 light = field.rgb * field.rgb * field.a * (.1 + .95 * body + .5 * wisps) * (1. - .72 * dust);
  color = vec4(sqrt(light), wisps * smoothstep(0., .5, field.a));
}`

/** Night: deep green space, the clouds at two depths, far lights, and a lime lamp that follows the pointer. */
export const GROUND_FRAGMENT = /* glsl */ `
in vec2 vUv;
out vec4 color;
uniform vec2 uSize;
uniform vec4 uLamp;
uniform float uShade;
uniform vec4 uField;
uniform vec4 uNear;
uniform vec3 uFarStars;
uniform vec3 uNearStars;
uniform float uTint;
uniform float uTime;
uniform sampler2D uNebula;
float noise(vec2 p) { return fract(52.9829189 * fract(dot(p, vec2(.06711056, .00583715)))); }
vec3 hash(vec2 p) { vec3 q = fract(vec3(p.xyx) * vec3(.1031, .1030, .0973)); q += dot(q, q.yxz + 33.33); return fract((q.xxy + q.yzz) * q.zyx); }
// uStars: a fixed point of the space on the screen and the size of a cell, in pixels.
vec3 stars(vec2 px, vec3 grid, float size) {
  vec2 at = (px - grid.xy) / grid.z, cell = floor(at);
  vec3 h = hash(cell + 200.), k = hash(cell * 1.7 + 31.);
  float far = length((at - cell - .2 - h.xy * .6) * grid.z);
  float bright = pow(h.z, 7.) * (.72 + .28 * sin(uTime * (.6 + k.x) + k.y * 40.));
  float core = exp(-far * far / (size * size)) + .1 * exp(-far / (size * 4.));
  return mix(vec3(.77, 1., .5), vec3(1., .98, .9), k.z) * core * bright;
}
void main() {
  vec2 px = vec2(vUv.x, 1. - vUv.y) * uSize;
  float d = length((px - uLamp.xy) / uLamp.zw);
  vec3 c = mix(vec3(.022, .105, .058), vec3(.005, .033, .020), smoothstep(0., 1.25, d)) * mix(1., .7, uShade);
  c += vec3(.085, .2, .035) * exp(-d * d * 4.5) * mix(.55, 1.15, uShade);
  vec4 cloud = texture(uNebula, (px - uField.xy) / uField.zw);
  vec4 front = texture(uNebula, (px - uNear.xy) / uNear.zw);
  c += cloud.rgb * cloud.rgb * uTint * .66;
  c += (front.rgb * front.rgb + vec3(.04, .09, .03)) * front.a * uTint * .42;
  c += stars(px, uFarStars, .8) * .8 + stars(px, uNearStars, 1.25);
  c += (noise(gl_FragCoord.xy) - .5) / 160.;
  // Light that is stronger than the screen turns softer instead of flat.
  c = 1. - exp(-c * 1.15);
  color = vec4(c, 1.);
}`

export const BLOOM_VERTEX = /* glsl */ `
${PLACE}
layout(location = 0) in vec4 aPlace; // x, y, radius, turn
layout(location = 1) in vec4 aLook;  // column, row, opacity, blur
layout(location = 2) in vec4 aExtra; // light, sharp picture, haze, 0
layout(location = 3) in vec4 aColor; // light of the leading terpene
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
  // Night between the eye and the far blooms.
  vec3 lit = bloom.rgb * 1.5;
  lit = mix(lit, 1. - exp(-lit * 1.2), .55);
  // The heart of the bloom shines through the gaps between its petals.
  lit += vColor * vColor * bloom.a * exp(-3.2 * dot(vTurned, vTurned)) * .14;
  bloom.rgb = mix(lit, vec3(.012, .085, .05) * bloom.a, vExtra.z);
  // Each bloom is a lamp in the colour of its leading terpene. Light has no alpha, so it adds to what is behind.
  float r = length(vAt);
  float halo = pow(max(0., 1. - r / 2.1), 2.4) * vExtra.x;
  // A dark breath right at the petals keeps their outline where two blooms touch.
  float rim = exp(-7. * pow(max(0., r - .55), 2.)) * .5;
  vec4 around = vec4(vColor * vColor * halo, rim * (1. - vExtra.z));
  color = (bloom + around * (1. - bloom.a)) * vLook.z;
}`

export const WORD_VERTEX = /* glsl */ `
${PLACE}
layout(location = 0) in vec4 aPlace; // x, y, half width, half height
layout(location = 1) in vec4 aRect;  // left, top, width, height in the sheet, 0 to 1
layout(location = 2) in vec4 aColor; // colour, opacity
layout(location = 3) in vec4 aGlow;  // colour of the light around it, 0
out vec2 vUv;
flat out vec4 vColor;
flat out vec3 vGlow;
void main() {
  vec2 at = corner();
  vUv = aRect.xy + (at * .5 + .5) * aRect.zw;
  vColor = aColor;
  vGlow = aGlow.rgb;
  gl_Position = place(aPlace.xy + at * aPlace.zw);
}`

/** Names in the space: the texture holds the distance to the outline, so they stay sharp at any size. */
export const WORD_FRAGMENT = /* glsl */ `
in vec2 vUv;
flat in vec4 vColor;
flat in vec3 vGlow;
out vec4 color;
uniform sampler2D uWords;
void main() {
  float d = texture(uWords, vUv).r;
  float w = max(fwidth(d) * .75, .002);
  float ink = smoothstep(.5 - w, .5 + w, d);
  float halo = pow(smoothstep(0., .5, d), 2.) * .3 * (1. - ink);
  color = vec4(vColor.rgb * ink + vGlow * vGlow * halo, ink) * vColor.a;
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
