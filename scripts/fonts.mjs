import { openSync } from 'fontkit'
for (const [family, weight] of [
  ['alfa-slab-one', 400],
  ['libre-franklin', 500],
  ['libre-franklin', 700],
  ['courier-prime', 400],
  ['reenie-beanie', 400],
]) {
  const font = openSync(
    'node_modules/@fontsource/' +
      family +
      '/files/' +
      family +
      '-latin-' +
      weight +
      '-normal.woff2',
  )
  const missing = [...'Vintage Photobooth 0123456789'].filter(
    (c) => !font.hasGlyphForCodePoint(c.codePointAt(0)),
  )
  if (missing.length) throw Error(family + ' missing ' + missing.join(''))
  console.log(family, weight, 'OK')
}
