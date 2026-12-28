import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { Resvg } from '@resvg/resvg-js'
import { brand } from '../src/brand.ts'
const art = readFileSync('public' + brand.logo, 'utf8')
  .replace(/<svg [^>]+>/, '')
  .replace('</svg>', '')
const dir = 'public/icons'
mkdirSync(dir, { recursive: true })
for (const [file, n] of [
  ['icon-192', 192],
  ['icon-512', 512],
  ['maskable', 512],
  ['apple-touch-icon', 180],
]) {
  const svg =
    '<svg width="' +
    n +
    '" height="' +
    n +
    '" viewBox="0 0 512 512" xmlns="http://www.w3.org/2000/svg"><path fill="' +
    brand.colors.navy +
    '" d="M0 0H512V512H0Z"/><rect x="35" y="91" width="442" height="330" rx="35" fill="' +
    brand.colors.cream +
    '" stroke="' +
    brand.colors.steel +
    '" stroke-width="12"/><rect x="52" y="108" width="408" height="296" rx="25" fill="none" stroke="' +
    brand.colors.red +
    '" stroke-width="4"/><g transform="translate(71 182) scale(.77)">' +
    art +
    '</g><g fill="' +
    brand.colors.red +
    '"><path d="M160 145H352V154H160ZM160 358H352V367H160Z"/></g></svg>'
  writeFileSync(dir + '/' + file + '.png', new Resvg(svg).render().asPng())
}
