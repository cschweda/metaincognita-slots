// app/components/cabinet/potion-party/art.ts
// Original artwork, drawn in code: SVG children for a 100x100 viewBox. Constant
// strings only, never user input (v-html). Every gradient id carries a pp- prefix.
import type { PotEffect } from '~/engine'
import { lg, mir, range, rg, shadow, type Stop } from '~/components/cabinet/svg'

const glossy = (id: string, a: string, b: string, c: string): string => rg(id, [[0, a], [0.4, b], [1, c]], '.38 .28 .8')
const face = (id: string, a: string, b: string, c: string): string => lg(id, [[0, a], [0.45, b], [1, c]] as Stop[])
export const POTION_DEFS = [
  lg('pp-gold', [[0, '#fffbd0'], [0.3, '#ffd84a'], [0.55, '#ee9010'], [0.75, '#ffd65a'], [1, '#9a4a00']]),
  glossy('pp-red', '#ffd0d0', '#ff2a4a', '#7a0018'), glossy('pp-green', '#eaffc0', '#3bdc5e', '#045a2a'),
  glossy('pp-blue', '#d8f6ff', '#22a4ff', '#0a2f9a'), glossy('pp-violet', '#f6dcff', '#b04cff', '#43108a'),
  glossy('pp-iron', '#8a7aa8', '#3d3058', '#120a22'), glossy('pp-fur', '#7a6ab4', '#3a2d6a', '#1a1038'),
  lg('pp-cork', [[0, '#a8643a'], [1, '#4a200c']]), lg('pp-hat', [[0, '#f0dcff'], [0.45, '#a044ff'], [1, '#3d0a8a']]),
  face('pp-rA', '#ffc4b8', '#f5183c', '#7a0018'), face('pp-rK', '#cfeeff', '#1f8cff', '#07308f'),
  face('pp-rQ', '#fff0fa', '#ff6fc0', '#c0187a'), face('pp-rJ', '#d0ffb0', '#2cb84a', '#0a5a24'),
  shadow('pp-sh')
].join('')

const G = (body: string): string => `<g filter="url(#pp-sh)">${body}</g>`
const letter = (t: string): string => {
  const at = `<text x="50" y="81" text-anchor="middle" font-family="Georgia,serif" font-weight="900" font-size="88" fill="url(#pp-r${t})" stroke-linejoin="round" paint-order="stroke"`
  return G(`${at} stroke="#1c0a2c" stroke-width="14">${t}</text>${at} stroke="#ffe08a" stroke-width="7">${t}</text>`)
}
const banner = (t: string): string => `<path d="M4 74q46 10 92 0v18q-46 10-92 0z" fill="url(#pp-hat)" stroke="url(#pp-gold)" stroke-width="2.6"/><text x="50" y="92" text-anchor="middle" font-family="Bungee" font-size="16" fill="#fff8d0" stroke="#2a0050" stroke-width="3" paint-order="stroke">${t}</text>`
const coin = (fill: string, mark = ''): string => G(`<circle cx="50" cy="50" r="44" fill="url(#pp-gold)" stroke="#7a3a00" stroke-width="2"/><circle cx="50" cy="50" r="35" fill="url(#pp-${fill})" stroke="#fff3b0" stroke-width="2"/>${mark}<path d="M26 32q9-13 24-14" stroke="#fff" stroke-width="5" fill="none" opacity=".7" stroke-linecap="round"/>`)

export const CAT_FACE = `${mir('<path d="M16 44L14 12q14 4 24 18z" fill="url(#pp-fur)" stroke="#0c0620" stroke-width="1.5"/><path d="M20 34l-1-14q8 4 13 11z" fill="#ff8ac8"/>')}
<path d="M50 26c25 0 38 14 37 32S71 88 50 88 14 76 13 58s12-32 37-32z" fill="url(#pp-fur)" stroke="#0c0620" stroke-width="1.5"/>
${mir('<ellipse cx="33" cy="54" rx="11" ry="11.5" fill="#fff"/><circle cx="33" cy="54.500" r="7.500" fill="#4dff7c"/><circle cx="33" cy="54.500" r="4" fill="#0a0410"/><circle cx="36" cy="50.700" r="2.600" fill="#fff"/><path d="M30 69L8 65M30 73L9 76" stroke="#d8c8ff" stroke-width="1.300"/>')}
<path d="M45 65h10l-5 6z" fill="#ff8ac8"/><path d="M50 71q-1 7-9 6M50 71q1 7 9 6" stroke="#ffd6f0" stroke-width="2" fill="none" stroke-linecap="round"/>
<g transform="rotate(-8 50 26)"><path d="M10 29q40 13 80 0-9-8-21-9L56-10Q40-4 31 20q-13 1-21 9z" fill="url(#pp-hat)" stroke="#1c0840" stroke-width="1.500"/><path d="M32 19q18 6 36 0l1 6q-19 6-38 0z" fill="url(#pp-gold)"/><path d="M53 1l2 4 4 .5-3 3 .8 4-3.800-2-3.800 2 .8-4-3-3 4-.5z" fill="#ffe45c"/></g>`
/** The whole cat, in a 100 x 145 box. */
export const CAT = `<path d="M78 128c26 2 24-32 10-36" stroke="url(#pp-fur)" stroke-width="10" fill="none" stroke-linecap="round"/><path d="M50 74c26 0 34 30 32 60H18c-2-30 6-60 32-60z" fill="url(#pp-fur)" stroke="#0c0620" stroke-width="1.500"/><path d="M28 86q22 14 44 0l-2 9q-20 10-40 0z" fill="url(#pp-red)"/><circle cx="50" cy="99" r="6" fill="url(#pp-gold)"/>${mir('<ellipse cx="36" cy="134" rx="13" ry="7" fill="#5a4a96"/>')}${CAT_FACE}`

const MARKS: Record<PotEffect, string> = {
  double: '<path d="M50 22q20 22 12 40-12 12-24 0-6-12 4-20 0 8 6 8 2-14 2-28z" fill="#ffe45c"/>',
  row: '<path d="M43 26h14v17h17v14H57v17H43V57H26V43h17z" fill="#fff"/>',
  try: '<path d="M50 22q24 30 16 44-16 16-32 0-8-14 16-44z" fill="#e8fbff"/>'
}
export const POT_COLOR: Record<PotEffect, 'red' | 'green' | 'blue'> = { double: 'red', row: 'green', try: 'blue' }
export const PRIZE_COIN = coin('violet')

export const POTION_SYMBOLS: Record<string, string> = {
  WD: G(CAT_FACE + banner('WILD')),
  PO: G(`<path d="M40 8h20v22c22 8 30 24 28 40-2 14-14 22-38 22S14 84 12 70c-2-16 6-32 28-40z" fill="#e8f8ff" fill-opacity=".55" stroke="#fff" stroke-width="2.500"/><path d="M15 58q17-8 35 0t35 0c5 24-11 31-35 31S10 82 15 58z" fill="url(#pp-green)"/>${[[34, 72, 5], [52, 66, 4], [64, 78, 6], [46, 82, 3]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff" opacity=".55"/>`).join('')}<path d="M37 1h26v11H37z" fill="url(#pp-cork)" stroke="#2a1004"/><path d="M26 46q-6 8-6 18" stroke="#fff" stroke-width="5" opacity=".8" fill="none" stroke-linecap="round"/>`),
  MU: G(`<path d="M36 50h28q0 24 8 40H28q8-16 8-40z" fill="#fff4dc" stroke="#8a6a4a" stroke-width="1.500"/><path d="M4 54C4 20 28 8 50 8s46 12 46 46q-46 14-92 0z" fill="url(#pp-red)" stroke="#4a0010" stroke-width="2"/>${[[28, 34, 9], [56, 24, 8], [76, 42, 7], [48, 46, 6]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff"/>`).join('')}`),
  BK: G('<path d="M12 14h66q10 0 10 10v62H22q-10 0-10-10z" fill="url(#pp-hat)" stroke="#1c0840" stroke-width="2"/><path d="M20 78h68v9H22q-8-4-2-9z" fill="#fff4dc"/><path d="M50 24l6 13 14 2-10 10 3 14-13-7-13 7 3-14-10-10 14-2z" fill="url(#pp-gold)" stroke="#7a3a00"/><path d="M12 14h9v62h-9z" fill="url(#pp-gold)"/>'),
  AA: letter('A'), KK: letter('K'), QQ: letter('Q'), JJ: letter('J'),
  RC: coin('red', MARKS.double), GC: coin('green', MARKS.row), BC: coin('blue', MARKS.try),
  PC: PRIZE_COIN,
  EM: '<circle cx="50" cy="50" r="6" fill="#fff" opacity=".12"/>'
}

const BUBBLES = [[80, 34, 12], [58, 31, 13], [102, 31, 13], [42, 30, 11], [118, 30, 11], [70, 20, 15], [94, 19, 16], [82, 6, 13]] as const
/** A cauldron in a 160 x 124 box. `level` (0 to 5) is only how it looks, never the odds. */
export function cauldron(effect: PotEffect, level: number): string {
  const fill = `url(#pp-${POT_COLOR[effect]})`
  return `<path d="M34 104l-9 14M126 104l9 14" stroke="#1a1030" stroke-width="9" stroke-linecap="round"/><path d="M16 38h128c8 40-10 78-64 78S8 78 16 38z" fill="url(#pp-iron)" stroke="#0a0418" stroke-width="2.500"/><ellipse cx="80" cy="36" rx="70" ry="17" fill="url(#pp-gold)" stroke="#6a3200" stroke-width="2"/><ellipse cx="80" cy="35" rx="61" ry="12" fill="${fill}"/>${range(3 + Math.min(5, level)).map((i) => {
    const [x, y, r] = BUBBLES[i]!
    return `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="#fff" stroke-opacity=".6"/>`
  }).join('')}<g transform="translate(54 50) scale(.52)">${coin(POT_COLOR[effect], MARKS[effect])}</g>`
}
