// app/components/cabinet/bally/roomArt.ts
// The three old machines as they stand in the back room, seen whole. The two Ballys
// follow the cabinet and door drawings in Bally's parts catalog for the E-1202 and
// E-1203; the giant is imagination. Constant drawings plus the live jackpots, never
// user text. Gradient ids carry an rm- prefix: SVG ids are global to the page.
import { lg, range, rg } from '~/components/cabinet/svg'
import { BALLY_SYMBOLS, LULU } from './art'

export const ROOM_DEFS = [
  '<linearGradient id="rm-chrome" x2=".25" y2="1"><stop stop-color="#fafcff"/><stop offset=".22" stop-color="#8d959c"/><stop offset=".4" stop-color="#f4f7f9"/><stop offset=".62" stop-color="#737b83"/><stop offset=".8" stop-color="#dfe5ea"/><stop offset="1" stop-color="#596067"/></linearGradient>',
  '<linearGradient id="rm-brass" x2=".25" y2="1"><stop stop-color="#d8b878"/><stop offset=".5" stop-color="#7e5c2c"/><stop offset="1" stop-color="#c39c5a"/></linearGradient>',
  '<linearGradient id="rm-wood"><stop stop-color="#3a1f10"/><stop offset=".12" stop-color="#6d4022"/><stop offset=".5" stop-color="#5a3219"/><stop offset=".9" stop-color="#6d4022"/><stop offset="1" stop-color="#2c160b"/></linearGradient>',
  '<linearGradient id="rm-steel"><stop stop-color="#8d8a80"/><stop offset=".4" stop-color="#fffef2"/><stop offset="1" stop-color="#6d6a62"/></linearGradient>',
  lg('rm-gold', [[0, '#f6dc96'], [0.45, '#b98232'], [0.6, '#e8c272'], [1, '#7a4e1c']]),
  lg('rm-red', [[0, '#b5442f'], [1, '#701c18']]),
  lg('rm-teal', [[0, '#3d8080'], [1, '#174044']]),
  lg('rm-drum', [[0, '#8f8468'], [0.3, '#fff6d8'], [0.7, '#f3e6bd'], [1, '#7d7154']]),
  lg('rm-round', [[0, '#0d0603'], [0.3, '#0d060300'], [0.66, '#0d060300'], [1, '#0d0603']]),
  rg('rm-knob', [[0, '#ff9a80'], [0.45, '#cf2f22'], [1, '#6a0f0c']]),
  rg('rm-halo', [[0, '#ffcf7a'], [1, '#ffcf7a00']], '.5 .5 .5')
].join('')

const SIGN = 'var(--font-sign)'
const at = (n: number): string => n.toFixed(1)
export const bulb = (x: number, y: number, i: number, r = 9): string =>
  `<circle class="rm-bulb rm-b${i % 3}" cx="${at(x)}" cy="${at(y)}" r="${r}" fill="#ffe9a8" stroke="#7a4310" stroke-width="2"/>`
export const bulbRow = (x1: number, y1: number, x2: number, y2: number, n: number): string =>
  range(n).map(i => bulb(x1 + (x2 - x1) * i / (n - 1), y1 + (y2 - y1) * i / (n - 1), i)).join('')

/** Painted sunbeams behind the lettering on a sheet of glass. */
export function beams(id: string, cx: number, cy: number, x: number, y: number, w: number, h: number, a: string, b: string): string {
  const far = 1400
  return `<clipPath id="${id}"><rect x="${x}" y="${y}" width="${w}" height="${h}"/></clipPath><g clip-path="url(#${id})"><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${a}"/>${range(18).map((i) => {
    const t = i * Math.PI / 9
    return `<path d="M${cx} ${cy}L${at(cx + far * Math.cos(t))} ${at(cy + far * Math.sin(t))}L${at(cx + far * Math.cos(t + 0.17))} ${at(cy + far * Math.sin(t + 0.17))}z" fill="${b}"/>`
  }).join('')}</g>`
}

/** A circus tent: stripes flaring from the crown, each ending in a scallop. */
export function tent(top: [number, number], foot: [number, number], y1: number, y2: number, n = 12): string {
  const x = (e: [number, number], i: number): number => e[0] + i * (e[1] - e[0]) / n
  const drop = (y2 - y1) * 0.6
  return range(n).map((i) => {
    const [a, b, c, d] = [x(top, i), x(top, i + 1), x(foot, i), x(foot, i + 1)]
    return `<path d="M${at(a)} ${y1}Q${at((a * 2 + c) / 3)} ${at(y1 + drop)} ${at(c)} ${y2}A${at((d - c) / 2)} 26 0 0 0 ${at(d)} ${y2}Q${at((b * 2 + d) / 3)} ${at(y1 + drop)} ${at(b)} ${y1}z" fill="${i % 2 ? '#efd9a6' : '#a63a2b'}" stroke="#5a1c12" stroke-width="2"/>`
  }).join('')
}

/** The sunburst of beams and bulbs behind the giant's head. */
export const burst = (cx: number, cy: number, r: number): string => range(15).map((i) => {
  const a = (-168 + i * 156 / 14) * Math.PI / 180
  const p = (t: number, k: number): string => `${at(cx + Math.cos(t) * k)} ${at(cy + Math.sin(t) * k)}`
  return `<path d="M${cx} ${cy}L${p(a - 0.05, r)}L${p(a + 0.05, r)}z" fill="${i % 2 ? '#efd9a6' : '#c4562f'}"/>${bulb(cx + Math.cos(a) * (r + 8), cy + Math.sin(a) * (r + 8), i, 10)}`
}).join('')

/** Number drums, like an odometer's. */
const drums = (x: number, y: number, digits: string, w = 20, h = 29, size = 20): string =>
  `<rect x="${x - 3}" y="${y - 3}" width="${digits.length * (w + 1) + 5}" height="${h + 6}" rx="3" fill="#120905"/>${[...digits].map((d, i) =>
    `<rect x="${x + i * (w + 1)}" y="${y}" width="${w}" height="${h}" rx="2" fill="url(#rm-drum)"/><text x="${x + w / 2 + i * (w + 1)}" y="${y + h * 0.76}" text-anchor="middle" font-family="Georgia, serif" font-weight="700" font-size="${size}" fill="#1c120a">${d}</text>`).join('')}`

/** Reels standing still: three symbols showing on each. */
function reels(x: number, y: number, w: number, h: number, cols: string[]): string {
  const rw = w / cols.length
  const s = Math.min(rw, h / 3) * 0.86
  return `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#0b0604"/>${cols.map((col, r) => {
    const left = x + r * rw
    return `<rect x="${at(left + 1.5)}" y="${y}" width="${at(rw - 3)}" height="${h}" fill="#ecdcb0"/>${col.split(' ').map((id, k) =>
      `<g transform="translate(${at(left + (rw - s) / 2)} ${at(y + h / 6 * (k * 2 + 1) - s / 2)}) scale(${(s / 100).toFixed(3)})">${BALLY_SYMBOLS[id] ?? ''}</g>`).join('')}`
  }).join('')}<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="url(#rm-round)"/>`
}
const grille = (x: number, y: number, w: number, n: number): string =>
  range(n).map(i => `<path d="M${x} ${at(y + i * 4.5)}h${w}" stroke="#0006" stroke-width="2"/>`).join('')
const say = (x: number, y: number, size: number, words: string): string =>
  `<text x="${x}" y="${y}" text-anchor="middle" font-family="Georgia, serif" font-weight="700" font-size="${size}" fill="#fff0c4" stroke="#2a0d07" stroke-width="4" paint-order="stroke">${words}</text>`

const stand = (h: number, trim: string, round: number): string =>
  `<path d="M50 ${h - 6}h324v262H50z" fill="url(#rm-wood)"/><rect x="76" y="${h + 22}" width="272" height="188" rx="${round}" fill="#1d0f0899" stroke="${trim}" stroke-width="5"/><circle cx="326" cy="${h + 116}" r="6" fill="${trim}"/><path d="M50 ${h + 228}h324v28H50z" fill="${trim}"/>`

interface Look {
  id: string
  name: string
  size: number
  /** height of the top glass */
  top: number
  silver: boolean
  paint: [string, string, string]
  cols: string[]
  sign: string
  belly: (y: number) => string
}
function machine(m: Look): { box: string, body: string } {
  const round = m.silver ? 16 : 0
  const trim = m.silver ? 'url(#rm-chrome)' : 'url(#rm-brass)'
  const [a, b, ink] = m.paint
  const y = 70 + m.top
  const h = y + 650
  const plate = (top: number, tall: number, r = round): string => `<rect x="50" y="${top}" width="324" height="${tall}" rx="${r}" fill="${trim}"/>`
  return {
    box: `0 0 470 ${h + 275}`,
    body: `${stand(h, trim, m.silver ? 14 : 0)}
<path d="M394 ${y + 330}Q440 ${y + 300} 430 ${y + 120}" fill="none" stroke="url(#rm-steel)" stroke-width="13" stroke-linecap="round"/><circle cx="430" cy="${y + 108}" r="23" fill="#17120f"/><circle cx="423" cy="${y + 100}" r="7" fill="#fff8"/><rect x="380" y="${y + 300}" width="34" height="74" rx="${m.silver ? 14 : 3}" fill="${trim}"/>
<path d="M187 8h66v8h-66zM183 55h74v9h-74z" fill="${trim}"/><path d="M191 16h58v20h-58z" fill="#ffd45a"/><path d="M191 36h58v19h-58z" fill="#fff4d6"/>
<rect x="36" y="62" width="352" height="${h - 70}" rx="${round / 2}" fill="url(#rm-wood)"/>${range(9).map(i => `<path d="M${40 + i * 43} 64q${i % 2 ? 7 : -6} ${h / 2} 0 ${h - 76}" fill="none" stroke="#2a130855" stroke-width="3"/>`).join('')}
${plate(76, m.top)}${beams(`rm-t-${m.id}`, 212, 76 + m.top, 62, 88, 300, m.top - 24, a, b)}<text x="212" y="${m.silver ? 142 : 126}" text-anchor="middle" font-family="${SIGN}" font-size="${m.size}" fill="#fff0c4" stroke="${ink}" stroke-width="6" paint-order="stroke">${m.name}</text>${m.sign}
${plate(y + 14, 234)}<rect x="66" y="${y + 30}" width="292" height="176" rx="${round / 2}" fill="#0f0805"/>${reels(73, y + 37, 278, 162, m.cols)}
${plate(y + 214, 32, 0)}${grille(54, y + 220, 316, 6)}<circle cx="336" cy="${y + 230}" r="15" fill="url(#rm-knob)" stroke="${m.silver ? '#eee' : '#e8c98a'}" stroke-width="3"/>
${plate(y + 256, 204)}${beams(`rm-b-${m.id}`, 212, y + 440, 64, y + 270, 296, 176, a, b)}${m.belly(y + 270)}
${plate(y + 468, 34, 0)}${m.silver ? grille(54, y + 474, 316, 6) : `<text x="212" y="${y + 491}" text-anchor="middle" font-family="Georgia, serif" font-size="16" font-weight="700" fill="#2a1608">Dollar play</text>`}
<path d="M84 ${y + 514}H340L${m.silver ? `354 ${y + 560}Q212 ${y + 606} 70 ${y + 560}` : `350 ${y + 576}H74`}z" fill="${trim}"/><path d="M106 ${y + 524}H318L324 ${y + 546}Q212 ${y + (m.silver ? 572 : 556)} 100 ${y + 546}z" fill="#140b07"/>${range(7).map(i => `<ellipse cx="${150 + i * 20}" cy="${y + 547 - (i % 3) * 4}" rx="12" ry="6" fill="#d8d8cc" stroke="#6e6a5e" stroke-width="1.5"/>`).join('')}
<path d="M28 ${h - 22}h368v18H28z" fill="#1d0f08"/>`
  }
}
const five = (n: number): string => String(Math.max(0, Math.floor(n))).padStart(5, '0').slice(-5)

/** Square corners and brass. `lit` is the jackpot the next coin plays for. */
export const threeLine = (upper: number, lower: number, lit: 'upper' | 'lower'): { box: string, body: string } => machine({
  id: '3line', name: 'Series E 3-Line', size: 34, top: 140, silver: false,
  paint: ['#8e2f22', '#c8742f', '#4a120e'],
  cols: ['BE PL S7', 'PL BE BAR', 'PL BAR OR', 'PL BE PL', 'OR PL CH'],
  sign: `${say(135, 150, 13, lit === 'upper' ? 'Lit jackpot' : 'Next jackpot')}${drums(84, 162, five(upper))}${say(290, 150, 13, lit === 'lower' ? 'Lit jackpot' : 'Next jackpot')}${drums(239, 162, five(lower))}`,
  belly: y => say(212, y + 52, 25, 'One coin, one line.') + say(212, y + 84, 25, 'Three coins, all three.') + say(212, y + 130, 17, 'Five sevens win the lit jackpot')
})
/** Taller, rounder, and silver all over. */
export const multiplier = (jackpot: number): { box: string, body: string } => machine({
  id: 'mult', name: 'Series E Multiplier', size: 27, top: 230, silver: true,
  paint: ['#2f5a34', '#8a9a45', '#1b3a20'],
  cols: ['OR S7 BE', 'PL CH BE', 'BAR PL PL', 'OR S7 OR'],
  sign: [1, 2, 3].map(n => `<rect x="${n * 92 - 14}" y="164" width="84" height="56" rx="9" fill="${n === 3 ? '#d0692a' : '#1d140c'}" stroke="#e9eef2" stroke-width="3"/>${say(n * 92 + 28, 203, 31, `× ${n}`)}`).join('') + say(212, 245, 15, '4 sevens with 3 coins') + drums(160, 254, five(jackpot)),
  belly: y => say(212, y + 62, 30, 'Play one, two') + say(212, y + 98, 30, 'or three dollars') + say(212, y + 138, 16, 'Every coin multiplies your prize')
})

const post = (x: number): string => `<path d="M${x} 690h64v400h-64z" fill="#efd9a6"/>${range(8).map(i => `<path d="M${x} ${722 + i * 50}l64-32v25l-64 32z" fill="#a63a2b"/>`).join('')}<path d="M${x} 690h64v400h-64z" fill="none" stroke="url(#rm-gold)" stroke-width="7"/>${bulbRow(x + 32, 712, x + 32, 1068, 10)}`
/** Big Lulu, taller than you are. */
export const GIANT = {
  box: '0 -86 1300 1386',
  body: `<circle cx="650" cy="190" r="260" fill="url(#rm-halo)" opacity=".75"/>${burst(650, 230, 232)}
<path d="M330 372V262Q330 216 380 216H480Q650 110 820 216H920Q970 216 970 262V372z" fill="url(#rm-red)" stroke="url(#rm-gold)" stroke-width="13"/>
<svg x="478" y="-78" width="344" height="322" viewBox="6 2 88 82" preserveAspectRatio="xMidYMax meet">${LULU}</svg>
<text x="366" y="334" font-family="${SIGN}" font-size="82" fill="#fbe6b0" stroke="#4a120e" stroke-width="3">$</text>
<rect x="444" y="246" width="482" height="108" rx="10" fill="#160a05" stroke="url(#rm-gold)" stroke-width="7"/>${drums(451, 254, '1000000', 66, 92, 70)}
${tent([390, 910], [190, 1110], 372, 512)}${bulbRow(204, 540, 1096, 540, 30)}
${beams('rm-t-lulu', 650, 690, 176, 556, 948, 134, '#8c2c20', '#b8562c')}<path d="M176 556h948v134H176z" fill="none" stroke="url(#rm-gold)" stroke-width="12"/>
<text x="650" y="652" text-anchor="middle" font-family="${SIGN}" font-size="106" fill="#fbe6b0" stroke="#4a120e" stroke-width="13" paint-order="stroke">Big Lulu</text>
<path d="M150 690h1000v400H150z" fill="#4b1a14"/>${post(150)}${post(1086)}
<rect x="222" y="694" width="856" height="296" rx="14" fill="#140a06" stroke="url(#rm-gold)" stroke-width="12"/>${reels(236, 706, 828, 272, ['LU OR PL', 'PL OR S7', 'OR BE PL', 'S7 PL OR', 'OR PL CH', 'BE OR LU', 'PL S7 OR', 'OR CH PL'])}
<path d="M222 1000h856v86H222z" fill="url(#rm-teal)" stroke="url(#rm-gold)" stroke-width="7"/><text x="262" y="1055" font-family="${SIGN}" font-size="35" fill="#fbe6b0">Ten dollars a pull. Win a million!</text><circle cx="985" cy="1043" r="58" fill="url(#rm-knob)" stroke="#f3e0b0" stroke-width="8"/><text x="985" y="1055" text-anchor="middle" font-family="Bungee, sans-serif" font-size="31" fill="#fff">SPIN</text>
${beams('rm-b-lulu', 650, 1218, 90, 1100, 1120, 118, '#8c2c20', '#b8562c')}<path d="M130 1100h1040l40 118H90z" fill="none" stroke="url(#rm-gold)" stroke-width="11"/><path d="M84 1094h42l-42 126zM1216 1094h-42l42 126z" fill="#2a120a"/><text x="650" y="1182" text-anchor="middle" font-family="${SIGN}" font-size="50" fill="#fbe6b0" stroke="#4a120e" stroke-width="8" paint-order="stroke">The biggest machine in town</text>
<path d="M70 1224h1160v32H70zM40 1258h1220v32H40z" fill="url(#rm-gold)"/>${bulbRow(100, 1240, 1200, 1240, 34)}
<rect x="1150" y="930" width="62" height="150" rx="24" fill="url(#rm-gold)"/><rect x="1172" y="610" width="20" height="400" rx="9" fill="url(#rm-steel)"/><circle cx="1182" cy="600" r="50" fill="url(#rm-knob)"/>`
}

/** Neon letters: bent tubes on a 50 x 70 grid. */
const TUBES: Record<string, [number, string]> = {
  'T': [50, 'M0 0H50M25 0V70'],
  'H': [44, 'M0 0V70M44 0V70M0 35H44'],
  'E': [42, 'M42 0H0V70H42M0 35H36'],
  'B': [45, 'M0 0V70H28a17.5 17.5 0 0 0 0-35H0M26 35a17.500 17.500 0 0 0 0-35H0'],
  'A': [50, 'M0 70L25 0L50 70M10 46H40'],
  'C': [46, 'M46 14C38-5 0-7 0 35S38 75 46 56'],
  'K': [44, 'M0 0V70M42 0L0 40M14 28L44 70'],
  'R': [44, 'M0 70V0H26a18 18 0 0 1 0 36H0M24 36L44 70'],
  'O': [50, 'M25 0C58 0 58 70 25 70S-8 0 25 0z'],
  'M': [56, 'M0 70V0L28 44L56 0V70'],
  ' ': [16, '']
}
/** One path for the whole sign, and how wide it is. */
export function neon(words: string): { d: string, w: number } {
  let x = 0
  const parts: { x: number, d: string }[] = []
  for (const ch of words) {
    const [w, d] = TUBES[ch] ?? TUBES[' ']!
    if (d !== '') parts.push({ x, d })
    x += w + 26
  }
  return { w: x - 26, d: parts.map(p => `<path transform="translate(${p.x} 0)" d="${p.d}"/>`).join('') }
}
