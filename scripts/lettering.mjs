import { openSync } from 'fontkit'
import { readFileSync, writeFileSync } from 'node:fs'
const font = openSync(
  'node_modules/@fontsource/alfa-slab-one/files/alfa-slab-one-latin-400-normal.woff2',
)
const letters = font.layout('PHOTOBOOTH')
const tracking = 100
const scale = 444 / (letters.advanceWidth + (letters.glyphs.length - 1) * tracking)
let x = 0
const paths = letters.glyphs
  .map((g, i) => {
    const path = '<path transform="translate(' + x + ' 0)" d="' + g.path.toSVG() + '"/>'
    x += letters.positions[i].xAdvance + tracking
    return path
  })
  .join('')
const svg = readFileSync('public/logo.svg', 'utf8').replace(
  /<g id="letters".*?<\/g>/,
  '<g id="letters" fill="#132138" transform="translate(18 171) scale(' +
    scale +
    ' -0.054)">' +
    paths +
    '</g>',
)
writeFileSync('public/logo.svg', svg)
