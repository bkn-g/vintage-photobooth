export type Slot = { x: number; y: number; w: number; h: number }
export type Layout = { width: number; height: number; slots: Slot[] }
function slots(xs: number[], ys: number[], w: number, h: number) {
  return ys.flatMap((y) => xs.map((x) => ({ x, y, w, h })))
}
export const layouts = {
  strip4: { width: 1200, height: 3600, slots: slots([60], [60, 850, 1640, 2430], 1080, 760) },
  strip3: { width: 1200, height: 3600, slots: slots([60], [60, 1120, 2180], 1080, 1030) },
  grid4: { width: 1200, height: 1800, slots: slots([50, 615], [50, 815], 535, 735) },
  grid6: { width: 1200, height: 1800, slots: slots([50, 615], [50, 560, 1070], 535, 480) },
} satisfies Record<string, Layout>
export type LayoutId = keyof typeof layouts
export const layoutIds = Object.keys(layouts) as LayoutId[]
