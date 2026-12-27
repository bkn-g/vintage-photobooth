import { test, expect, click, shot } from './base'
import { copy as c } from '../../src/copy'
import { prepare, allow, finish } from './camera'
test('Sequence, cancellation and retake', async ({ page, browserName }) => {
  await prepare(page, browserName, 'strip4')
  await shot(page, 'permission')
  await allow(page)
  await shot(page, 'camera')
  await click(page, c.shoot)
  await shot(page, 'shoot')
  await click(page, c.cancel)
  await click(page, c.shoot)
  await finish(page, 4)
  await shot(page, 'review')
  await click(page, c.single(2))
  await allow(page)
  await click(page, c.shoot)
  await finish(page, 1)
  await click(page, c.back)
  await click(page, c.no)
  await expect(page.getByText(c.review)).toBeVisible()
})
test('Permission denied', async ({ page, browserName }) => {
  await prepare(page, browserName, 'grid6')
  await page.evaluate(() =>
    Object.defineProperty(navigator, 'mediaDevices', {
      configurable: true,
      value: {
        getUserMedia: async () => {
          throw new DOMException('', 'NotAllowedError')
        },
      },
    }),
  )
  await click(page, c.allow)
  await expect(page.getByRole('alert')).toContainText(c.errors.denied)
  await shot(page, 'denied')
})
