// app/components/cabinet/bally/art.ts
// The two 1979 Ballys: sun-faded reel symbols, and the wood, wallpaper and wear
// around them. Original drawings, constant strings only. Gradient ids carry a
// by- prefix: SVG ids are global to the page.
import { lg, range, rg } from '~/components/cabinet/svg'
import { mulberry32 } from '~/engine'

export const BALLY_DEFS = [
  lg('by-red', [[0, '#d9705a'], [0.5, '#b8402f'], [1, '#7c2219']]),
  lg('by-gold', [[0, '#eccb80'], [0.5, '#c8963e'], [1, '#80561c']]),
  lg('by-blue', [[0, '#5f7f97'], [1, '#2c4256']]),
  rg('by-orange', [[0, '#f0bc78'], [0.55, '#d3833a'], [1, '#8f4a18']]),
  rg('by-skin', [[0, '#f6d2ae'], [0.7, '#e0a67e'], [1, '#b87552']]),
  lg('by-plume', [[0, '#f0a08c'], [1, '#b8454a']]),
  lg('by-pale', [[0, '#fbe9d2'], [1, '#dfa48c']]),
  rg('by-blonde', [[0, '#fbf0c8'], [0.6, '#ecc878'], [1, '#b98638']]),
  rg('by-plum', [[0, '#ab82a6'], [0.55, '#74496f'], [1, '#3e2239']])
].join('')

const INK = '#3a1f14'
const PAPER = '#f1e0b4'
const SEVEN = 'M18 14h66v18L54 90H30L58 36H34v8H18z'
const leaf = (d: string): string => `<path d="${d}" fill="#77834b" stroke="${INK}" stroke-width="1.500"/>`

/** One ostrich plume: a soft, frilly edge that curls over at the tip. */
const plume = (turn: number, fill: string, tall = 1): string =>
  `<g transform="rotate(${turn} 50 46) translate(50 46) scale(1 ${tall}) translate(-50 -46)"><path d="M50 46c-5-3-9-7-7-11-5-2-6-7-3-10-4-3-4-8 0-10-2-5 1-9 5-9 1-5 8-7 13-4 6 3 6 11 1 14 4 2 4 7 1 9 3 3 2 8-2 9 1 5-4 9-8 12z" fill="${fill}" stroke="${INK}" stroke-width="1.300" stroke-linejoin="round"/><path d="M50 44Q47 22 53 9q3-4 5 0" stroke="${PAPER}" stroke-width="1.300" fill="none" opacity=".75"/></g>`
const curl = (x: number, y: number, r: number): string =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="url(#by-blonde)" stroke="${INK}" stroke-width="1.300"/><path d="M${x - r * 0.5} ${y}a${r * 0.5} ${r * 0.5} 0 1 1 ${r * 0.6} ${r * 0.5}" fill="none" stroke="#a8742c" stroke-width="1.200"/>`
const CURLS: [number, number, number][] = [[29, 50, 8], [71, 50, 8], [25, 62, 8.5], [75, 62, 8.5], [27, 75, 8], [73, 75, 8], [33, 86, 6.5], [67, 86, 6.5]]

/** Big Lulu: a platinum-blonde Las Vegas showgirl, as a sign painter did her in 1973. */
export const LULU = `${plume(-58, 'url(#by-plume)', 0.9)}${plume(58, 'url(#by-plume)', 0.9)}${plume(-30, 'url(#by-pale)')}${plume(30, 'url(#by-pale)')}${plume(0, 'url(#by-plume)', 1.05)}<path d="M43 82h14v15H43z" fill="#cf9068"/><path d="M33 95q17 8 34 0" stroke="url(#by-gold)" stroke-width="5" fill="none"/>${CURLS.map(c => curl(...c)).join('')}<path d="M32 60c0-18 36-18 36 0 0 18-8 29-18 29S32 78 32 60z" fill="url(#by-skin)" stroke="${INK}" stroke-width="1.800"/><path d="M30 57c1-18 39-18 40 0-6-7-13-9-20-5-7-4-14-2-20 5z" fill="url(#by-blonde)" stroke="${INK}" stroke-width="1.500"/><path d="M31 46l5-9 5 5 4-8 5 6 5-6 4 8 5-5 5 9q-19-8-38 0z" fill="url(#by-gold)" stroke="${INK}" stroke-width="1.500" stroke-linejoin="round"/><path d="M50 26l2.400 5.200 5.600.6-4.200 3.800 1.200 5.600-5-2.900-5 2.900 1.200-5.600-4.200-3.800 5.600-.6z" fill="#fff6e0" stroke="${INK}" stroke-width="1"/><circle cx="37" cy="42" r="1.600" fill="#fff6e0"/><circle cx="63" cy="42" r="1.600" fill="#fff6e0"/><path d="M36 63q5-6 10 0zM54 63q5-6 10 0z" fill="#3f8a86"/><path d="M36 64q5-4 10 0M54 64q5-4 10 0" fill="none" stroke="${INK}" stroke-width="2" stroke-linecap="round"/><path d="M36 64l-3-3M39 62l-2-3.500M64 64l3-3M61 62l2-3.500" stroke="${INK}" stroke-width="1.400" stroke-linecap="round"/><circle cx="37.500" cy="72" r="4" fill="#d9705a" opacity=".5"/><circle cx="62.500" cy="72" r="4" fill="#d9705a" opacity=".5"/><circle cx="59" cy="75" r="1" fill="${INK}"/><path d="M42 76q4-3 8-1 4-2 8 1-3 8-8 8t-8-8z" fill="url(#by-red)" stroke="${INK}" stroke-width="1"/><path d="M44 77q6 2 12 0-6 4-12 0z" fill="#fff6e0"/>`

export const BALLY_SYMBOLS: Record<string, string> = {
  LU: LULU,
  S7: `<path d="${SEVEN}" fill="${INK}" stroke="${INK}" stroke-width="13" stroke-linejoin="round"/><path d="${SEVEN}" fill="${PAPER}" stroke="${PAPER}" stroke-width="7" stroke-linejoin="round"/><path d="${SEVEN}" fill="url(#by-red)"/><path d="M24 20h50" stroke="#fff" stroke-width="3" opacity=".4"/>`,
  BAR: `<rect x="3" y="28" width="94" height="44" rx="6" fill="${INK}"/><rect x="7" y="32" width="86" height="36" rx="4" fill="url(#by-blue)" stroke="${PAPER}" stroke-width="2.500"/><text x="51" y="61" text-anchor="middle" font-family="Bungee, Impact, sans-serif" font-size="29" letter-spacing="2" fill="${PAPER}">BAR</text>`,
  BE: `<circle cx="50" cy="88" r="8" fill="url(#by-gold)" stroke="${INK}" stroke-width="2"/><path d="M50 8c22 0 26 20 27 40 1 16 5 22 13 30H10c8-8 12-14 13-30 1-20 5-40 27-40z" fill="url(#by-gold)" stroke="${INK}" stroke-width="2.500"/><path d="M12 76h76" stroke="${INK}" stroke-width="3"/><path d="M34 26q-6 18-6 34" stroke="#fff" stroke-width="5" fill="none" opacity=".4" stroke-linecap="round"/><path d="M24 52h52" stroke="#b8402f" stroke-width="6" opacity=".7"/>`,
  PL: `<path d="M50 22c30-8 40 18 34 40S62 92 50 90 22 84 16 62 20 14 50 22z" fill="url(#by-plum)" stroke="${INK}" stroke-width="2"/><path d="M50 24q-6 30 2 62" stroke="${INK}" stroke-width="1.500" fill="none" opacity=".5"/>${leaf('M50 22q6-16 26-14-6 16-26 14z')}`,
  OR: `<circle cx="50" cy="54" r="37" fill="url(#by-orange)" stroke="${INK}" stroke-width="2"/>${[[36, 48], [58, 66], [66, 44], [44, 72], [52, 38]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.500" fill="${INK}" opacity=".5"/>`).join('')}${leaf('M50 18q12-16 30-8-8 14-30 8z')}`,
  CH: `<path d="M34 60Q38 26 64 14M68 62Q70 34 64 14" stroke="#77834b" stroke-width="4" fill="none"/>${leaf('M64 14q20-10 30 6-18 10-30-6z')}<circle cx="32" cy="72" r="19" fill="url(#by-red)" stroke="${INK}" stroke-width="2"/><circle cx="70" cy="74" r="19" fill="url(#by-red)" stroke="${INK}" stroke-width="2"/><ellipse cx="26" cy="65" rx="5" ry="3.500" fill="#fff" opacity=".5"/><ellipse cx="64" cy="67" rx="5" ry="3.500" fill="#fff" opacity=".5"/>`,
  BL: '<path d="M44 50h12" stroke="#b39a68" stroke-width="2" opacity=".6"/>'
}

/** A silver dollar, for the tray. */
export const DOLLAR = `<circle cx="50" cy="50" r="46" fill="#b9b2a2" stroke="#4d473b" stroke-width="3"/><circle cx="50" cy="50" r="37" fill="none" stroke="#6f6857" stroke-width="2" stroke-dasharray="3 3"/><text x="50" y="68" text-anchor="middle" font-family="Georgia, serif" font-weight="700" font-size="52" fill="#5d5646">$</text><path d="M18 34q10-18 30-22" stroke="#fff" stroke-width="6" fill="none" opacity=".6" stroke-linecap="round"/>`

const css = (w: number, h: number, body: string): string =>
  `url("data:image/svg+xml;utf8,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${body}</svg>`)}")`

/** Wood grain: noise stretched along the board. */
export const wood = (seed: number, dark: string, light: string, plank = 0): string => css(480, 800,
  `<rect width="480" height="800" fill="${light}"/><filter id="g" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".07 .004" numOctaves="4" seed="${seed}"/><feColorMatrix values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 3.400 -1.350" result="n"/><feFlood flood-color="${dark}"/><feComposite in2="n" operator="in"/></filter><rect width="480" height="800" filter="url(#g)"/>${plank === 0 ? '' : range(480 / plank).map(i => `<path d="M${i * plank + 1.5} 0v800" stroke="#0b0503" stroke-width="4" opacity=".75"/><path d="M${i * plank + 5} 0v800" stroke="#fff" opacity=".12"/>`).join('')}`)

/** Flocked diamonds, avocado and gold. */
export const DIAMONDS = css(120, 160, `<rect width="120" height="160" fill="#4c5a34"/><path d="M60 4l54 76-54 76L6 80z" fill="#3a4727" stroke="#c4a24a" stroke-width="2"/><path d="M60 38l26 42-26 42-26-42z" fill="#8b6f2c" stroke="#d6b964" stroke-width="1.500"/><path d="M0-22l16 22L0 22zM120-22L104 0l16 22zM0 138l16 22-16 22zM120 138l-16 22 16 22z" fill="#8b6f2c" stroke="#d6b964"/><circle cx="60" cy="80" r="7" fill="#d6b964"/>`)

/** Decades of rings, keys and elbows on the glass. */
export function wear(seed: number, w: number, h: number): string {
  const rnd = mulberry32(seed)
  const lines = range(46).map(() => {
    const a = rnd() * 80 - 40
    const b = rnd() * 90 - 45
    return `<path d="M${(rnd() * w).toFixed(0)} ${(rnd() * h).toFixed(0)}q${(a / 2 + rnd() * 8).toFixed(0)} ${(b / 2).toFixed(0)} ${a.toFixed(0)} ${b.toFixed(0)}" stroke="${rnd() > 0.35 ? '#fff4d8' : '#1a0c04'}" stroke-width="${(0.5 + rnd() * 1.2).toFixed(1)}" fill="none" opacity="${(0.15 + rnd() * 0.4).toFixed(2)}"/>`
  }).join('')
  return css(w, h, `<filter id="d" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".011 .02" numOctaves="4" seed="${seed}"/><feColorMatrix values="0 0 0 0 .2 0 0 0 0 .11 0 0 0 0 .04 0 0 0 2.200 -1.150"/></filter><rect width="${w}" height="${h}" filter="url(#d)" opacity=".5"/>${lines}`)
}
