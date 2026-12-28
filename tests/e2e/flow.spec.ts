import { test, expect, click, shot } from './base'
import { copy as c } from '../../src/copy'
import { layoutIds, layouts } from '../../src/canvas/layouts'
import { prepare, allow, finish } from './camera'
import { readFile } from 'node:fs/promises'
import type { Page } from '@playwright/test'
async function dimensions(page: Page, button: string) {
  const promise = page.waitForEvent('download', { timeout: 15000 })
  await click(page, button)
  const file = await promise
  const bytes = await readFile(await file.path())
  return [bytes.readUInt32BE(16), bytes.readUInt32BE(20)]
}
for (const id of layoutIds)
  test('Print ' + id, async ({ page, browserName }) => {
    const layout = layouts[id]
    await prepare(page, browserName, id)
    await allow(page)
    await click(page, c.shoot)
    await finish(page, layout.slots.length)
    await click(page, c.keep)
    await click(page, c.filters.sepia)
    if (id === 'strip4') await shot(page, 'studio')
    await click(page, c.print)
    await expect(page.getByRole('button', { name: c.save })).toBeVisible({ timeout: 20000 })
    expect(await dimensions(page, c.save)).toEqual([layout.width, layout.height])
    await shot(page, 'print-' + id)
    expect(await dimensions(page, c.sheet)).toEqual([
      id.startsWith('strip') ? 2400 : 1200,
      layout.height,
    ])
    if (id === 'strip4') {
      await click(page, c.again)
      await click(page, c.yes)
      await click(page, c.gallery)
      await expect(page.getByRole('button', { name: c.view(1) })).toBeVisible()
      await shot(page, 'album')
      await click(page, c.view(1))
      await shot(page, 'detail')
      expect(await dimensions(page, c.save)).toEqual([layout.width, layout.height])
      await click(page, c.remove)
      await page.getByRole('dialog').getByRole('button', { name: c.remove }).click()
      await expect(page.getByText(c.empty)).toBeVisible()
    }
  })
