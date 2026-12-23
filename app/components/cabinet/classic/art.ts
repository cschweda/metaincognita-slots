// app/components/cabinet/classic/art.ts
// Reel symbols for the three "classics with a shine": Diamond Doubler, Sevens
// Ablaze and Stock Rush. Original drawings, constant strings only (v-html).
// Gradient ids carry a cl- prefix: SVG ids are global to the page.
import { lg, range, rg, shadow } from '~/components/cabinet/svg'

export const CLASSIC_DEFS = [
  lg('cl-gold', [[0, '#fffbd0'], [0.3, '#ffd84a'], [0.55, '#ee9010'], [0.75, '#ffd65a'], [1, '#9a4a00']]),
  lg('cl-red', [[0, '#ff9a8a'], [0.45, '#f0143a'], [1, '#7a0018']]),
  lg('cl-blue', [[0, '#bfe4ff'], [0.45, '#1f78e8'], [1, '#07308f']]),
  lg('cl-violet', [[0, '#ecd4ff'], [0.45, '#8a34e0'], [1, '#3d0a8a']]),
  lg('cl-brown', [[0, '#d89a5a'], [0.45, '#8a4a20'], [1, '#42200a']]),
  lg('cl-green', [[0, '#d0ffb0'], [0.5, '#2cb84a'], [1, '#0a5a24']]),
  lg('cl-fire', [[0, '#fff59a'], [0.4, '#ff9a1a'], [1, '#e0102a']]),
  lg('cl-ice', [[0, '#ffffff'], [0.4, '#b4ecff'], [0.7, '#3aa8f0'], [1, '#1448a8']]),
  rg('cl-cherry', [[0, '#ffd0d0'], [0.4, '#f5183c'], [1, '#7a0018']]),
  rg('cl-replay', [[0, '#d8f6ff'], [0.4, '#1f8cf0'], [1, '#0a2f9a']]),
  shadow('cl-sh')
].join('')

const wrap = (body: string): string => `<g filter="url(#cl-sh)">${body}</g>`
const SEVEN = 'M14 10h76v19Q60 52 56 93H26Q29 57 57 33H33l-2 10H14z'
const seven = (fill: string, rim = '#fff3b0', behind = ''): string => wrap(`${behind}
<path d="${SEVEN}" fill="#2a0008" stroke="#2a0008" stroke-width="10" stroke-linejoin="round"/>
<path d="${SEVEN}" fill="url(#${fill})" stroke="${rim}" stroke-width="4" stroke-linejoin="round"/>
<path d="M20 15h64" stroke="#fff" stroke-width="4" opacity=".7" stroke-linecap="round"/>`)
/** Bars run wider than their box: these reels are wider than they are tall. */
const bars = (n: number, fill: string): string => wrap(range(n).map((i) => {
  const h = n === 1 ? 44 : n === 2 ? 35 : 28
  const y = 50 - (n * h + (n - 1) * 5) / 2 + i * (h + 5)
  return `<rect x="-14" y="${y}" width="128" height="${h}" rx="7" fill="url(#${fill})" stroke="url(#cl-gold)" stroke-width="4"/>`
    + `<path d="M-8 ${y + 5}h116" stroke="#fff" stroke-width="3" opacity=".45" stroke-linecap="round"/>`
    + `<text x="52" y="${y + h * 0.78}" text-anchor="middle" font-family="Bungee, Impact, sans-serif" font-size="${h * 0.8}" letter-spacing="6" fill="#fff" stroke="#14001c" stroke-width="4" paint-order="stroke">BAR</text>`
}).join(''))
const cherries = wrap(`<path d="M32 62Q38 28 66 12Q66 36 70 60" stroke="url(#cl-green)" stroke-width="5" fill="none"/><path d="M64 14q18-14 32 2-16 12-32-2z" fill="url(#cl-green)" stroke="#0a3a14"/>
${[31, 71].map(x => `<circle cx="${x}" cy="70" r="22" fill="url(#cl-cherry)" stroke="#4a0010" stroke-width="1.500"/><ellipse cx="${x - 7}" cy="62" rx="6" ry="4" fill="#fff" opacity=".8"/>`).join('')}`)
export const DIAMOND = wrap(`<path d="M24 10h52l22 27-48 57L2 37z" fill="url(#cl-ice)" stroke="#0a3a8a" stroke-width="2.500" stroke-linejoin="round"/><path d="M2 37h96M24 10l10 27 16 57 16-57 10-27M34 37l16-27 16 27" stroke="#fff" stroke-width="2" fill="none" opacity=".9"/><path d="M24 10l10 27H2z" fill="#fff" opacity=".6"/><path d="M50 10l16 27H34z" fill="#fff" opacity=".25"/><path d="M90-4l4 11 11 4-11 4-4 11-4-11-11-4 11-4z" fill="#fff" stroke="#7ac8ff"/>`)
const WILD = `${DIAMOND}<g filter="url(#cl-sh)"><path d="M-6 60q56 12 112 0v24q-56 12-112 0z" fill="url(#cl-red)" stroke="url(#cl-gold)" stroke-width="3"/><text x="50" y="83" text-anchor="middle" font-family="Bungee, Impact, sans-serif" font-size="19" fill="#fff" stroke="#3a0014" stroke-width="4" paint-order="stroke">WILD ×2</text></g>`
const FLAMES = `<g>${range(9).map(i => `<path class="cl-flame" style="animation-delay:-${(i * 0.17).toFixed(2)}s" d="M${10 + i * 10} 102q-20-26-7-50 2 14 9 13-2-28 13-46-2 22 9 35 8 24-9 48z" fill="url(#cl-fire)" stroke="#e0102a" stroke-width=".6" opacity=".95" transform="translate(-6 ${i % 2 ? -14 : -2})"/>`).join('')}</g>`
export const FLAMING_SEVEN = seven('cl-red', '#fff27a', FLAMES)
const bell = wrap('<circle cx="50" cy="88" r="9" fill="url(#cl-gold)" stroke="#6a3200" stroke-width="1.500"/><path d="M50 6c22 0 27 20 28 41 1 16 5 22 13 30H9c8-8 12-14 13-30 1-21 6-41 28-41z" fill="url(#cl-gold)" stroke="#6a3200" stroke-width="2"/><path d="M12 76h76" stroke="#6a3200" stroke-width="3"/><path d="M34 24q-7 18-7 36" stroke="#fff" stroke-width="6" fill="none" opacity=".7" stroke-linecap="round"/>')
const melon = wrap(`<path d="M2 34q48 26 96 0-4 54-48 54T2 34z" fill="url(#cl-green)" stroke="#063a14" stroke-width="2"/><path d="M11 38q39 20 78 0-6 40-39 40T11 38z" fill="url(#cl-red)" stroke="#eaffd0" stroke-width="3"/>${[[30, 55], [44, 61], [58, 61], [71, 54], [50, 71]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="2.500" ry="4.500" fill="#1a0408"/>`).join('')}`)
const replay = wrap('<circle cx="50" cy="50" r="44" fill="url(#cl-replay)" stroke="#fff" stroke-width="4"/><path d="M73 41A26 26 0 1 0 75 59" stroke="#fff" stroke-width="10" fill="none"/><path d="M84 20v28H57z" fill="#fff"/>')
const BLANK = '<path d="M38 50h24" stroke="#8a90a8" stroke-width="3" opacity=".45"/>'

const SHARED = { CH: cherries, BL: BLANK }
export const DIAMOND_SYMBOLS: Record<string, string> = {
  ...SHARED, DW: WILD, S7: seven('cl-red'), B3: bars(3, 'cl-red'), B2: bars(2, 'cl-blue'), B1: bars(1, 'cl-violet')
}
export const SEVENS_SYMBOLS: Record<string, string> = {
  ...SHARED, F7: FLAMING_SEVEN, S7: seven('cl-red', '#fff'), B3: bars(3, 'cl-red'), B2: bars(2, 'cl-blue'), B1: bars(1, 'cl-brown')
}
export const STOCK_SYMBOLS: Record<string, string> = {
  ...SHARED, R7: seven('cl-red', '#fff'), BB: bars(1, 'cl-blue'), BE: bell, RP: replay, WM: melon
}
