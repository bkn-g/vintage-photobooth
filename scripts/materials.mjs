// Small seamless, repeatable swatches. No external images.
import { deflateSync, crc32 } from 'node:zlib'
import { writeFileSync } from 'node:fs'
let seed = 1964
function rand() {
  seed = (1664525 * seed + 1013904223) >>> 0
  return seed / 4294967296
}
function num(n) {
  const b = Buffer.alloc(4)
  b.writeUInt32BE(n)
  return b
}
function block(name, body) {
  const b = Buffer.concat([Buffer.from(name), body])
  return Buffer.concat([num(body.length), b, num(crc32(b))])
}
function texture(name, w, h, paint) {
  const data = Buffer.alloc(h * (1 + 3 * w))
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const px = paint(x, y)
      for (let c = 0; c < 3; c++)
        data[y * (1 + 3 * w) + x * 3 + c + 1] = Math.max(0, Math.min(255, Math.round(px[c])))
    }
  writeFileSync(
    'public/' + name + '.png',
    Buffer.concat([
      Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
      block('IHDR', Buffer.concat([num(w), num(h), Buffer.from([8, 2, 0, 0, 0])])),
      block('IDAT', deflateSync(data)),
      block('IEND', Buffer.alloc(0)),
    ]),
  )
}
texture('paper', 240, 240, (x, y) => {
  const d = rand() * 11 - 6 - (rand() > 0.994 ? rand() * 49 : 0) + Math.sin(x / 8 + y / 6) * 1.5
  return [243 + d, 232 + d, 209 + d]
})
texture('denim', 128, 128, (x, y) => {
  const d = (rand() - 0.5) * 14 + ((2 * y + x) % 8 < 2 ? 9 : -4)
  return [14 + d, 23 + d, 36 + d]
})
texture('velvet', 512, 384, (x, y) => {
  const a = (y / 384) * Math.PI * 2
  const X = x + Math.sin(a + x / 24) * 1.75 + Math.sin(2 * a) * 1.4
  let d = 0
  for (const [pos, w, v] of [
    [16, 20, 0.45],
    [54, 18, -0.3],
    [87, 26, 1],
    [125, 17, -0.32],
    [155, 9, 0.1],
    [190, 23, 0.8],
    [242, 30, -0.29],
    [282, 20, 1.06],
    [319, 12, -0.32],
    [344, 11, 0.34],
    [386, 25, 0.77],
    [440, 21, -0.3],
    [472, 10, 0.28],
  ]) {
    const f = Math.min(Math.abs(X - pos), 512 - Math.abs(X - pos)) / w
    d += v * Math.exp(-f * f)
  }
  const fiber = (rand() - 0.5) * 10 + (((x + y) % 3) - 1) * 1.8
  return [9 + 24 * d + fiber, 19 + 44 * d + fiber, 37 + 66 * d + fiber]
})
texture('steel', 192, 96, (x, y) => {
  const d = ((y * 79) % 23) - 11 + rand() * 9
  return [178 + d, 177 + d, 167 + d]
})
