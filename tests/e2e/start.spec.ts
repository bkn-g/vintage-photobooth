import { test, expect, click, shot } from './base'
import { copy as mn } from '../../src/copy'
test('Front and format board', async ({ page }) => {
  await page.goto('/')
  await expect(page.getByText(mn.privacy)).toBeVisible()
  await shot(page, 'start')
  await click(page, mn.start)
  await expect(page.getByText(mn.choose)).toBeVisible()
  await shot(page, 'layouts')
  await click(page, mn.layout.grid6)
  await expect(page.getByText(mn.permission)).toBeVisible()
  await click(page, mn.back)
  await click(page, mn.back)
  await expect(page.getByText(mn.privacy)).toBeVisible()
})
