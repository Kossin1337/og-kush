'use client'

import { type RefObject, useEffect, useState, useSyncExternalStore } from 'react'
import type { WebGLRenderer } from 'three'

const QUERY = '(prefers-reduced-motion: reduce)'

const subscribeMotion = (notify: () => void) => {
  const media = window.matchMedia(QUERY)
  media.addEventListener('change', notify)
  return () => media.removeEventListener('change', notify)
}

export const useReducedMotion = (): boolean =>
  useSyncExternalStore(
    subscribeMotion,
    () => window.matchMedia(QUERY).matches,
    () => true,
  )

/** True while the element is on screen or within `margin` of it. */
export function useInView(ref: RefObject<Element | null>, margin = '0px'): boolean {
  const [inView, setInView] = useState(false)
  useEffect(() => {
    if (!ref.current) return
    const observer = new IntersectionObserver((entries) => setInView(entries.at(-1)?.isIntersecting ?? false), { rootMargin: margin })
    observer.observe(ref.current)
    return () => observer.disconnect()
  }, [ref, margin])
  return inView
}

let webgl: boolean | undefined
/** Tests once whether the browser can create a WebGL 2 context. */
export function webglAvailable(): boolean {
  if (webgl === undefined) {
    const context = document.createElement('canvas').getContext('webgl2')
    webgl = context !== null
    context?.getExtension('WEBGL_lose_context')?.loseContext()
  }
  return webgl
}

/** True when the processor draws instead of a graphics card. Then every turning frame is slow, so there is no need to measure. */
export function drawnByProcessor(gl: WebGLRenderer): boolean {
  const context = gl.getContext()
  const info = context.getExtension('WEBGL_debug_renderer_info')
  return /swiftshader|llvmpipe|softpipe|basic render/i.test(String(context.getParameter(info?.UNMASKED_RENDERER_WEBGL ?? context.RENDERER)))
}
