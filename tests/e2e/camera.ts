import type { Page } from '@playwright/test'
import { click, expect } from './base'
import { copy as c } from '../../src/copy'
import type { LayoutId } from '../../src/canvas/layouts'
export async function prepare(page: Page, engine: string, id: LayoutId) {
  if (engine === 'webkit')
    await page.addInitScript(() => {
      const mock = async () => {
        const el = document.createElement('canvas')
        el.width = 800
        el.height = 600
        const ctx = el.getContext('2d')!
        function paint() {
          ctx.fillStyle = '#23686c'
          ctx.fillRect(0, 0, 800, 600)
          ctx.fillStyle = '#edbc5f'
          ctx.beginPath()
          ctx.arc(345, 200, 120, 0, 7)
          ctx.fill()
          ctx.fillStyle = '#753135'
          ctx.fillRect(0, 380, 800, 220)
        }
        paint()
        const media = el.captureStream(15)
        const timer = setInterval(() => {
          if (media.active) paint()
          else clearInterval(timer)
        }, 60)
        return media
      }
      Object.defineProperty(navigator, 'mediaDevices', {
        configurable: true,
        value: { getUserMedia: mock, enumerateDevices: async () => [] },
      })
    })
  await page.clock.install()
  await page.goto('/')
  await click(page, c.start)
  await click(page, c.layout[id])
}
export async function allow(page: Page) {
  await click(page, c.allow)
  const shutter = page.getByRole('button', { name: c.shoot, exact: true })
  await expect(shutter).toBeEnabled({ timeout: 18000 })
  await expect(shutter).toBeInViewport({ ratio: 1 })
}
export async function finish(page: Page, n: number) {
  await page.clock.runFor(n * 3300 + 500)
  await expect(page.getByText(c.review, { exact: true })).toBeVisible()
}
