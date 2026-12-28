import { test, expect, click, shot } from './base'
import { prepare, allow, finish } from './camera'
import { copy as c } from '../../src/copy'
import { readFile } from 'node:fs/promises'
import type { Page } from '@playwright/test'

async function edit(page: Page, browserName: string) {
  await page.addInitScript(() =>
    Object.defineProperty(navigator, 'userAgent', {
      value: 'Mozilla/5.0 (iPhone) AppleWebKit Mobile Safari',
    }),
  )
  await prepare(page, browserName, 'strip4')
  await allow(page)
  await click(page, c.shoot)
  await finish(page, 4)
  await click(page, c.keep)
  await expect(page.getByRole('button', { name: c.print, exact: true })).toBeEnabled()
}
test('iPhone Save hands off a complete PNG and offers a download without file sharing', async ({
  page,
  browserName,
}) => {
  await edit(page, browserName)
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.evaluate(() => {
    Object.defineProperty(navigator, 'canShare', {
      configurable: true,
      value: (data: ShareData) => data.files?.[0]?.type === 'image/png',
    })
    Object.defineProperty(navigator, 'share', {
      configurable: true,
      value: async (data: ShareData) => {
        const file = data.files?.[0]
        if (!file) throw Error('File required')
        const view = new DataView(await file.arrayBuffer())
        document.body.dataset.received = [file.type, view.getUint32(16), view.getUint32(20)].join(
          '/',
        )
      },
    })
  })
  await click(page, c.print)
  const picture = page.getByRole('img', { name: c.strip, exact: true })
  await expect(picture).toBeVisible({ timeout: 20000 })
  await expect(picture).toHaveJSProperty('naturalWidth', 1200)
  await expect(picture).toHaveJSProperty('naturalHeight', 3600)
  await page.evaluate(() =>
    Promise.all(document.getAnimations().map((a) => a.finished)).then(() => true),
  )
  const print = await picture.boundingBox()
  if (!print) throw Error('No image')
  expect(print.width).toBeGreaterThan(90)
  expect(print.height).toBeGreaterThan(275)
  expect(Math.abs(print.width * 3 - print.height)).toBeLessThan(2)
  await expect(page.getByText(c.iosSave)).toBeVisible()
  await shot(page, 'iphone-print')
  await click(page, c.save)
  await expect(page.locator('body')).toHaveAttribute('data-received', 'image/png/1200/3600')
  await page.evaluate(() => Object.defineProperty(navigator, 'canShare', { value: () => false }))
  await click(page, c.save)
  const modal = page.getByRole('dialog')
  await expect(modal.getByRole('img')).toHaveJSProperty('naturalWidth', 1200)
  await shot(page, 'iphone-save')
  const got = page.waitForEvent('download', { timeout: 15000 })
  await click(page, c.download)
  const bytes = await readFile(await (await got).path())
  expect([bytes.readUInt32BE(16), bytes.readUInt32BE(20)]).toEqual([1200, 3600])
  await click(page, c.close)
})
test('A failed large PNG and delayed image leave a visible copy and a way back', async ({
  page,
  browserName,
}) => {
  await edit(page, browserName)
  await page.evaluate(() => {
    const original = HTMLCanvasElement.prototype.toBlob
    HTMLCanvasElement.prototype.toBlob = function (callback, type, quality) {
      if (this.width === 1200) return callback(null)
      original.call(this, callback, type, quality)
    }
    const src = Object.getOwnPropertyDescriptor(HTMLImageElement.prototype, 'src')!
    Object.defineProperty(HTMLImageElement.prototype, 'src', {
      ...src,
      set(this: HTMLImageElement, url: string) {
        if (url.startsWith('blob:')) {
          window.addEventListener('decode-print', () => src.set!.call(this, url), { once: true })
        } else src.set!.call(this, url)
      },
    })
  })
  await click(page, c.print)
  await expect(page.getByText(c.smaller)).toBeVisible({ timeout: 15000 })
  const proof = page.locator('canvas')
  await expect(proof).toBeVisible()
  expect(
    await proof.evaluate(
      (el: HTMLCanvasElement) => el.getContext('2d')!.getImageData(300, 200, 1, 1).data[3],
    ),
  ).toBe(255)
  await expect(page.locator('img[alt="' + c.strip + '"]')).toHaveJSProperty('naturalWidth', 0)
  await page.evaluate(() => window.dispatchEvent(new Event('decode-print')))
  await expect(page.getByRole('img', { name: c.strip })).toHaveJSProperty('naturalWidth', 600)
  await click(page, c.back)
  await expect(page.getByRole('button', { name: c.print, exact: true })).toBeEnabled()
})
test('Retry keeps edits after both encoders fail', async ({ page, browserName }) => {
  await edit(page, browserName)
  await click(page, c.filters.sepia)
  await page.evaluate(() => {
    const original = HTMLCanvasElement.prototype.toBlob
    let failures = 2
    HTMLCanvasElement.prototype.toBlob = function (callback, type, quality) {
      if (failures-- > 0) return callback(null)
      original.call(this, callback, type, quality)
    }
  })
  await click(page, c.print)
  await expect(page.getByText(c.exportError)).toBeVisible()
  await expect(page.getByRole('button', { name: c.filters.sepia })).toHaveAttribute(
    'aria-pressed',
    'true',
  )
  await click(page, c.retry)
  await expect(page.getByRole('img', { name: c.strip })).toHaveJSProperty('naturalWidth', 1200, {
    timeout: 20000,
  })
})
