import { test, expect, click } from './base'
import { copy as c } from '../../src/copy'
import { prepare, allow, finish } from './camera'
test('Storage failure and cancelled sharing do not prevent Save', async ({ page, browserName }) => {
  await prepare(page, browserName, 'strip3')
  await page.evaluate(() => {
    Object.defineProperty(window, 'indexedDB', {
      configurable: true,
      get() {
        throw new DOMException('storage', 'SecurityError')
      },
    })
    Object.defineProperty(navigator, 'canShare', { value: () => true })
    Object.defineProperty(navigator, 'share', {
      value: async () => {
        throw new DOMException('cancel', 'AbortError')
      },
    })
  })
  await allow(page)
  await click(page, c.shoot)
  await finish(page, 3)
  await click(page, c.keep)
  await click(page, c.print)
  await expect(page.getByText(c.writeError)).toBeVisible({ timeout: 15000 })
  let downloads = 0
  page.on('download', () => {
    downloads++
  })
  await click(page, c.share)
  await expect(page.getByText(c.sheet)).toBeVisible()
  const saved = page.waitForEvent('download', { timeout: 15000 })
  await click(page, c.save)
  await saved
  expect(downloads).toBe(1)
})
