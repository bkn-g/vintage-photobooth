import { test, expect } from 'vitest'
import { layouts, layoutIds } from '../../src/canvas/layouts'
import { initial, reducer } from '../../src/state/session'
test.each(layoutIds)('%s slots stay within bounds and do not overlap', (id) => {
  const { width, height, slots } = layouts[id]
  for (const [i, a] of slots.entries()) {
    expect(a.x >= 0 && a.y >= 0 && a.x + a.w <= width && a.y + a.h < height).toBe(true)
    for (const b of slots.slice(i + 1))
      expect(a.x + a.w <= b.x || b.x + b.w <= a.x || a.y + a.h <= b.y || b.y + b.h <= a.y).toBe(
        true,
      )
  }
})
test('Start and go home', () => {
  const s = reducer(initial, { type: 'begin' })
  expect(s.screen).toBe('layout')
  expect(reducer(s, { type: 'home' })).toEqual(initial)
})
