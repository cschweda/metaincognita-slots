// app/components/cabinet/high-roller-row/art.ts
// Original artwork, drawn in code: SVG children for a 100x100 viewBox. Constant
// strings only, never user input (v-html). Every gradient id carries an hr- prefix.
import { lg, range, rg, shadow } from '~/components/cabinet/svg'

export const ROLLER_DEFS = [
  rg('hr-bird', [[0, '#ffe0ee'], [0.4, '#ff6fae'], [1, '#c01468']], '.38 .28 .85'),
  lg('hr-pink', [[0, '#ffd8ec'], [0.45, '#ff4fa0'], [1, '#a00a58']]),
  lg('hr-gold', [[0, '#fffbd0'], [0.3, '#ffd84a'], [0.55, '#ee9010'], [0.75, '#ffd65a'], [1, '#9a4a00']]),
  lg('hr-teal', [[0, '#d8fffb'], [0.45, '#18d0c8'], [1, '#04605e']]),
  lg('hr-vio', [[0, '#eadcff'], [0.45, '#9a4cff'], [1, '#3d0a8a']]),
  lg('hr-red', [[0, '#ffb0a4'], [0.45, '#f5183c'], [1, '#7a0018']]),
  lg('hr-glass', [[0, '#e8fdff', 0.9], [1, '#7fd8ff', 0.5]]),
  lg('hr-chrome', [[0, '#fff'], [0.35, '#b8c4d4'], [0.5, '#5a6678'], [0.55, '#eef4fc'], [1, '#8490a4']]),
  lg('hr-die', [[0, '#ff7a8c'], [0.5, '#e0102e'], [1, '#8a0018']]),
  shadow('hr-sh')
].join('')

const LINE = '#4a0430'
const wrap = (body: string): string => `<g filter="url(#hr-sh)">${body}</g>`

/** The head and neck of our high roller: sunglasses after dark, pearls, no worries. */
const HEAD = `<path d="M60 60C42 52 40 38 50 30c-3-14 8-24 21-22 13 1 20 12 17 23-3 12-17 13-20 21-1 5 1 8 3 11z" fill="url(#hr-bird)" stroke="${LINE}" stroke-width="2"/><path d="M85 22c10 2 14 9 12 20-1 6-6 9-9 7 1-6-3-9-9-11z" fill="#fff0d8" stroke="${LINE}" stroke-width="1.800"/><path d="M97 40c-1 7-6 10-9 9 1-3 1-5 0-7z" fill="#2a1030"/><path d="M58 21h32l-2 9q-7 5-12-2-6 9-15 3z" fill="#1a0a2a" stroke="url(#hr-gold)" stroke-width="2.200"/><path d="M64 24l6 0-4 6z" fill="#fff" opacity=".7"/><path d="M62 8c-6-8-1-12 4-8 0-8 8-8 8-1 6-4 10 2 4 8z" fill="url(#hr-pink)" stroke="${LINE}" stroke-width="1.500"/>`
const pearls = (pts: [number, number][]): string => pts.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3" fill="#fffaf0" stroke="#b8a088" stroke-width=".8"/>`).join('')

/** Head and shoulders, for the reels. */
export const FLAMINGO = `<path d="M14 98c-6-26 14-40 34-40 8-6 22-6 26 4 8 10 8 26 2 36z" fill="url(#hr-bird)" stroke="${LINE}" stroke-width="2"/><path d="M20 96c0-18 14-26 30-24-8 8-8 18-4 24z" fill="url(#hr-pink)" stroke="${LINE}" stroke-width="1.500"/>${HEAD}${pearls([[47, 58], [52, 64], [59, 67], [66, 67], [73, 63]])}`

/** The whole bird, one leg up, for beside the reels (0 -10 100 170). */
export const FLAMINGO_STANDING = `<path d="M48 92v58M48 150l-10 6h22z" stroke="#ff8a3a" stroke-width="4.500" fill="none" stroke-linejoin="round"/><path d="M58 92l10 22-18 4" stroke="#ff8a3a" stroke-width="4.500" fill="none" stroke-linejoin="round"/><path d="M4 86c4-26 26-34 48-30 14-2 26 4 24 18-2 16-18 24-36 24C24 98 14 92 4 86z" fill="url(#hr-bird)" stroke="${LINE}" stroke-width="2"/><path d="M2 88c12-6 14-22 38-22 6 14-8 26-20 26-6 0-12 0-18-4z" fill="url(#hr-pink)" stroke="${LINE}" stroke-width="1.600"/><path d="M12 84q12-2 18-10M20 88q10-2 14-10" stroke="#fff" stroke-width="1.600" fill="none" opacity=".6"/>${HEAD}${pearls([[47, 56], [51, 62], [58, 65], [65, 65], [71, 61]])}`

export const CONVERTIBLE = `<path d="M34 40l10-16h22l8 16z" fill="url(#hr-glass)" stroke="#fff" stroke-width="2.500"/><path d="M50 40c0-12 14-12 14 0z" fill="#5a1040"/><path d="M2 58l4-22 12 8h58c14 0 20 6 22 14v14H4z" fill="url(#hr-pink)" stroke="${LINE}" stroke-width="2"/><path d="M6 36l-2-6 14 14z" fill="url(#hr-red)"/><path d="M8 54h80v4H8z" fill="url(#hr-chrome)"/><path d="M4 66h92v7H4z" fill="url(#hr-chrome)" stroke="#3a4458"/><circle cx="92" cy="54" r="4.500" fill="#fff8c0" stroke="#8490a4" stroke-width="1.500"/>${[24, 76].map(x => `<circle cx="${x}" cy="74" r="12" fill="#1a1024" stroke="#fff" stroke-width="2.500"/><circle cx="${x}" cy="74" r="5" fill="url(#hr-chrome)"/>`).join('')}`

const chip = (y: number, fill: string): string =>
  `<path d="M14 ${y}v10c0 18 72 18 72 0V${y}z" fill="url(#${fill})" stroke="${LINE}" stroke-width="1.500"/>${[24, 45, 66].map(x => `<path d="M${x} ${y + 10}v10h9V${y + 10}z" fill="#fff" opacity=".85"/>`).join('')}<ellipse cx="50" cy="${y}" rx="36" ry="13" fill="url(#${fill})" stroke="${LINE}" stroke-width="1.500"/>`
const CHIPS = wrap(`${chip(72, 'hr-vio')}${chip(55, 'hr-teal')}${chip(38, 'hr-red')}${chip(21, 'hr-gold')}<ellipse cx="50" cy="21" rx="24" ry="8" fill="none" stroke="#fff" stroke-width="2.500" stroke-dasharray="5 4"/><text x="50" y="27" text-anchor="middle" font-family="Bungee, Impact, sans-serif" font-size="15" fill="#6a2a00">$</text>`)
const MARTINI = wrap(`<path d="M47.500 52h5v36h-5z" fill="url(#hr-chrome)"/><ellipse cx="50" cy="91" rx="24" ry="6" fill="url(#hr-glass)" stroke="#fff" stroke-width="2"/><path d="M8 12h84L50 56z" fill="url(#hr-glass)" stroke="#fff" stroke-width="3" stroke-linejoin="round"/><path d="M20 21h60L50 52z" fill="url(#hr-teal)" opacity=".95"/><path d="M32 36L80 4" stroke="url(#hr-gold)" stroke-width="3"/><circle cx="50" cy="25" r="8.500" fill="#7fc83a" stroke="#2a5a0a" stroke-width="1.500"/><circle cx="54" cy="23" r="3" fill="#ff3a3a"/><path d="M18 16l18 20" stroke="#fff" stroke-width="3" opacity=".7"/>`)

const PIPS: Record<number, [number, number][]> = {
  1: [[50, 50]], 2: [[27, 27], [73, 73]], 3: [[27, 27], [50, 50], [73, 73]],
  4: [[27, 27], [73, 27], [27, 73], [73, 73]], 5: [[27, 27], [73, 27], [50, 50], [27, 73], [73, 73]],
  6: [[27, 25], [73, 25], [27, 50], [73, 50], [27, 75], [73, 75]]
}
/** One face of a see-through casino die, 1 to 6. */
export const dieFace = (n: number): string =>
  `<rect x="5" y="5" width="90" height="90" rx="17" fill="url(#hr-die)" stroke="#5a0010" stroke-width="3"/><path d="M14 22q0-9 9-9h50" stroke="#fff" stroke-width="4" fill="none" opacity=".6" stroke-linecap="round"/>${PIPS[n]!.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="9.500" fill="#fff"/>`).join('')}`
const DICE = wrap(`<g transform="translate(2 4) rotate(-12 28 28) scale(.56)">${dieFace(5)}</g><g transform="translate(42 34) rotate(14 28 28) scale(.56)">${dieFace(6)}</g><text x="50" y="98" text-anchor="middle" font-family="Bungee, Impact, sans-serif" font-size="17" fill="#fff8d0" stroke="#3a0014" stroke-width="4" paint-order="stroke">ROLL</text>`)

const WILD = wrap(`<path d="M50 2l9 14 16-5-2 17 17 4-9 14 12 12-15 8 3 17-17-1-7 16-12-12-14 10-5-16-17 0 5-16L-1 56l13-11L4 31l17-3-1-17 16 6z" transform="translate(5 3) scale(.9)" fill="#2a0a4a" stroke="url(#hr-gold)" stroke-width="4"/><rect x="2" y="34" width="96" height="34" rx="12" fill="#12022e" stroke="#ff4fa0" stroke-width="3.500"/><rect x="7" y="39" width="86" height="24" rx="8" fill="none" stroke="#5afff0" stroke-width="1.500"/><text x="50" y="60" text-anchor="middle" font-family="Bungee, Impact, sans-serif" font-size="25" fill="#fff27a" stroke="#ff2a8a" stroke-width="3" paint-order="stroke">WILD</text>${range(8).map(i => `<circle cx="${(50 + 40 * Math.cos(i * Math.PI / 4 + 0.4)).toFixed(1)}" cy="${(50 + 40 * Math.sin(i * Math.PI / 4 + 0.4)).toFixed(1)}" r="3" fill="#fffbd0"/>`).join('')}`)

const letter = (l: string, fill: string, tube: string): string => wrap(
  `<text x="50" y="82" text-anchor="middle" font-family="Bungee, Impact, sans-serif" font-size="84" fill="url(#${fill})" stroke="#1a0636" stroke-width="15" stroke-linejoin="round" paint-order="stroke">${l}</text><text x="50" y="82" text-anchor="middle" font-family="Bungee, Impact, sans-serif" font-size="84" fill="url(#${fill})" stroke="${tube}" stroke-width="6" stroke-linejoin="round" paint-order="stroke">${l}</text>`)

export const ROLLER_SYMBOLS: Record<string, string> = {
  WD: WILD,
  FL: wrap(FLAMINGO),
  CA: wrap(`<g transform="translate(0 4)">${CONVERTIBLE}</g>`),
  CP: CHIPS,
  MA: MARTINI,
  AA: letter('A', 'hr-red', '#ffd0a0'),
  KK: letter('K', 'hr-vio', '#d8c0ff'),
  QQ: letter('Q', 'hr-teal', '#c0fff8'),
  DI: DICE,
  EM: '<circle cx="50" cy="50" r="5" fill="#fff" opacity=".2"/>'
}

/** One small picture for each space on the board, in the order you reach them. */
export const SPACE_ART: readonly string[] = [
  // welcome sign
  '<path d="M50 4l8 14h34l-10 32 10 28H8l10-28L8 18h34z" fill="#fff8e0" stroke="#ff2a5a" stroke-width="6" stroke-linejoin="round"/><path d="M50 26l5 11 12 1-9 8 3 12-11-6-11 6 3-12-9-8 12-1z" fill="#ff2a5a"/>',
  // motel
  '<path d="M6 48h88v44H6z" fill="#ff8a5a"/><path d="M2 38h96v12H2z" fill="#8a2a4a"/><path d="M16 60h14v32H16zM44 60h14v32H44zM72 60h14v32H72z" fill="#5afff0"/><path d="M60 4h30v28H60z" fill="#3a1a6a" stroke="#fff27a" stroke-width="4"/>',
  // buffet
  '<path d="M10 66C10 24 90 24 90 66z" fill="url(#hr-chrome)"/><circle cx="50" cy="28" r="7" fill="#ffd84a"/><path d="M4 68h92v12H4z" fill="#ffd84a"/>',
  // pawn shop
  '<path d="M50 6v22M22 34h56" stroke="#ffd84a" stroke-width="7"/><circle cx="24" cy="54" r="16" fill="url(#hr-gold)"/><circle cx="76" cy="54" r="16" fill="url(#hr-gold)"/><circle cx="50" cy="76" r="16" fill="url(#hr-gold)"/>',
  // chapel
  '<path d="M50 2l6 14H44zM26 46L50 16l24 30v48H26z" fill="#fff"/><path d="M50 84L32 66c-8-14 10-22 18-8 8-14 26-6 18 8z" fill="#ff2a7a"/>',
  // diner
  '<path d="M6 42q44-26 88 0v46H6z" fill="url(#hr-chrome)"/><path d="M12 52h76v18H12z" fill="#5afff0"/><path d="M20 10h60v20H20z" fill="#ff2a5a" stroke="#fff27a" stroke-width="4"/>',
  // fountains
  '<path d="M50 78V14M50 40Q30 6 14 44M50 40Q70 6 86 44M50 60Q38 34 28 62M50 60Q62 34 72 62" stroke="#bff6ff" stroke-width="7" fill="none" stroke-linecap="round"/><ellipse cx="50" cy="82" rx="44" ry="12" fill="#1f9aff"/>',
  // magic show
  '<path d="M20 26h60l-6 50H26z" fill="#1a0a2a" stroke="#b07cff" stroke-width="4"/><path d="M6 78h88v10H6z" fill="#1a0a2a" stroke="#b07cff" stroke-width="4"/><path d="M36 26c-10-26 4-28 10-4 6-24 22-22 10 4z" fill="#fff"/><path d="M23 62h54l-1 10H24z" fill="#ff2a5a"/>',
  // showgirls
  '<path d="M50 60C20 50 16 10 28 6c10 8 14 22 18 30C44 20 46 6 50 2c4 4 6 18 4 34 4-8 8-22 18-30 12 4 8 44-22 54z" fill="#ff6fae"/><circle cx="50" cy="66" r="15" fill="#f0b890"/><path d="M34 60q16-14 32 0l-3 6H37z" fill="#ffd84a"/>',
  // arcade
  '<path d="M24 6h52l6 34v52H18V40z" fill="#7434ff"/><path d="M28 16h44l3 24H25z" fill="#5afff0"/><circle cx="38" cy="54" r="6" fill="#ff2a5a"/><circle cx="60" cy="54" r="6" fill="#fff27a"/>',
  // pyramid
  '<path d="M50 6l46 84H4z" fill="#ffc83a"/><path d="M50 6l46 84H62z" fill="#d8801a"/><path d="M50 6V-20" stroke="#fff" stroke-width="7"/><path d="M27 48h34M16 68h40" stroke="#a85a0a" stroke-width="3"/>',
  // car wash
  '<path d="M8 72l8-20h20l10-14h24l10 14h12v20z" fill="#35c8ff"/><circle cx="28" cy="74" r="10" fill="#1a1024"/><circle cx="74" cy="74" r="10" fill="#1a1024"/><circle cx="24" cy="26" r="11" fill="#fff"/><circle cx="50" cy="16" r="9" fill="#fff"/><circle cx="76" cy="26" r="11" fill="#fff"/>',
  // steakhouse
  '<path d="M12 50C8 18 60 8 82 28c18 18 4 54-26 54C34 82 14 76 12 50z" fill="#d8404a" stroke="#ffe0c0" stroke-width="8"/><circle cx="64" cy="42" r="9" fill="#ffe0c0"/>',
  // volcano
  '<path d="M34 40h32l30 50H4z" fill="#6a3a4a"/><path d="M34 40h32l8 14-10 8-8-8-10 16-10-14-10 2z" fill="#ff5a1a"/><path d="M50 34Q34 14 40 2M54 34Q70 16 64 4" stroke="#ffc83a" stroke-width="8" fill="none" stroke-linecap="round"/>',
  // pool party
  '<path d="M50 18v60" stroke="#fff" stroke-width="5"/><path d="M8 42C14 0 86 0 92 42z" fill="#ff4fa0"/><path d="M34 42C36 10 64 10 66 42z" fill="#fff27a"/><path d="M2 80q12-10 24 0t24 0 24 0 24 0v14H2z" fill="#35c8ff"/>',
  // comedy club
  '<circle cx="50" cy="50" r="42" fill="#ffd84a"/><path d="M24 54h52q-6 28-26 28T24 54z" fill="#6a1a2a"/><path d="M26 38q8-12 16 0M58 38q8-12 16 0" stroke="#6a1a2a" stroke-width="6" fill="none" stroke-linecap="round"/>',
  // vault
  '<rect x="6" y="6" width="88" height="88" rx="12" fill="url(#hr-chrome)" stroke="#3a4458" stroke-width="3"/><circle cx="50" cy="50" r="28" fill="#ffd84a" stroke="#8a4a00" stroke-width="4"/><path d="M50 28v44M28 50h44" stroke="#8a4a00" stroke-width="6"/>',
  // limo
  '<path d="M4 66V48l14-4 10-14h48l10 14 12 4v18z" fill="#f4f4ff"/><path d="M30 34h14v11H24zM50 34h22l6 11H50z" fill="#3a1a6a"/><circle cx="22" cy="68" r="10" fill="#1a1024"/><circle cx="78" cy="68" r="10" fill="#1a1024"/>',
  // rooftop bar
  '<path d="M8 14h84L50 58z" fill="#7fe8ff" stroke="#fff" stroke-width="5" stroke-linejoin="round"/><path d="M50 58v28M28 90h44" stroke="#fff" stroke-width="7"/><circle cx="58" cy="28" r="9" fill="#7fc83a"/>',
  // penthouse
  '<path d="M6 80l-4-50 26 22L50 12l22 40 26-22-4 50z" fill="url(#hr-gold)" stroke="#8a4a00" stroke-width="3" stroke-linejoin="round"/><circle cx="50" cy="60" r="8" fill="#ff2a5a"/><circle cx="26" cy="64" r="6" fill="#35c8ff"/><circle cx="74" cy="64" r="6" fill="#35c8ff"/>'
]
