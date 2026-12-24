// app/components/cabinet/thunderhoof/art.ts
// Original artwork, drawn in code: SVG children for a 100x100 viewBox. Constant
// strings only, never user input (v-html). Every gradient id carries a th- prefix.
import { lg, range, rg, shadow } from '~/components/cabinet/svg'

export const HERD_DEFS = [
  rg('th-hump', [[0, '#c8803a'], [0.5, '#7a4218'], [1, '#34180a']], '.42 .2 .85'),
  lg('th-mane', [[0, '#6a3410'], [1, '#1e0c04']]),
  lg('th-horn', [[0, '#fffbe0'], [0.5, '#e8c890'], [1, '#5a3a1c']]),
  lg('th-gold', [[0, '#fffbd0'], [0.3, '#ffd84a'], [0.55, '#ee9010'], [0.75, '#ffd65a'], [1, '#9a4a00']]),
  lg('th-red', [[0, '#ffc0a0'], [0.45, '#f04420'], [1, '#7a1400']]),
  lg('th-teal', [[0, '#d8fff4'], [0.45, '#18c0a8'], [1, '#045048']]),
  lg('th-vio', [[0, '#eedcff'], [0.45, '#a050f0'], [1, '#400a80']]),
  lg('th-blue', [[0, '#d0ecff'], [0.45, '#2a90f0'], [1, '#0a3488']]),
  lg('th-green', [[0, '#f0ffc8'], [0.45, '#7cc428'], [1, '#2a5a08']]),
  lg('th-wolf', [[0, '#f0f6ff'], [0.5, '#8a9cb8'], [1, '#3a4660']]),
  lg('th-brown', [[0, '#b8683a'], [1, '#4a1e10']]),
  lg('th-horse', [[0, '#ffb870'], [0.5, '#c8642a'], [1, '#6a2408']]),
  lg('th-steel', [[0, '#fff'], [0.3, '#b8c4d4'], [0.5, '#5a6678'], [0.55, '#e8f0fa'], [1, '#8490a4']]),
  rg('th-sun', [[0, '#ffffe0'], [0.35, '#ffe24a'], [0.7, '#ff8a1a'], [1, '#e0301a']], '.5 .5 .6'),
  lg('th-sky', [[0, '#4a1a8a'], [0.5, '#e0307a'], [1, '#ff9a3a']]),
  shadow('th-sh')
].join('')

const LINE = '#1c0a04'
const wrap = (body: string): string => `<g filter="url(#th-sh)">${body}</g>`
const mirror = (body: string): string => `${body}<g transform="matrix(-1 0 0 1 100 0)">${body}</g>`

/** A bison's face, straight on: horns, woolly crown, beard. */
const FACE = `${mirror(`<path d="M30 37C14 40 4 30 7 11c5 12 14 15 27 15z" fill="url(#th-horn)" stroke="${LINE}" stroke-width="1.800"/><path d="M29 44c-9-3-17 0-19 6 6 4 14 4 20 1z" fill="#5a2c10" stroke="${LINE}" stroke-width="1.500"/>`)}<path d="M50 14c17 0 26 10 26 24 0 10-5 17-8 25-3 10-8 19-18 19s-15-9-18-19c-3-8-8-15-8-25 0-14 9-24 26-24z" fill="url(#th-hump)" stroke="${LINE}" stroke-width="2"/><path d="M50 8c18 0 28 12 25 27-4-3-6-2-8 3-3-5-6-5-8 1-3-5-6-5-9 1-3-6-6-6-9-1-2-6-5-6-8-1-2-5-4-6-8-3C22 20 32 8 50 8z" fill="url(#th-mane)" stroke="${LINE}" stroke-width="1.500"/>${mirror('<ellipse cx="36" cy="48" rx="5.500" ry="4.800" fill="#fff"/><circle cx="37" cy="48.500" r="3.600" fill="#c8600a"/><circle cx="37" cy="48.500" r="1.900" fill="#0a0402"/><circle cx="38.200" cy="47" r="1.100" fill="#fff"/><path d="M28 43l14 3" stroke="#1c0a04" stroke-width="3.500" stroke-linecap="round"/>')}<path d="M36 66c0-8 28-8 28 0 0 9-6 14-14 14s-14-5-14-14z" fill="#2a1208" stroke="${LINE}" stroke-width="1.500"/><ellipse cx="43.500" cy="68" rx="3" ry="2.200" fill="#000"/><ellipse cx="56.500" cy="68" rx="3" ry="2.200" fill="#000"/><path d="M42 75q8 4 16 0" stroke="#8a5030" stroke-width="1.800" fill="none"/><path d="M36 76c2 14 8 14 14 24 6-10 12-10 14-24-8 8-20 8-28 0z" fill="url(#th-mane)" stroke="${LINE}" stroke-width="1.500"/>`

export const BISON = `<path d="M4 98C-2 60 14 16 50 12c36 4 52 48 46 86z" fill="url(#th-hump)" stroke="${LINE}" stroke-width="2"/>${FACE}`

/** The whole animal facing us, for beside the reels (-22 -6 144 150). */
export const BISON_STANDING = `${mirror(`<path d="M-2 96h24l-2 40H2z" fill="url(#th-mane)" stroke="${LINE}" stroke-width="1.800"/><path d="M2 132h18l3 10H-1z" fill="#0c0402"/><path d="M26 100h16l-2 32H28z" fill="#1e0c04" stroke="${LINE}" stroke-width="1.500"/><path d="M28 130h12l2 8H26z" fill="#0c0402"/>`)}<path d="M50-2c22 0 34 10 42 22 16 6 26 24 26 46 0 26-10 46-26 50-24 6-60 6-84 0-16-4-26-24-26-50 0-22 10-40 26-46C16 8 28-2 50-2z" fill="url(#th-hump)" stroke="${LINE}" stroke-width="2.400"/>${mirror('<path d="M-14 60c2-18 10-30 24-34M-10 80c0-8 2-14 5-20M4 44c4-10 12-18 22-22" stroke="#e8a858" stroke-width="2.400" fill="none" stroke-linecap="round" opacity=".55"/>')}<path d="M50 14c26 0 42 14 44 38 2 20-4 34-8 48l-9-9-5 17-9-10-6 16-7-9-7 9-6-16-9 10-5-17-9 9C10 86 4 72 6 52c2-24 18-38 44-38z" fill="url(#th-mane)" stroke="${LINE}" stroke-width="1.800"/><g transform="translate(1 26) scale(.98)">${FACE}</g>`

const EAGLE = wrap(`<path d="M8 98C2 74 14 56 32 52l40 8c10 12 14 26 10 38z" fill="url(#th-brown)" stroke="${LINE}" stroke-width="2"/><path d="M22 70l12 10 2-14 10 14 6-14 6 16 10-12" stroke="#f0b070" stroke-width="2" fill="none" opacity=".7"/><path d="M26 58C14 30 30 4 56 6c18 1 28 14 26 28l-8 8c2 10 0 18-4 26-6-6-8-6-12 2-4-8-8-8-12 0-4-8-10-8-20-12z" fill="#fff" stroke="${LINE}" stroke-width="2"/><path d="M32 30l-8 8 10 0-8 10 12-2" stroke="#a8b8d0" stroke-width="2.200" fill="none"/><path d="M70 24c16-4 28 6 26 26-1 6-6 6-8 2-2-6-10-6-20-8z" fill="url(#th-gold)" stroke="${LINE}" stroke-width="1.800"/><path d="M50 22l26 4" stroke="${LINE}" stroke-width="4.500" stroke-linecap="round"/><circle cx="62" cy="31" r="6" fill="#ffd23f" stroke="${LINE}" stroke-width="1.500"/><circle cx="64" cy="31" r="3" fill="#0a0402"/><circle cx="65.500" cy="29.500" r="1.100" fill="#fff"/>`)

const WOLF = wrap(`${mirror(`<path d="M20 44L16 2l28 20z" fill="url(#th-wolf)" stroke="${LINE}" stroke-width="2"/><path d="M23 32L21 12l14 11z" fill="#e88aa0"/>`)}<path d="M50 16c20 0 32 12 34 28l12 14-12 2 4 14-14-2c-4 14-14 26-24 26s-20-12-24-26l-14 2 4-14-12-2 12-14c2-16 14-28 34-28z" fill="url(#th-wolf)" stroke="${LINE}" stroke-width="2"/><path d="M50 38c8 12 22 10 26 18-6 14-14 38-26 38S30 70 24 56c4-8 18-6 26-18z" fill="#fff"/>${mirror('<path d="M26 42l16 7c-4 6-12 5-16-7z" fill="#ffd23f" stroke="#1c0a04" stroke-width="1.800"/><circle cx="36" cy="47" r="2.200" fill="#0a0402"/>')}<path d="M41 70h18l-9 10z" fill="#1c0a14"/><path d="M50 80v5M38 84q12 8 24 0" stroke="#1c0a14" stroke-width="2.500" fill="none" stroke-linecap="round"/>`)

const MUSTANG = wrap(`<path d="M8 98c4-26 14-42 26-58l10-16 4-18 10 14c18 8 24 24 34 40 4 8-2 16-12 16-8 0-14-8-22-8 2 10 8 20 8 30z" fill="url(#th-horse)" stroke="${LINE}" stroke-width="2"/><path d="M54 14C32 6 16 26 14 46 8 50 4 62 6 72c-4 8-4 18-2 26h16c0-24 12-42 24-54 8-8 14-14 10-30z" fill="url(#th-mane)" stroke="${LINE}" stroke-width="1.500"/><path d="M20 78q2-24 20-40M12 66q4-24 22-40" stroke="#e08a3a" stroke-width="2.500" fill="none"/><path d="M62 24c8 10 14 24 26 36l-6 4C72 54 60 42 58 28z" fill="#fff4e0"/><ellipse cx="58" cy="38" rx="5" ry="4.500" fill="#1c0a04"/><circle cx="59.500" cy="36.500" r="1.500" fill="#fff"/><ellipse cx="85" cy="64" rx="3" ry="2.200" fill="#1c0a04"/><path d="M76 74q6 0 10-3" stroke="${LINE}" stroke-width="2" fill="none"/>`)

const BOLT = '<path d="M56 6L30 48h16l-10 34 34-46H52z" fill="url(#th-gold)" stroke="#fff" stroke-width="2.500" stroke-linejoin="round"/>'
export const HORSESHOE = `<path d="M22 86C-4 50 14 4 50 4s54 46 28 82l-18-8c18-24 10-52-10-52s-28 28-10 52z" fill="url(#th-steel)" stroke="${LINE}" stroke-width="2.200"/>${[[20, 40], [28, 22], [72, 22], [80, 40], [20, 60], [80, 60]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3" fill="#2a3448"/>`).join('')}${BOLT}`
const ribbon = (text: string, fill: string): string => `<path d="M2 74q48 10 96 0v20q-48 10-96 0z" fill="url(#${fill})" stroke="url(#th-gold)" stroke-width="2.600"/><text x="50" y="93.500" text-anchor="middle" font-family="Bungee, Impact, sans-serif" font-size="17" fill="#fff8d0" stroke="#2a0800" stroke-width="3.500" paint-order="stroke">${text}</text>`

/** A sun going down behind a mesa; in the free games its multiplier stands in front. */
const SUNSET = `<circle cx="50" cy="48" r="45" fill="url(#th-sky)" stroke="url(#th-gold)" stroke-width="4"/>${range(12).map(i => `<path d="M50 48L46 6h8z" fill="#ffe24a" opacity=".55" transform="rotate(${i * 30} 50 48)"/>`).join('')}<circle cx="50" cy="46" r="24" fill="url(#th-sun)"/><path d="M8 64h16l4-14h14l3 10h16l5-16h14l3 20h9a45 45 0 0 1-84 0z" fill="#5a1a3a"/><path d="M12 72h76a45 45 0 0 1-76 0z" fill="#2a0a20"/>`
const sunset = (mult: string): string => wrap(`${SUNSET}<text x="50" y="68" text-anchor="middle" font-family="Bungee, Impact, sans-serif" font-size="56" fill="#fffbe0" stroke="#b01030" stroke-width="13" stroke-linejoin="round" paint-order="stroke">${mult}</text>${ribbon('WILD', 'th-red')}`)

const letter = (l: string, fill: string, size = 84): string => wrap(
  `<text x="50" y="81" text-anchor="middle" font-family="Georgia, serif" font-weight="900" font-size="${size}" fill="url(#${fill})" stroke="${LINE}" stroke-width="14" stroke-linejoin="round" paint-order="stroke">${l}</text><text x="50" y="81" text-anchor="middle" font-family="Georgia, serif" font-weight="900" font-size="${size}" fill="url(#${fill})" stroke="#ffd890" stroke-width="6" stroke-linejoin="round" paint-order="stroke">${l}</text>`)

export const HERD_SYMBOLS: Record<string, string> = {
  WD: wrap(`${SUNSET}${ribbon('WILD', 'th-red')}`),
  W2: sunset('×2'),
  W3: sunset('×3'),
  SC: wrap(`${HORSESHOE}${ribbon('FREE', 'th-blue')}`),
  BI: wrap(BISON),
  EA: EAGLE,
  WO: WOLF,
  HO: MUSTANG,
  AA: letter('A', 'th-red'),
  KK: letter('K', 'th-vio'),
  QQ: letter('Q', 'th-teal'),
  JJ: letter('J', 'th-blue'),
  TT: letter('10', 'th-green', 74)
}
