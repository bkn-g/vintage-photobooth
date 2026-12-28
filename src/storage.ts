import type { LayoutId } from './canvas/layouts'
import { encode, filename } from './canvas/render'
export type Item = { id: string; file: File; time: number; layout: LayoutId }
export function openGallery() {
  return new Promise<IDBDatabase>((resolve, reject) => {
    const req = indexedDB.open('vintage-prints', 1)
    req.onupgradeneeded = () =>
      req.result.createObjectStore('prints', { keyPath: 'id' }).createIndex('time', 'time')
    req.onsuccess = () => resolve(req.result)
    req.onerror = () => reject(req.error)
    req.onblocked = () => reject(Error('blocked'))
  })
}
async function gallery<T>(
  action: (s: IDBObjectStore, done: (x: T) => void) => void,
  mode: IDBTransactionMode = 'readonly',
) {
  const db = await openGallery()
  try {
    return await new Promise<T>((resolve, reject) => {
      const tx = db.transaction('prints', mode)
      let result: T
      tx.oncomplete = () => resolve(result)
      tx.onabort = () => reject(tx.error)
      tx.onerror = () => reject(tx.error)
      action(tx.objectStore('prints'), (x) => {
        result = x
      })
    })
  } finally {
    db.close()
  }
}
export function list() {
  return gallery<Item[]>((s, done) => {
    const q = s.index('time').getAll()
    q.onsuccess = () => done(q.result.reverse())
  })
}
export function remove(id?: string) {
  return gallery<void>((s, done) => {
    if (id) s.delete(id)
    else s.clear()
    done()
  }, 'readwrite')
}
export function remember(item: Item) {
  return gallery<boolean>((s, done) => {
    s.put(item)
    const req = s.index('time').getAllKeys()
    req.onsuccess = () => {
      const old = req.result.slice(0, -30)
      old.forEach((id) => s.delete(id))
      done(old.length > 0)
    }
  }, 'readwrite')
}
export async function sheet(item: Item) {
  const name = filename(new Date(item.time), true)
  if (item.layout.startsWith('grid')) return new File([item.file], name, { type: 'image/png' })
  const canvas = document.createElement('canvas'),
    img = new Image(),
    url = URL.createObjectURL(item.file)
  try {
    img.src = url
    await img.decode()
    canvas.width = 2400
    canvas.height = 3600
    const ctx = canvas.getContext('2d')!
    ctx.drawImage(img, 0, 0)
    ctx.drawImage(img, 1200, 0)
    ctx.fillStyle = '#88857a'
    ctx.fillRect(1200, 0, 1, 3600)
    return await encode(canvas, name)
  } finally {
    URL.revokeObjectURL(url)
    canvas.width = canvas.height = 0
  }
}
