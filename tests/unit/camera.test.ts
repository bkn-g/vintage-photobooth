import { test, expect } from 'vitest'
import { crop, classify } from '../../src/camera/capture'
import { initial, reducer } from '../../src/state/session'
test('Center crop', () => {
  expect(crop(1600, 900, { w: 100, h: 100 })).toEqual({ x: 350, y: 0, w: 900, h: 900 })
  expect(crop(600, 1200, { w: 300, h: 200 })).toEqual({ x: 0, y: 400, w: 600, h: 400 })
  expect(() => crop(0, 0, { w: 1, h: 1 })).toThrow()
})
test('Camera failures', () => {
  expect(classify(new DOMException('', 'NotAllowedError'))).toBe('denied')
  expect(classify(new DOMException('', 'NotFoundError'))).toBe('missing')
  expect(classify(new TypeError())).toBe('unsupported')
  expect(classify(new Error())).toBe('busy')
})
test('Cancel a retake without losing photos', () => {
  const photos = [{} as HTMLCanvasElement]
  const s = reducer({ ...initial, photos, screen: 'review' }, { type: 'retake', index: 0 })
  expect(reducer(s, { type: 'back' }).photos).toBe(photos)
  expect(reducer(s, { type: 'back' }).screen).toBe('review')
})
