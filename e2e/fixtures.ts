import { test as base } from '@playwright/test'

/** Most tests start as a visitor who has already passed the age check, and fail on any page error. */
export const test = base.extend<{ confirmedAge: void; noPageErrors: void }>({
  confirmedAge: [
    async ({ context }, use) => {
      await context.addInitScript(() => localStorage.setItem('age-confirmed', 'yes'))
      await use()
    },
    { auto: true },
  ],
  noPageErrors: [
    async ({ page }, use) => {
      const errors: string[] = []
      page.on('pageerror', (error) => errors.push(error.message))
      await use()
      if (errors.length > 0) throw new Error(`Page errors:\n${errors.join('\n')}`)
    },
    { auto: true },
  ],
})

export { expect } from '@playwright/test'
