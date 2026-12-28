export const filters = ['original', 'mono', 'sepia', 'warm', 'cool', 'faded', 'soft'] as const
export type Filter = (typeof filters)[number]
// Repeatable emulsion grain keeps the preview and the exported image identical.
export function filterPixels(src: ImageData, filter: Filter): ImageData {
  const p = new Uint8ClampedArray(src.data)
  if (filter !== 'original') {
    let seed = 6392
    for (let i = 0; i < p.length; i += 4) {
      const r = p[i]!,
        g = p[i + 1]!,
        b = p[i + 2]!,
        y = 0.299 * r + 0.587 * g + 0.114 * b
      let R = r,
        G = g,
        B = b
      seed = (Math.imul(1664525, seed) + 1013904223) >>> 0
      const grain = (seed / 4294967296 - 0.5) * 15
      switch (filter) {
        case 'mono': {
          const v = 10 + 1.038 * y + grain
          R = v
          G = v * 0.984
          B = v * 0.966
          break
        }
        case 'sepia':
          R = y * 1.08 + 16
          G = y * 0.984 + 11
          B = y * 0.816 + 12
          break
        case 'warm':
          R = r * 1.025 + 14
          G = g * 0.987 + 7
          B = b * 0.9 + 3
          break
        case 'cool':
          R = r * 0.91 + 1
          G = g * 0.98 + 5
          B = b * 1.02 + 12
          break
        case 'faded':
          R = r * 0.655 + y * 0.18 + 36 + grain
          G = g * 0.646 + y * 0.18 + 27 + grain
          B = b * 0.588 + y * 0.18 + 29 + grain
          break
        case 'soft':
          R = r * 0.78 + y * 0.1 + 24
          G = g * 0.78 + y * 0.1 + 22
          B = b * 0.78 + y * 0.1 + 24
      }
      p[i] = R
      p[i + 1] = G
      p[i + 2] = B
    }
  }
  return new ImageData(p, src.width, src.height)
}
const cache = new WeakMap<HTMLCanvasElement, Map<Filter, HTMLCanvasElement>>()
export function trimFilters(src: HTMLCanvasElement, keep?: Filter) {
  const bucket = cache.get(src)
  if (!bucket) return
  for (const [key, layer] of bucket) {
    if (key === keep) continue
    layer.width = layer.height = 0
    bucket.delete(key)
  }
  if (!bucket.size) cache.delete(src)
}
export function release(src: HTMLCanvasElement) {
  trimFilters(src)
  src.width = src.height = 0
}
export function filtered(src: HTMLCanvasElement, mode: Filter) {
  if (mode === 'original') return src
  let bucket = cache.get(src)
  if (!bucket) {
    bucket = new Map()
    cache.set(src, bucket)
  }
  const found = bucket.get(mode)
  if (found) return found
  const temp = document.createElement('canvas')
  temp.width = src.width
  temp.height = src.height
  const data = src.getContext('2d')!.getImageData(0, 0, src.width, src.height)
  temp.getContext('2d')!.putImageData(filterPixels(data, mode), 0, 0)
  // Bound the cache per exposure for small devices.
  if (bucket.size >= 3) {
    const first = bucket.keys().next().value
    if (first) {
      bucket.get(first)!.width = 0
      bucket.delete(first)
    }
  }
  bucket.set(mode, temp)
  return temp
}
