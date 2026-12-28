import { test, expect, click } from './base'
import { prepare, allow, finish } from './camera'
import { copy as c } from '../../src/copy'
test('First load caches the whole booth', async ({ page, context, browserName }) => {
  await prepare(page, browserName, 'strip4')
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready
  })
  await context.setOffline(true)
  try {
    await page.reload()
    await expect(page.getByText(c.privacy)).toBeVisible()
    await click(page, c.start)
    await click(page, c.layout.grid4)
    await allow(page)
    await click(page, c.shoot)
    await finish(page, 4)
    await click(page, c.keep)
    await click(page, c.print)
    await expect(page.getByRole('button', { name: c.save })).toBeVisible({ timeout: 15000 })
  } finally {
    await context.setOffline(false)
  }
})
