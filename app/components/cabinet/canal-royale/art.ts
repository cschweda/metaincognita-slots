// app/components/cabinet/canal-royale/art.ts
// Original artwork, drawn in code. Constant strings only, never user input
// (v-html). Every gradient id carries a cr- prefix: SVG ids are global.
import { lg, mir, range, rg, shadow } from '~/components/cabinet/svg'

const ROYALS: [string, string, string, string][] = [
  ['A', '#ffe0ea', '#f0255f', '#7a0030'], ['K', '#e4dcff', '#7a4cf0', '#2a0f8a'], ['Q', '#ffe3d0', '#ff6a2a', '#8a2400'],
  ['J', '#d2fbff', '#12a9c9', '#034a66'], ['T', '#e2ffd8', '#35b85a', '#064a28']
]
export const CANAL_DEFS = [
  lg('cr-gold', [[0, '#fffbd8'], [0.3, '#ffdf6a'], [0.55, '#e59a12'], [0.75, '#ffd65a'], [1, '#8f4a00']]),
  rg('cr-goldr', [[0, '#fffbd8'], [0.4, '#ffd24a'], [0.8, '#d47c08'], [1, '#7a3c00']]),
  lg('cr-wine', [[0, '#ff6a8a'], [0.5, '#c3113f'], [1, '#5c0020']]),
  lg('cr-violet', [[0, '#e7c0ff'], [0.45, '#9a35e8'], [1, '#3b0a80']]),
  lg('cr-teal', [[0, '#c2fff2'], [0.45, '#14b8b0'], [1, '#034d5c']]),
  lg('cr-wing', [[0, '#ffffff'], [0.6, '#ffeec2'], [1, '#d99a3a']]),
  rg('cr-skin', [[0, '#ffe9d2'], [0.7, '#f3b98c'], [1, '#b8703f']]),
  rg('cr-moon', [[0, '#fffef0'], [0.7, '#ffe9a0'], [1, '#f2b84a']], '.4 .35 .7'),
  lg('cr-sea', [[0, '#5ff0e0'], [1, '#07508a']]),
  ...ROYALS.map(([k, a, b, c]) => lg(`cr-r${k}`, [[0, a], [0.42, b], [0.5, c], [0.56, b], [1, a]])),
  shadow('cr-sh')
].join('')

const wrap = (inner: string): string => `<g filter="url(#cr-sh)">${inner}</g>`
const feather = (len: number, w: number, rot: number, fill: string, x = 50, y = 50): string =>
  `<g transform="rotate(${rot} ${x} ${y})"><path d="M${x} ${y}c${-w} ${-len * 0.3} ${-w} ${-len * 0.8} 0 ${-len}c${w} ${len * 0.2} ${w} ${len * 0.7} 0 ${len}z" fill="${fill}" stroke="#3a0a30" stroke-width=".7"/><path d="M${x} ${y}V${y - len * 0.86}" stroke="#fff" stroke-width=".7" opacity=".6"/></g>`
const ribbon = (t: string): string =>
  `<path d="M3 76l9 5-9 7zM97 76l-9 5 9 7z" fill="#5c0020"/><path d="M8 74q42 8 84 0v17q-42 8-84 0z" fill="url(#cr-wine)" stroke="url(#cr-gold)" stroke-width="2.400"/><text x="50" y="91.500" text-anchor="middle" font-family="Bungee" font-size="15" fill="#fffbe0" stroke="#3d0014" stroke-width="2.600" paint-order="stroke">${t}</text>`
const dot = (x: number, y: number): string => `<circle cx="${x}" cy="${y}" r="3.400" fill="#fff8f0" stroke="#d99a3a" stroke-width="1.200"/>`
const royal = (k: string, t: string): string => {
  const [y, size] = t === '10' ? [74, 64] : [78, 82]
  const text = (attrs: string): string => `<text x="50" y="${y}" text-anchor="middle" font-family="Georgia,serif" font-weight="900" font-style="italic" font-size="${size}" ${t === '10' ? 'letter-spacing="-5"' : ''} fill="url(#cr-r${k})" stroke-linejoin="round" paint-order="stroke" ${attrs}>${t}</text>`
  return wrap(text('stroke="#2a0a3a" stroke-width="11"') + text('stroke="#fff4dc" stroke-width="6"'))
    + `<path d="M18 90q32 9 64 0" stroke="url(#cr-gold)" stroke-width="3" fill="none" stroke-linecap="round"/>${dot(18, 90)}${dot(82, 90)}${dot(50, 94.5)}`
}

/** The masked reveler: a gilded face under a plume. Also the cabinet's host. */
export const MASK_FACE = `
${mir(range(5).map(i => feather(44 - i * 3, 8, 6 + i * 17, `url(#cr-${['wine', 'gold', 'violet', 'teal', 'wine'][i]})`, 50, 46)).join(''))}
${feather(48, 9, 0, 'url(#cr-gold)', 50, 46)}
<path d="M50 38C66 32 86 34 93 44c1 16-10 31-25 30-9-1-13-9-18-9s-9 8-18 9C17 75 6 60 7 44c7-10 27-12 43-6z" fill="url(#cr-violet)" stroke="url(#cr-gold)" stroke-width="3"/>
${mir(`<path d="M59 53c6-9 19-10 25-4-4 11-18 14-25 4z" fill="#14001f" stroke="url(#cr-gold)" stroke-width="2.200"/><path d="M66 52.500q6-6 12-3" stroke="#7ff6ff" stroke-width="2" fill="none" stroke-linecap="round"/>
<path d="M60 43q12-7 26 0M64 68q10 1 18-10" stroke="url(#cr-gold)" stroke-width="1.700" fill="none" stroke-linecap="round"/><circle cx="90" cy="46" r="2.400" fill="#fff8f0"/><path d="M91 50q5 16 0 30-5-14-3-28z" fill="url(#cr-wine)"/>`)}
<path d="M50 34l8 9-8 12-8-12z" fill="url(#cr-teal)" stroke="url(#cr-gold)" stroke-width="2"/><path d="M50 36l4 7h-8z" fill="#fff" opacity=".7"/>`

const LION = `
${mir(range(5).map(i => `<path d="M58 60C72 ${50 - i * 5} 84 ${40 - i * 8} ${99 - i * 4} ${36 - i * 8}c1 ${10 + i} -8 ${22 + i * 3} -36 ${30 + i * 4}z" fill="url(#cr-wing)" stroke="#8f4a00" stroke-width=".9"/>`).reverse().join(''))}
${range(18).map(i => `<path d="M50 54c-9-11-8-24 0-33 8 9 9 22 0 33z" fill="${i % 2 ? '#c8420a' : '#ff9a1f'}" stroke="#6e2200" stroke-width=".7" transform="rotate(${i * 20} 50 54)"/>`).join('')}
${mir('<path d="M65 38c3-8 12-8 13-1 0 6-6 9-10 8z" fill="url(#cr-goldr)" stroke="#7a3c00"/>')}
<path d="M50 33c17 0 23 11 21 23-2 13-9 25-21 25S31 69 29 56c-2-12 4-23 21-23z" fill="url(#cr-goldr)" stroke="#7a3c00" stroke-width="1.300"/>
${mir('<path d="M55 47q8-6 13 1" stroke="#7a3c00" stroke-width="2.400" fill="none" stroke-linecap="round"/><ellipse cx="60" cy="53" rx="5" ry="4.200" fill="#fff" stroke="#5a2400"/><circle cx="59.500" cy="53" r="2.700" fill="#0b7a6a"/><circle cx="59" cy="52" r="1" fill="#fff"/><path d="M50 65c5-4 13-2 13 4-2 6-10 6-13 1z" fill="#fff0c8" stroke="#7a3c00" stroke-width=".7"/>')}
<path d="M43 60q7-4 14 0-2 6-7 7-5-1-7-7z" fill="#7a1420"/><path d="M44 73q6 7 12 0-1 5-6 5t-6-5z" fill="#7a1420"/>
<path d="M35 31l3-15 7 8 5-12 5 12 7-8 3 15q-15-6-30 0z" fill="url(#cr-gold)" stroke="#7a3c00" stroke-width="1.200"/><circle cx="50" cy="24" r="2.800" fill="#e0104a"/>`

export const CANAL_SYMBOLS: Record<string, string> = {
  LI: wrap(LION),
  MA: wrap(MASK_FACE),
  FA: wrap(`${range(9).map((i) => {
    const a = (-80 + i * 20 - 10) * Math.PI / 180
    const b = (-80 + i * 20 + 10) * Math.PI / 180
    const at = (r: number, q: number): string => `${(50 + r * Math.sin(q)).toFixed(1)} ${(84 - r * Math.cos(q)).toFixed(1)}`
    return `<path d="M50 84L${at(66, a)}A9 9 0 0 1 ${at(66, b)}Z" fill="${i % 2 ? 'url(#cr-gold)' : 'url(#cr-wine)'}" stroke="#5a2400" stroke-width=".9"/><path d="M50 84L${at(68, (a + b) / 2)}" stroke="#fff4c8" stroke-width="1.300"/><circle cx="${at(54, (a + b) / 2).split(' ')[0]}" cy="${at(54, (a + b) / 2).split(' ')[1]}" r="3" fill="#fff4c8"/>`
  }).join('')}<path d="M24 73a28 28 0 0 1 52 0" stroke="url(#cr-gold)" stroke-width="4" fill="none"/><circle cx="50" cy="84" r="6" fill="url(#cr-goldr)" stroke="#5a2400"/><path d="M50 90q-6 4-2 9M50 90q6 4 3 9" stroke="#c3113f" stroke-width="2.500" fill="none"/>`),
  WD: wrap(`<circle cx="50" cy="44" r="41" fill="url(#cr-violet)" stroke="url(#cr-gold)" stroke-width="4"/>
${range(16).map(i => `<path d="M50 44L47 6h6z" fill="#fff" opacity=".13" transform="rotate(${i * 22.5} 50 44)"/>`).join('')}
<path d="M18 74q6-20 32-20t32 20q-32 12-64 0z" fill="url(#cr-gold)" stroke="#7a3c00"/><path d="M33 30h34v22q-3 18-17 18T33 52z" fill="url(#cr-skin)" stroke="#8a4a20"/>
<path d="M33 48q4 5 9 5 8-3 16 0 5 0 9-5-1 24-17 27-16-3-17-27z" fill="#fffaf0" stroke="#c8b89a" stroke-width=".8"/><path d="M44 59q6 4 12 0" stroke="#a3402a" stroke-width="2" fill="none" stroke-linecap="round"/>
${mir('<ellipse cx="58" cy="42" rx="3.400" ry="2.800" fill="#fff"/><circle cx="58" cy="42.300" r="1.900" fill="#1a2a5a"/><path d="M53 37q5-3 10 0" stroke="#fffaf0" stroke-width="2.600" fill="none" stroke-linecap="round"/>')}<path d="M50 42l-3 9h6z" fill="#d98f60"/>
<path d="M30 33C28 14 44 4 60 7c8 2 8 9 5 12 4 4 5 9 5 14q-20-6-40 0z" fill="url(#cr-wine)" stroke="url(#cr-gold)" stroke-width="2"/><path d="M29 34q21-8 42 0v-6q-21-8-42 0z" fill="url(#cr-gold)" stroke="#7a3c00" stroke-width=".8"/><circle cx="50" cy="27.500" r="2.600" fill="#12c9b8"/>${ribbon('WILD')}`),
  SC: wrap(`<circle cx="50" cy="40" r="37" fill="url(#cr-moon)"/><path d="M4 58q12-6 23 0t23 0 23 0 23 0v14H4z" fill="url(#cr-sea)"/>
<path d="M4 40c-3-10 2-17 7-17-3 8-1 15 6 21q32 12 62 0c6-4 9-12 7-21 7 2 9 10 6 18-6 16-20 23-44 23S9 57 4 40z" fill="#1b1030" stroke="url(#cr-gold)" stroke-width="2"/><path d="M18 50q32 11 64 0" stroke="url(#cr-gold)" stroke-width="1.600" fill="none"/>
<path d="M38 46q12-20 24 0z" fill="url(#cr-wine)" stroke="url(#cr-gold)" stroke-width="1.400"/><circle cx="74" cy="15" r="4.500" fill="url(#cr-skin)"/><path d="M66 12q8-6 16 0z" fill="#ffd24a" stroke="#7a3c00" stroke-width=".7"/><path d="M69 20h10l2 14-3 12h-8l-2-12z" fill="#fff"/><path d="M69 24h11M69 29h12M69 34h12M70 39h10" stroke="#c3113f" stroke-width="2.400"/><path d="M66 6L90 70" stroke="#7a4a20" stroke-width="2.200"/>${ribbon('BONUS')}`),
  AA: royal('A', 'A'),
  KK: royal('K', 'K'),
  QQ: royal('Q', 'Q'),
  JJ: royal('J', 'J'),
  TT: royal('T', '10')
}
