/** The few WebGL 2 helpers the galaxy needs, so the page does not have to load a 3D library. */

export interface Program {
  use: () => void
  uniform: (name: string) => WebGLUniformLocation | null
  handle: WebGLProgram
}

export function createProgram(gl: WebGL2RenderingContext, vertex: string, fragment: string): Program {
  const handle = gl.createProgram()
  for (const [type, source] of [
    [gl.VERTEX_SHADER, vertex],
    [gl.FRAGMENT_SHADER, fragment],
  ] as const) {
    const shader = gl.createShader(type)!
    gl.shaderSource(shader, `#version 300 es\nprecision highp float;\n${source}`)
    gl.compileShader(shader)
    gl.attachShader(handle, shader)
    gl.deleteShader(shader)
  }
  gl.linkProgram(handle)
  if (!gl.getProgramParameter(handle, gl.LINK_STATUS) && !gl.isContextLost()) {
    const logs = (gl.getAttachedShaders(handle) ?? []).map((shader) => gl.getShaderInfoLog(shader))
    throw new Error([gl.getProgramInfoLog(handle), ...logs].join('\n'))
  }
  const known = new Map<string, WebGLUniformLocation | null>()
  return {
    handle,
    use: () => gl.useProgram(handle),
    uniform: (name) => {
      if (!known.has(name)) known.set(name, gl.getUniformLocation(handle, name))
      return known.get(name)!
    },
  }
}

/** Instances made of four-number attributes, refilled each frame. */
export interface Batch {
  data: Float32Array
  draw: (mode: number, vertices: number, count: number) => void
}

export function createBatch(gl: WebGL2RenderingContext, attributes: number, capacity: number): Batch {
  const stride = attributes * 4
  const data = new Float32Array(stride * capacity)
  const layout = gl.createVertexArray()
  const buffer = gl.createBuffer()
  gl.bindVertexArray(layout)
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer)
  gl.bufferData(gl.ARRAY_BUFFER, data.byteLength, gl.DYNAMIC_DRAW)
  for (let index = 0; index < attributes; index++) {
    gl.enableVertexAttribArray(index)
    gl.vertexAttribPointer(index, 4, gl.FLOAT, false, stride * 4, index * 16)
    gl.vertexAttribDivisor(index, 1)
  }
  gl.bindVertexArray(null)
  return {
    data,
    draw: (mode, vertices, count) => {
      if (count === 0) return
      gl.bindVertexArray(layout)
      gl.bindBuffer(gl.ARRAY_BUFFER, buffer)
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, data, 0, count * stride)
      gl.drawArraysInstanced(mode, 0, vertices, count)
    },
  }
}

export interface TextureOptions {
  mipmaps?: boolean
  /** Colours already multiplied by alpha, which keeps soft edges free of dark or light rims. */
  premultiply?: boolean
}

export function fillTexture(
  gl: WebGL2RenderingContext,
  texture: WebGLTexture,
  source: TexImageSource | { data: Uint8Array; width: number; height: number },
  { mipmaps = false, premultiply = false }: TextureOptions = {},
): void {
  gl.bindTexture(gl.TEXTURE_2D, texture)
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, premultiply)
  if ('data' in source && source.data instanceof Uint8Array) {
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, source.width, source.height, 0, gl.RGBA, gl.UNSIGNED_BYTE, source.data)
  } else {
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source as TexImageSource)
  }
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mipmaps ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
  if (mipmaps) gl.generateMipmap(gl.TEXTURE_2D)
}

/** Runs a program once over a new square texture. */
export function paintTexture(gl: WebGL2RenderingContext, texture: WebGLTexture, size: number, paint: () => void): void {
  fillTexture(gl, texture, { data: new Uint8Array(size * size * 4), width: size, height: size })
  const frame = gl.createFramebuffer()
  gl.bindFramebuffer(gl.FRAMEBUFFER, frame)
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, texture, 0)
  gl.viewport(0, 0, size, size)
  gl.disable(gl.BLEND)
  paint()
  gl.bindFramebuffer(gl.FRAMEBUFFER, null)
  gl.deleteFramebuffer(frame)
}

/** Loads and decodes a picture away from the main thread, ready to be uploaded without a pause. */
export async function loadBitmap(url: string, signal: AbortSignal): Promise<ImageBitmap> {
  const response = await fetch(url, { signal })
  if (!response.ok) throw new Error(`${url}: ${response.status}`)
  return createImageBitmap(await response.blob(), { premultiplyAlpha: 'premultiply', colorSpaceConversion: 'none' })
}
