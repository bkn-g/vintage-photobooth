import { test, expect, vi, afterEach } from 'vitest'
import { filters, filterPixels } from '../../src/canvas/filters'
import { filename } from '../../src/canvas/render'
afterEach(() => vi.unstubAllGlobals())
test.each(filters)('%s is reproducible and does not mutate the capture', (f) => {
  class Pixels {
    colorSpace = 'srgb' as const
    constructor(
      public data: Uint8ClampedArray<ArrayBuffer>,
      public width: number,
      public height: number,
    ) {}
  }
  vi.stubGlobal('ImageData', Pixels)
  const a = new Pixels(new Uint8ClampedArray([150, 40, 20, 231]), 1, 1) as ImageData
  const output = filterPixels(a, f)
  expect([...a.data]).toEqual([150, 40, 20, 231])
  expect(output.data[3]).toBe(231)
  expect(output.data).toEqual(filterPixels(a, f).data)
  expect(output.data === a.data).toBe(false)
  expect(output.data[0] === a.data[0] && output.data[1] === a.data[1]).toBe(f === 'original')
})
test('Safe name', () =>
  expect(filename(new Date(0))).toBe('vintage-photobooth-1970-01-01T00-00-00-000Z.png'))
