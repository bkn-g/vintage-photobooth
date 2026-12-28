import { copy as c } from '../copy'
import type { Layout } from './layouts'
export type Frame = keyof typeof c.frames
export type Motif = keyof typeof c.motifs
export type Sticker = { kind: Motif; id: number; x: number; y: number; size: number; angle: number }
export type Style = { frame: Frame; caption: string; date: boolean; stickers: Sticker[] }
export const frames = Object.keys(c.frames) as Frame[]
export const motifs = Object.keys(c.motifs) as Motif[]
const assets = new Map<string, HTMLImageElement>()
export function stickerURL(k: Motif) {
  return '/stickers/' + k + '.svg'
}
export async function preload() {
  await Promise.all(
    [...motifs.map(stickerURL), '/denim.png', '/paper.png'].map(async (url) => {
      if (!assets.has(url)) {
        const el = new Image()
        el.src = url
        assets.set(url, el)
      }
      await assets.get(url)!.decode()
    }),
  )
}
const grounds = {
  white: '#fff',
  film: '#181714',
  check: '#fcf3db',
  ribbon: '#f8e0d4',
  stars: '#141931',
  news: '#f5eeda',
  winter: '#184b41',
  kraft: '#c69762',
  lace: '#28355c',
}
type Context = CanvasRenderingContext2D
export function background(ctx: Context, h: number, f: Frame) {
  ctx.fillStyle = grounds[f]
  ctx.fillRect(0, 0, 1200, h)
  if (f === 'news' || f === 'kraft' || f === 'lace') {
    ctx.fillStyle = ctx.createPattern(
      assets.get(f === 'lace' ? '/denim.png' : '/paper.png')!,
      'repeat',
    )!
    ctx.globalCompositeOperation = f === 'lace' ? 'source-over' : 'multiply'
    ctx.fillRect(0, 0, 1200, h)
    ctx.globalCompositeOperation = 'source-over'
  }
}
function motif(ctx: Context, kind: Motif, x: number, y: number, d: number, a = 0) {
  ctx.save()
  ctx.translate(x, y)
  ctx.rotate(a)
  ctx.drawImage(assets.get(stickerURL(kind))!, -d / 2, -d / 2, d, d)
  ctx.restore()
}
function lace(ctx: Context, x: number, y: number, r: number) {
  ctx.save()
  ctx.translate(x, y)
  ctx.strokeStyle = '#fff6dd'
  ctx.lineWidth = 2
  for (let i = 0; i < 16; i++) {
    ctx.rotate(Math.PI / 8)
    ctx.beginPath()
    ctx.ellipse(0, r / 2, r / 6, r / 2, 0, 0, Math.PI * 2)
    ctx.stroke()
  }
  for (const n of [0.3, 0.82, 0.94]) {
    ctx.beginPath()
    ctx.arc(0, 0, n * r, 0, Math.PI * 2)
    ctx.stroke()
  }
  ctx.restore()
}
export function decorate(ctx: Context, l: Layout, style: Style, foot: number) {
  const f = style.frame,
    h = l.height
  if (f === 'film') {
    ctx.fillStyle = '#d9c5a1'
    ctx.font = '400 25px "Courier Prime"'
    for (const x of [0, 1200]) {
      ctx.save()
      ctx.translate(x === 0 ? 29 : 1171, x === 0 ? 0 : h)
      ctx.rotate(x === 0 ? Math.PI / 2 : -Math.PI / 2)
      for (let i = 0; i < h - 60; i += 450) {
        ctx.fillText((x === 0 ? c.roll : c.analog) + '   ' + String(11 + i / 450), i + 20, 7)
        for (let j = 0; j < 8; j++) ctx.fillRect(i + 251 + j * 6, -10, j % 3 === 0 ? 4 : 2, 20)
        for (let j = 0; j < 3; j++) {
          ctx.beginPath()
          ctx.roundRect(i + 332 + j * 39, -11, 26, 22, 4)
          ctx.fill()
        }
      }
      ctx.restore()
    }
  } else if (f === 'check') {
    ctx.fillStyle = '#ac2521'
    for (let y = 0; y < h; y += 25)
      for (let x = y % 50; x < 1200; x += 50)
        if (x < 50 || x >= 1150 || y < 50 || y >= h - 50 || (y > foot + 12 && y < foot + 50))
          ctx.fillRect(x, y, 25, 25)
  } else if (f === 'ribbon') {
    ctx.fillStyle = '#933b44'
    for (const x of [20, 32, 1168, 1180]) ctx.fillRect(x, 0, 4, h)
    for (const b of l.slots) if (b.x < 100) motif(ctx, 'bow', 77, b.y, 142, -0.18)
    motif(ctx, 'bow', 1114, h - 92, 140, 0.13)
  } else if (f === 'stars' || f === 'winter') {
    for (let y = 8; y < h - 12; y += 85)
      for (const x of [24, 1176]) motif(ctx, f === 'stars' ? 'star' : 'snow', x, y, 42, y * 0.02)
    for (const x of [83, 1117]) motif(ctx, f === 'stars' ? 'moon' : 'snow', x, h - 62, 98, 0.26)
  } else if (f === 'news') {
    ctx.fillStyle = '#221b14'
    ctx.font = '400 25px "Courier Prime"'
    for (const x of [14, 1170]) {
      ctx.save()
      ctx.translate(x, 15)
      ctx.rotate(Math.PI / 2)
      ctx.fillText(c.news.repeat(10), 0, 0)
      ctx.restore()
    }
    ctx.fillRect(50, 18, 1100, 4)
    ctx.fillRect(50, 28, 1100, 2)
  } else if (f === 'lace') {
    for (let y = 0; y < h + 60; y += 83) lace(ctx, 22, y, 53)
    for (let x = 0; x < 1250; x += 70) lace(ctx, x, h - 10, 38)
  } else if (f === 'kraft') {
    ctx.strokeStyle = '#67482d'
    ctx.setLineDash([12, 8])
    ctx.lineWidth = 3
    ctx.strokeRect(21, 21, 1158, h - 42)
    ctx.setLineDash([])
    for (const b of l.slots) {
      ctx.save()
      ctx.translate(b.x + 49, b.y + 12)
      ctx.rotate(-0.42)
      ctx.fillStyle = '#eed698b8'
      ctx.fillRect(-76, -21, 158, 42)
      ctx.restore()
    }
  }
  for (const v of style.stickers) motif(ctx, v.kind, v.x, v.y, v.size, v.angle)
}
export function footer(
  ctx: Context,
  style: Style,
  logo: HTMLImageElement,
  foot: number,
  height: number,
  time: string,
) {
  const dark = ['stars', 'film', 'winter', 'lace'].includes(style.frame)
  const center = foot + (height - foot) / 2
  ctx.fillStyle = dark ? '#fff3db' : '#211b18'
  if (dark) ctx.fillRect(89, center - 57, 278, 114)
  ctx.drawImage(logo, 96, center - 49, 264, 98)
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  if (style.caption) {
    ctx.font = '400 112px "Reenie Beanie"'
    const size = Math.min(112, (112 * 715) / Math.max(1, ctx.measureText(style.caption).width))
    ctx.font = '400 ' + size + 'px "Reenie Beanie"'
    ctx.fillText(style.caption, 757, center - (style.date ? 24 : 0), 720)
  }
  if (style.date) {
    ctx.font = '400 42px "Courier Prime"'
    ctx.fillText(time, 775, center + (style.caption ? 46 : 4))
  }
}
