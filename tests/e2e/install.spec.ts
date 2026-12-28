import { test, expect, click } from './base'
import { copy as c } from '../../src/copy'
test('Install belongs to the front panel and hides after installation', async ({ page }) => {
  await page.goto('/')
  await expect(page.getByText(c.privacy)).toBeVisible()
  await page.evaluate(() => {
    const e = Object.assign(new Event('beforeinstallprompt', { cancelable: true }), {
      prompt: async () => {
        window.dispatchEvent(new Event('appinstalled'))
      },
    })
    window.dispatchEvent(e)
  })
  await expect(page.getByRole('button', { name: c.install, exact: true })).toBeVisible()
  await click(page, c.start)
  await expect(page.getByText(c.choose)).toBeVisible()
  await expect(page.getByRole('button', { name: c.install, exact: true })).toHaveCount(0)
  await click(page, c.back)
  await click(page, c.install)
  await expect(page.getByRole('button', { name: c.install, exact: true })).toHaveCount(0)
  await expect(page.getByText(c.ios)).toHaveCount(0)
})
test('iPhone instructions are only shown in browser mode', async ({ page }) => {
  await page.addInitScript(() =>
    Object.defineProperty(navigator, 'userAgent', { value: 'iPhone Safari' }),
  )
  await page.goto('/')
  await expect(page.getByText(c.ios)).toBeVisible()
  await page.evaluate(() => window.dispatchEvent(new Event('appinstalled')))
  await expect(page.getByText(c.ios)).toHaveCount(0)
})
