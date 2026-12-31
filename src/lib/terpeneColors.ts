/** One stable colour per terpene, used by the 3D forms, legends and charts. */
export const TERPENE_COLORS: Record<string, string> = {
  myrcene: '#1f7a4d',
  limonene: '#f2c318',
  'beta-caryophyllene': '#c2452d',
  linalool: '#8a63d2',
  'alpha-pinene': '#1b8fa6',
  'beta-pinene': '#5fb8c9',
  /** Used when a source says only "pinene" without naming the isomer. */
  pinene: '#3da3b8',
  humulene: '#7d4a1c',
  terpinolene: '#e8702a',
  ocimene: '#d64f8c',
  bisabolol: '#e9a6b8',
  nerolidol: '#5a6fd6',
  guaiol: '#6d7f3a',
  geraniol: '#b8357a',
  eucalyptol: '#2fa89a',
  borneol: '#8d99ae',
  camphene: '#9c8f1f',
  farnesene: '#701a2a',
  'selina-3-7-11-diene': '#2d2f6b',
}

export const FALLBACK_TERPENE_COLOR = '#7b8a80'

export const terpeneColor = (id: string): string => TERPENE_COLORS[id] ?? FALLBACK_TERPENE_COLOR
