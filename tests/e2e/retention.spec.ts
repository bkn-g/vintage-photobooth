import { test, expect, click } from './base'
import { copy as c } from '../../src/copy'
import { prepare, allow, finish } from './camera'
test('The 31st print evicts both parts of the oldest entry', async ({ page, browserName }) => {
  await prepare(page, browserName, 'grid4')
  await allow(page)
  await click(page, c.shoot)
  await finish(page, 4)
  await click(page, c.keep)
  await click(page, c.print)
  await expect(page.getByText(c.save, { exact: true })).toBeVisible({ timeout: 15000 })
  await click(page, c.again)
  await click(page, c.yes)
  await click(page, c.gallery)
  await expect(page.getByRole('button', { name: c.view(1) })).toBeVisible()
  await page.evaluate(
    () =>
      new Promise<void>((resolve, reject) => {
        const open = indexedDB.open('vintage-prints')
        open.onerror = () => reject(open.error)
        open.onsuccess = () => {
          const db = open.result
          const t = db.transaction(['prints', 'originals'], 'readwrite')
          const store = t.objectStore('prints'),
            originals = t.objectStore('originals')
          const first = store.getAll()
          first.onsuccess = () => {
            const row = first.result[0]
            const bytes = originals.get(row.id)
            bytes.onsuccess = () => {
              for (let i = 0; i < 29; i++) {
                const id = 'old-' + i
                store.put({ ...row, id, time: i })
                originals.put(bytes.result, id)
              }
            }
          }
          t.oncomplete = () => {
            db.close()
            resolve()
          }
          t.onabort = () => reject(t.error)
        }
      }),
  )
  await click(page, c.back)
  await click(page, c.start)
  await click(page, c.layout.grid4)
  await allow(page)
  await click(page, c.shoot)
  await finish(page, 4)
  await click(page, c.keep)
  await click(page, c.print)
  await expect(page.getByText(c.full)).toBeVisible({ timeout: 15000 })
  const keys = await page.evaluate(
    () =>
      new Promise<IDBValidKey[][]>((resolve, reject) => {
        const open = indexedDB.open('vintage-prints')
        open.onerror = () => reject(open.error)
        open.onsuccess = () => {
          const db = open.result
          const tx = db.transaction(['prints', 'originals'])
          const a = tx.objectStore('prints').getAllKeys(),
            b = tx.objectStore('originals').getAllKeys()
          tx.oncomplete = () => {
            db.close()
            resolve([a.result, b.result])
          }
          tx.onabort = () => reject(tx.error)
        }
      }),
  )
  expect(keys[0]).toEqual(keys[1])
  expect(keys[0]).toHaveLength(30)
  expect(keys[0]).not.toContain('old-0')
  await click(page, c.again)
  await click(page, c.yes)
  await click(page, c.gallery)
  await click(page, c.clear)
  await page.getByRole('dialog').getByRole('button', { name: c.clear }).click()
  await expect(page.getByText(c.empty)).toBeVisible()
})
