import type { Slot } from '../canvas/layouts'
export function crop(width: number, height: number, target: Pick<Slot, 'w' | 'h'>) {
  if (Math.min(width, height, target.w, target.h) <= 0) throw new RangeError('dimensions')
  const f = Math.min(width / target.w, height / target.h),
    w = f * target.w,
    h = f * target.h
  return { x: (width - w) / 2, y: (height - h) / 2, w, h }
}
export function capture(video: HTMLVideoElement, slot: Slot, mirror: boolean) {
  const box = crop(video.videoWidth, video.videoHeight, slot)
  const canvas = document.createElement('canvas')
  canvas.width = slot.w
  canvas.height = slot.h
  const ctx = canvas.getContext('2d', { willReadFrequently: true })
  if (!ctx) throw Error('canvas')
  if (mirror) {
    ctx.translate(slot.w, 0)
    ctx.scale(-1, 1)
  }
  ctx.drawImage(video, box.x, box.y, box.w, box.h, 0, 0, slot.w, slot.h)
  return canvas
}
export function classify(reason: unknown): 'denied' | 'missing' | 'busy' | 'unsupported' {
  const name = reason instanceof Error ? reason.name : ''
  if (['NotAllowedError', 'SecurityError', 'PermissionDeniedError'].includes(name)) return 'denied'
  if (['NotFoundError', 'DevicesNotFoundError', 'OverconstrainedError'].includes(name))
    return 'missing'
  if (['TypeError', 'NotSupportedError'].includes(name)) return 'unsupported'
  return 'busy'
}
