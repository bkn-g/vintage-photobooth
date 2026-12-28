import { layouts, type LayoutId } from './layouts'
import { filtered, trimFilters, type Filter } from './filters'
import { brand } from '../brand'
import { copy as c } from '../copy'
import { crop } from '../camera/capture'
import { background, preload, decorate, footer, type Style } from './art'
export type Art = Style & {
  layout: LayoutId
  photos: HTMLCanvasElement[]
  filter: Filter
  time: Date
}
let logo: HTMLImageElement
export async function prepareArt() {
  if (!logo) {
    logo = new Image()
    logo.src = brand.logo
  }
  await Promise.all([
    logo.decode(),
    preload(),
    ...['Courier Prime', 'Reenie Beanie', 'Alfa Slab One'].map((name) =>
      document.fonts.load('400 40px "' + name + '"', c.sample + ' 0123456789'),
    ),
  ])
}
export function stamp(date: Date) {
  return [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, '0'),
    String(date.getDate()).padStart(2, '0'),
  ].join('.')
}
export function filename(date: Date, sheet = false) {
  return (
    'vintage-photobooth-' +
    date.toISOString().replace(/[:.]/g, '-') +
    (sheet ? '-print' : '') +
    '.png'
  )
}
export function renderComposition(ctx: CanvasRenderingContext2D, state: Art, scale: number) {
  const { height, slots } = layouts[state.layout]
  const last = slots[slots.length - 1]!,
    foot = last.y + last.h
  ctx.save()
  ctx.scale(scale, scale)
  background(ctx, height, state.frame)
  slots.forEach((slot, i) => {
    const photo = filtered(state.photos[i]!, state.filter)
    const box = crop(photo.width, photo.height, slot)
    ctx.drawImage(photo, box.x, box.y, box.w, box.h, slot.x, slot.y, slot.w, slot.h)
  })
  decorate(ctx, layouts[state.layout], state, foot)
  footer(ctx, state, logo, foot, height, stamp(state.time))
  ctx.restore()
}
export function encode(canvas: HTMLCanvasElement, name: string) {
  return new Promise<File>((resolve, reject) => {
    const fail = () => reject(Error('PNG'))
    const timeout = window.setTimeout(fail, 10000)
    try {
      canvas.toBlob((blob) => {
        clearTimeout(timeout)
        if (!blob?.size) {
          fail()
          return
        }
        resolve(new File([blob], name, { type: 'image/png' }))
      }, 'image/png')
    } catch (e) {
      clearTimeout(timeout)
      reject(e)
    }
  })
}
export async function exportArt(art: Art) {
  // The editor already awaited its artwork and fonts before enabling Print.
  // Release unused filter buffers before allocating a large phone canvas.
  art.photos.forEach((photo) => trimFilters(photo, art.filter))
  const el = document.createElement('canvas')
  const { width, height } = layouts[art.layout]
  el.width = width
  el.height = height
  try {
    renderComposition(el.getContext('2d')!, art, 1)
    return await encode(el, filename(new Date()))
  } finally {
    el.width = el.height = 0
  }
}
