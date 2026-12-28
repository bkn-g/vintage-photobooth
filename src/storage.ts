import type { LayoutId } from './canvas/layouts'
import { encode, filename } from './canvas/render'
export type Item = { id: string; file: File; time: number; layout: LayoutId }
type Entry = Omit<Item, 'file'> & { preview: ArrayBuffer }
type Row = Entry | Item
export function openGallery() {
  return new Promise<IDBDatabase>((resolve, reject) => {
    const req = indexedDB.open('vintage-prints', 2)
    req.onupgradeneeded = (e) => {
      if (e.oldVersion < 1)
        req.result.createObjectStore('prints', { keyPath: 'id' }).createIndex('time', 'time')
      req.result.createObjectStore('originals')
    }
    req.onsuccess = () => {
      const db = req.result
      db.onversionchange = () => db.close()
      resolve(db)
    }
    req.onerror = () => reject(req.error)
    req.onblocked = () => reject(Error('blocked'))
  })
}
async function gallery<T>(
  action: (prints: IDBObjectStore, originals: IDBObjectStore, done: (x: T) => void) => void,
  mode: IDBTransactionMode = 'readonly',
) {
  const db = await openGallery()
  try {
    return await new Promise<T>((resolve, reject) => {
      const tx = db.transaction(['prints', 'originals'], mode)
      let result: T
      tx.oncomplete = () => resolve(result)
      tx.onabort = () => reject(tx.error)
      tx.onerror = () => reject(tx.error)
      action(tx.objectStore('prints'), tx.objectStore('originals'), (value) => {
        result = value
      })
    })
  } finally {
    db.close()
  }
}
// Write raw PNG bytes for compatibility with temporary WebKit profiles.
// Keep previews small so a gallery visit never decodes thirty full strips.
async function thumbnail(file: File) {
  const el = document.createElement('canvas'),
    img = new Image(),
    url = URL.createObjectURL(file)
  try {
    img.src = url
    await img.decode()
    el.width = 200
    el.height = Math.round((img.naturalHeight * 200) / img.naturalWidth)
    el.getContext('2d')!.drawImage(img, 0, 0, el.width, el.height)
    return await (await encode(el, file.name)).arrayBuffer()
  } finally {
    el.width = el.height = 0
    URL.revokeObjectURL(url)
  }
}
let writes = Promise.resolve()
function png(bytes: ArrayBuffer, id: string) {
  return new File([bytes], id, { type: 'image/png' })
}
export async function list() {
  await writes
  const rows = await gallery<Row[]>((prints, _, done) => {
    const q = prints.index('time').getAll()
    q.onsuccess = () => done(q.result.reverse())
  })
  return rows.map((row): Item =>
    'file' in row
      ? row
      : { id: row.id, layout: row.layout, time: row.time, file: png(row.preview, row.id) },
  )
}
export async function fullSize(item: Item) {
  const bytes = await gallery<ArrayBuffer | undefined>((_, originals, done) => {
    const q = originals.get(item.id)
    q.onsuccess = () => done(q.result)
  })
  // Old gallery records contain the original File directly.
  return bytes ? { ...item, file: png(bytes, item.id) } : item
}
export function remove(id?: string) {
  return gallery<void>((prints, originals, done) => {
    for (const store of [prints, originals]) {
      if (id) store.delete(id)
      else store.clear()
    }
    done()
  }, 'readwrite')
}
export function remember(item: Item) {
  const task = writes.then(async () => {
    const { id, file, time, layout } = item
    const [bytes, preview] = await Promise.all([file.arrayBuffer(), thumbnail(file)])
    return gallery<boolean>((prints, originals, done) => {
      prints.put({ id, preview, time, layout } satisfies Entry)
      originals.put(bytes, id)
      const req = prints.index('time').getAllKeys()
      req.onsuccess = () => {
        const old = req.result.slice(0, -30)
        old.forEach((key) => {
          prints.delete(key)
          originals.delete(key)
        })
        done(old.length > 0)
      }
    }, 'readwrite')
  })
  // The caller reports failed saves, and subsequent attempts can still run.
  writes = task.then(
    () => undefined,
    () => undefined,
  )
  return task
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
