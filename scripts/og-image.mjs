#!/usr/bin/env node
// Build public/og-image.svg, the picture people see when they share a link.
// It borrows the real casino floor: the room and every machine's art are read
// from the built site, so the picture can't drift away from the game.
//
//   pnpm generate && pnpm smoke      (in one terminal)
//   node scripts/og-image.mjs        (in another; URL=... overrides the address)
//
// Then capture http://localhost:8788/og-image.svg at 1200x630 as og-image.png.

import { readFileSync, writeFileSync } from 'node:fs'
import puppeteer from 'puppeteer-core'

const URL_ = process.env.URL ?? 'http://localhost:8788/'
const CHROME = process.env.CHROME_PATH ?? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
// name, center x, width, bottom y
const LINE_UP = [
  ['Series E 3-Line', 120, 206, 552], ['Potion Party', 1080, 206, 552],
  ['Dragon\'s Hoard', 339, 234, 572], ['Temple of Gold', 861, 234, 572],
  ['Wonder Wheel', 600, 292, 594]
]

const browser = await puppeteer.launch({ executablePath: CHROME, headless: true })
const page = await browser.newPage()
await page.setViewport({ width: 1440, height: 900 })
await page.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }])
await page.goto(URL_, { waitUntil: 'networkidle0' })
await page.waitForSelector('.mc')
const floor = await page.evaluate(async () => {
  const jpeg = c => c.toDataURL('image/jpeg', 0.85)
  // The vintage scenes are photographs; the share picture has to carry its own copy.
  const inline = async (src) => {
    if (src.startsWith('data:')) return src
    const blob = await (await fetch(src)).blob()
    return new Promise((done) => {
      const r = new FileReader()
      r.onload = () => done(r.result)
      r.readAsDataURL(blob)
    })
  }
  const machine = async (el, name, vars) => {
    const scene = el.querySelector('.ms-scene')
    const css = getComputedStyle(vars)
    return {
      name,
      vintage: el.querySelector('.ms').classList.contains('is-vintage'),
      scene: scene.tagName === 'CANVAS' ? jpeg(scene) : await inline(scene.src),
      hero: el.querySelector('.ms-hero').src,
      sides: [...el.querySelectorAll('.ms-side')].map(i => i.src),
      trim: css.getPropertyValue('--trim').trim() || '#ff5ab4',
      glow: css.getPropertyValue('--glow').trim() || '#ff3a9a'
    }
  }
  const cards = await Promise.all([...document.querySelectorAll('.mc')].map(el => machine(el, el.querySelector('.mc-name').textContent.trim(), el)))
  const featured = [...document.querySelectorAll('.ms')].find(m => m.closest('.mc') === null)
  cards.push(await machine(featured.parentElement, 'Wonder Wheel', featured.parentElement))
  return { cards, room: jpeg(document.querySelector('.room canvas')) }
})
await browser.close()

const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;')
const font = readFileSync(new URL('../public/fonts/Bungee-Regular.woff2', import.meta.url)).toString('base64')
const defs = []
const cabinet = ([name, x, w, bottom], n) => {
  const m = floor.cards.find(c => c.name.toLowerCase() === name.toLowerCase())
  if (m === undefined) throw new Error(`${name} is not on the floor`)
  const h = w * 1.18
  const left = x - w / 2
  const top = bottom - h
  const p = w * 0.045
  const sw = w - p * 2
  const sh = sw * 0.8
  const sy = top + w * 0.235
  const img = (src, cx, cy, s, deg = 0) => `<image href="${esc(src)}" x="${cx - s / 2}" y="${cy - s / 2}" width="${s}" height="${s}" transform="rotate(${deg} ${cx} ${cy})"/>`
  defs.push(`<linearGradient id="t${n}" x2="1" y2=".5"><stop stop-color="#fff"/><stop offset=".15" stop-color="${m.trim}"/><stop offset=".4" stop-color="#241038"/><stop offset=".62" stop-color="${m.trim}"/><stop offset=".75" stop-color="#fff"/><stop offset="1" stop-color="${m.trim}"/></linearGradient>
<clipPath id="c${n}"><rect x="${left + p}" y="${sy}" width="${sw}" height="${sh}" rx="${w * 0.03}"/></clipPath>`)
  const deckY = (sy + sh + p * 0.7 + bottom - p) / 2
  const size = Math.min(w * 0.088, sw * 1.28 / name.length)
  return `<g${m.vintage ? ' filter="url(#old)"' : ''}>
<ellipse cx="${x}" cy="${bottom}" rx="${w * 0.62}" ry="${w * 0.12}" fill="${m.glow}" opacity=".7" filter="url(#blur)"/>
<rect x="${left}" y="${top}" width="${w}" height="${h}" rx="${w * 0.09}" fill="${m.glow}" filter="url(#blur)" opacity=".85"/>
<rect x="${left}" y="${top}" width="${w}" height="${h}" rx="${w * 0.09}" fill="url(#t${n})" stroke="#0a0418" stroke-width="2"/>
<rect x="${left + p}" y="${top + p}" width="${sw}" height="${w * 0.165}" rx="${w * 0.06}" fill="#14062a"/>
<rect x="${left + p + 4}" y="${top + p + 4}" width="${sw - 8}" height="${w * 0.165 - 8}" rx="${w * 0.05}" fill="none" stroke="#ffe9a0" stroke-width="3" stroke-linecap="round" stroke-dasharray="0 8"/>
<text x="${x}" y="${top + p + w * 0.0825 + size * 0.36}" font-size="${size}" text-anchor="middle" fill="#fff3c0">${esc(name.toUpperCase())}</text>
<g clip-path="url(#c${n})"><image href="${esc(m.scene)}" x="${left + p - sh * 0.18}" y="${sy}" width="${sh * 1.6}" height="${sh}" preserveAspectRatio="xMidYMid slice"/>
${img(m.sides[0], left + p + sw * 0.17, sy + sh * 0.76, sh * 0.42, -9)}${img(m.sides[1], left + p + sw * 0.83, sy + sh * 0.76, sh * 0.42, 9)}${img(m.hero, x, sy + sh * 0.47, sh * 0.82)}</g>
<rect x="${left + p}" y="${sy + sh + p * 0.7}" width="${sw}" height="${bottom - p - sy - sh - p * 0.7}" rx="${w * 0.03}" fill="#1c0a34"/>
<rect x="${x - w * 0.2}" y="${deckY - w * 0.052}" width="${w * 0.4}" height="${w * 0.104}" rx="${w * 0.052}" fill="#d01838" stroke="#fff3a8" stroke-width="2.5"/>
<text x="${x}" y="${deckY + w * 0.025}" font-size="${w * 0.07}" text-anchor="middle" fill="#fff">PLAY</text>
</g>`
}
const cabinets = LINE_UP.map(cabinet).join('\n')
writeFileSync(new URL('../public/og-image.svg', import.meta.url), `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630" font-family="Bungee, sans-serif">
<!-- Generated by scripts/og-image.mjs from the real casino floor. Don't edit by hand. -->
<defs><style>@font-face{font-family:Bungee;src:url(data:font/woff2;base64,${font}) format("woff2")}</style>
<filter id="blur" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="18"/></filter>
<filter id="old" x="-20%" y="-20%" width="140%" height="140%"><feColorMatrix type="saturate" values=".7"/></filter>
<linearGradient id="gold" x2="0" y2="1"><stop stop-color="#fffde0"/><stop offset=".45" stop-color="#ffd23f"/><stop offset=".7" stop-color="#ff9a3a"/><stop offset="1" stop-color="#fff0a0"/></linearGradient>
<linearGradient id="floor" x2="0" y2="1"><stop stop-color="#0a0418" stop-opacity="0"/><stop offset="1" stop-color="#0a0418"/></linearGradient>
${defs.join('\n')}</defs>
<image href="${floor.room}" width="1200" height="675" preserveAspectRatio="xMidYMid slice"/>
<rect y="470" width="1200" height="160" fill="url(#floor)"/>
<rect x="120" y="22" width="960" height="176" rx="40" fill="#ff3a9a" filter="url(#blur)"/>
<rect x="120" y="22" width="960" height="176" rx="40" fill="#1c0838" stroke="#ff3a9a" stroke-width="7"/>
<rect x="134" y="36" width="932" height="148" rx="28" fill="none" stroke="#9af0ff" stroke-width="7" stroke-linecap="round" stroke-dasharray="0 16.300"/>
<text x="600" y="121" font-size="88" text-anchor="middle" fill="#5a0a3a" textLength="850" lengthAdjust="spacingAndGlyphs">SLOTS SIMULATOR</text>
<text x="600" y="116" font-size="88" text-anchor="middle" fill="url(#gold)" textLength="850" lengthAdjust="spacingAndGlyphs">SLOTS SIMULATOR</text>
<text x="600" y="160" font-size="25" text-anchor="middle" fill="#fff">Twelve machines. All the math the casino hides.</text>
${cabinets}
<text x="600" y="622" font-size="16" letter-spacing="3" text-anchor="middle" fill="#ffe27a">METAINCOGNITA · PLAY MONEY ONLY</text>
</svg>
`)
console.log('wrote public/og-image.svg')
