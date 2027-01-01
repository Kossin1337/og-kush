import { type ToneMapping, WebGLRenderer, type WebGLRendererParameters } from 'three'
import { webglRefused } from './hooks'

/** The `gl` of a Canvas. Where the browser refuses, the scene never starts, and whoever shows it takes it away again. */
export const startRenderer =
  (toneMapping: ToneMapping, parameters: WebGLRendererParameters) =>
  async (defaults: object): Promise<WebGLRenderer> => {
    try {
      const renderer = new WebGLRenderer({ ...defaults, ...parameters })
      renderer.toneMapping = toneMapping
      return renderer
    } catch {
      webglRefused()
      return new Promise(() => {})
    }
  }
