import { test, expect, click, shot } from './base'
import { mn } from '../../src/i18n/mn'
test('Нүүр ба загвар', async ({ page }) => {
  await page.goto('/')
  await expect(page.getByText(mn.privacy)).toBeVisible()
  await shot(page, 'start')
  await click(page, mn.start)
  await expect(page.getByText(mn.choose)).toBeVisible()
  await shot(page, 'layouts')
  await click(page, mn.layout.grid6)
  await expect(page.getByRole('status')).toContainText('6 зураг')
  await click(page, mn.back)
  await expect(page.getByText(mn.privacy)).toBeVisible()
})
