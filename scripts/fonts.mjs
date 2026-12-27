import { openSync } from 'fontkit'
import { readdirSync } from 'node:fs'
for (const [family, weight] of [
  ['montserrat', 900],
  ['nunito', 600],
  ['nunito', 800],
  ['caveat', 700],
]) {
  const root = 'node_modules/@fontsource/' + family + '/files/'
  const fonts = readdirSync(root)
    .filter((f) => f.endsWith('-' + weight + '-normal.woff2'))
    .map((f) => openSync(root + f))
  const missing = [...'ӨөҮүЁё'].filter(
    (c) => !fonts.some((f) => f.hasGlyphForCodePoint(c.codePointAt(0))),
  )
  console.log(family, weight, missing.length ? missing.join('') : 'OK')
  if (missing.length) process.exitCode = 1
}
