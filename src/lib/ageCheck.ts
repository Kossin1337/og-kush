const KEY = 'age-confirmed'
const listeners = new Set<() => void>()

/** The yes a visitor gave on this device. Parts of the page that wait for it subscribe here. */
export const ageCheck = {
  passed: (): boolean => localStorage.getItem(KEY) === 'yes',
  pass: (): void => {
    localStorage.setItem(KEY, 'yes')
    listeners.forEach((notify) => notify())
  },
  subscribe: (notify: () => void): (() => void) => {
    listeners.add(notify)
    return () => listeners.delete(notify)
  },
}
