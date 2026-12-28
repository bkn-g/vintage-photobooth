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

test('Centered camera, shutter below it and a small corner countdown', async ({
  page,
  browserName,
}) => {
  await prepare(page, browserName, 'strip4')
  await allow(page)
  const initial = page.viewportSize()!
  const video = page.locator('video')
  const shutter = page.getByRole('button', { name: c.shoot, exact: true })
  for (const viewport of [initial, { width: 634, height: 538 }, { width: 640, height: 360 }]) {
    await page.setViewportSize(viewport)
    await click(page, c.seconds(10))
    await expect(shutter).toBeInViewport({ ratio: 1 })
    await expect(video).toBeVisible()
    const before = await video.boundingBox()
    const button = await shutter.boundingBox()
    if (!button || !before) throw Error('Missing camera or shutter')
    // Check the edges directly. A rounded monitor clips subpixels of the mirrored video.
    expect(before.x).toBeGreaterThanOrEqual(0)
    expect(before.y).toBeGreaterThanOrEqual(0)
    expect(before.x + before.width).toBeLessThanOrEqual(viewport.width)
    expect(before.y + before.height).toBeLessThanOrEqual(viewport.height)
    expect(Math.abs(before.x + before.width / 2 - viewport.width / 2)).toBeLessThan(2)
    expect(Math.abs(button.x + button.width / 2 - viewport.width / 2)).toBeLessThan(2)
    const gap = button.y - before.y - before.height
    expect(gap).toBeGreaterThan(10)
    expect(gap).toBeLessThan(40)
    if (viewport.width === 634) await shot(page, 'compact-' + initial.width)
    await click(page, c.shoot)
    const timer = page.getByRole('timer')
    await expect(timer).toBeVisible()
    const counter = await timer.boundingBox()
    const during = await video.boundingBox()
    if (!counter || !during) throw Error('Missing countdown')
    expect(Math.abs(before.y - during.y)).toBeLessThan(1)
    expect(Math.abs(before.width - during.width)).toBeLessThan(1)
    expect(counter.width).toBeLessThanOrEqual(49)
    expect(counter.x).toBeGreaterThan(during.x + 0.7 * during.width)
    expect(counter.y).toBeLessThan(during.y + 0.15 * during.height)
    if (viewport.width === 634) await shot(page, 'countdown-' + initial.width)
    await click(page, c.cancel)
    await expect(timer).toHaveCount(0)
  }
})
