import { test as base, expect, type Page } from '@playwright/test'
export { expect }
export const test = base.extend<{ monitor: void }>({
  monitor: [
    async ({ page }, use) => {
      const errors: string[] = []
      page.on('console', (message) => {
        if (message.type() === 'error') errors.push(message.text())
      })
      page.on('pageerror', (e) => errors.push(e.message))
      await use()
      expect(errors).toEqual([])
    },
    { auto: true },
  ],
})
export const click = (page: Page, name: string) =>
  page.getByRole('button', { name, exact: true }).click()
export async function shot(page: Page, name: string) {
  await page.evaluate(() => document.fonts.ready.then(() => true))
  await page.screenshot({
    path: 'test-results/screens/' + page.viewportSize()?.width + '-' + name + '.png',
    fullPage: true,
  })
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
}
