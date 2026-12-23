// app/components/cabinet/thunder-vault/art.ts
// Original artwork, drawn in code. Constant strings only, never user input
// (v-html). Every gradient id carries a tv- prefix: SVG ids are global.
import { lg, mir, range, rg, shadow } from '~/components/cabinet/svg'

const ROYALS: [string, string, string, string][] = [
  ['A', '#ffe0d8', '#ff4a3a', '#8a0a14'], ['K', '#fff0c0', '#ffb01a', '#8a4200'],
  ['Q', '#f0d8ff', '#a855ff', '#3d0a8a'], ['J', '#d8f8ff', '#22b4ff', '#063a90']
]
export const VAULT_DEFS = [
  lg('tv-gold', [[0, '#fffbd0'], [0.3, '#ffd84a'], [0.55, '#e8930c'], [0.75, '#ffd65a'], [1, '#8a4200']]),
  lg('tv-steel', [[0, '#f4faff'], [0.3, '#a9bdd8'], [0.5, '#5c6f96'], [0.7, '#c4d4ea'], [1, '#3a4870']], '0 0 1 1'),
  rg('tv-door', [[0, '#e8f2ff'], [0.55, '#8297bd'], [1, '#33406a']]),
  lg('tv-bolt', [[0, '#ffffff'], [0.4, '#fff27a'], [1, '#ff9d0a']]),
  rg('tv-orb', [[0, '#ffffff'], [0.18, '#b8f6ff'], [0.5, '#2a9dff'], [0.82, '#3a22c8'], [1, '#12083f']], '.38 .32 .72'),
  rg('tv-halo', [[0, '#7fe8ff', 0.95], [0.6, '#2a7dff', 0.5], [1, '#2a7dff', 0]], '.5 .5 .5'),
  lg('tv-cloud', [[0, '#cfd8ff'], [0.5, '#7a86d0'], [1, '#34397e']]),
  lg('tv-beard', [[0, '#ffffff'], [0.5, '#c4d6ff'], [1, '#6a7fd8']]),
  rg('tv-skin', [[0, '#d8f0ff'], [0.65, '#7fb4ea'], [1, '#3a5fb0']]),
  ...ROYALS.map(([k, a, b, c]) => lg(`tv-r${k}`, [[0, a], [0.42, b], [0.5, c], [0.56, b], [1, a]])),
  shadow('tv-sh')
].join('')

const wrap = (inner: string): string => `<g filter="url(#tv-sh)">${inner}</g>`
const bolt = (x: number, y: number, s: number, extra = ''): string =>
  `<path transform="translate(${x} ${y}) scale(${s})" d="M8-50L-24 8H-4L-14 50 26-12H5L20-50z" fill="url(#tv-bolt)" stroke="#7a3000" stroke-width="3" stroke-linejoin="round" ${extra}/>`
const royal = (k: string): string => {
  const text = (attrs: string): string => `<text x="50" y="79" text-anchor="middle" font-family="Bungee" font-size="80" fill="url(#tv-r${k})" stroke-linejoin="round" paint-order="stroke" ${attrs}>${k}</text>`
  return wrap(text('stroke="#0a0a2a" stroke-width="13"') + text('stroke="url(#tv-steel)" stroke-width="7"'))
    + mir('<circle cx="86" cy="14" r="4" fill="url(#tv-steel)" stroke="#1a2348"/><circle cx="86" cy="90" r="4" fill="url(#tv-steel)" stroke="#1a2348"/>')
}

/** The vault door without its wheel, and the wheel, so the wheel can turn. */
export const VAULT_DOOR = `<circle cx="50" cy="50" r="47" fill="url(#tv-steel)" stroke="#1a2348" stroke-width="2"/>
<circle cx="50" cy="50" r="40" fill="none" stroke="url(#tv-gold)" stroke-width="6"/>
${range(12).map(i => `<circle cx="50" cy="6.500" r="2.600" fill="#eef5ff" stroke="#1a2348" stroke-width=".8" transform="rotate(${i * 30} 50 50)"/>`).join('')}
<circle cx="50" cy="50" r="35" fill="url(#tv-door)" stroke="#1a2348" stroke-width="1.500"/>
${range(6).map(i => `<path d="M46 18h8v14h-8z" fill="url(#tv-steel)" stroke="#1a2348" transform="rotate(${i * 60 + 30} 50 50)"/>`).join('')}`
export const VAULT_WHEEL = `${range(6).map(i => `<g transform="rotate(${i * 60} 50 50)"><path d="M47.500 50V25h5v25z" fill="url(#tv-gold)" stroke="#6b3200" stroke-width=".9"/><circle cx="50" cy="22" r="5" fill="url(#tv-gold)" stroke="#6b3200"/></g>`).join('')}
<circle cx="50" cy="50" r="19" fill="none" stroke="#6b3200" stroke-width="6"/><circle cx="50" cy="50" r="19" fill="none" stroke="url(#tv-gold)" stroke-width="4"/>
<circle cx="50" cy="50" r="9" fill="url(#tv-gold)" stroke="#6b3200" stroke-width="1.200"/>${bolt(50, 50, 0.13)}`

/** The storm king: the cabinet's host. */
export const STORM_KING = `
${mir(range(5).map(i => `<circle cx="${62 + i * 7}" cy="${14 + i * 8}" r="${15 - i}" fill="url(#tv-cloud)" stroke="#232a66" stroke-width="1"/>`).join(''))}
<circle cx="50" cy="11" r="14" fill="url(#tv-cloud)" stroke="#232a66"/>
${mir(range(5).map(i => `<path d="M${54 + i * 6} 56c${10 + i} 10 ${12 - i} 26 ${-2 + i} ${44 - i * 7}c-12-4-16-22-12-42z" fill="url(#tv-beard)" stroke="#3a4aa8" stroke-width=".9"/>`).reverse().join(''))}
<path d="M50 20c18 0 27 11 25 27-2 14-12 22-25 22s-23-8-25-22c-2-16 7-27 25-27z" fill="url(#tv-skin)" stroke="#232a66" stroke-width="1.400"/>
<path d="M36 62c-2 18 4 32 14 38 10-6 16-20 14-38-8 6-20 6-28 0z" fill="url(#tv-beard)" stroke="#3a4aa8" stroke-width=".9"/>
${mir(`<path d="M53 40c4-10 16-13 24-7-3 2-5 3-8 4-6-1-10 1-16 3z" fill="url(#tv-beard)" stroke="#3a4aa8" stroke-width=".8"/><ellipse cx="62" cy="44" rx="6.500" ry="4.600" fill="#fff" stroke="#232a66"/><circle cx="61.500" cy="44" r="3.200" fill="#ffc21a"/><circle cx="61.500" cy="44" r="1.400" fill="#1a0a3a"/>
<path d="M51 59c6-5 16-4 24 3-8 4-18 4-24 0z" fill="url(#tv-beard)" stroke="#3a4aa8" stroke-width=".8"/>`)}
<path d="M50 42l-5 14q5 4 10 0z" fill="#a8d4fa" stroke="#3a5fb0" stroke-width=".7"/><path d="M43 66q7 6 14 0-1 6-7 6t-7-6z" fill="#3a0a4a"/>
<path d="M25 27l4-19 10 11L50 2l11 17L71 8l4 19q-25-9-50 0z" fill="url(#tv-gold)" stroke="#6b3200" stroke-width="1.300"/>${bolt(50, 17, 0.16)}`

const ORB = `<circle cx="50" cy="50" r="50" fill="url(#tv-halo)"/><circle cx="50" cy="50" r="39" fill="url(#tv-orb)" stroke="#bff4ff" stroke-width="2.500"/>
<path d="M18 58q10-6 14 3t16 2 12 8 20-6M24 34q12 4 16-4t18 2 22-2" fill="none" stroke="#d8fbff" stroke-width="1.800" opacity=".75"/><ellipse cx="38" cy="26" rx="14" ry="7" fill="#fff" opacity=".6" transform="rotate(-24 38 26)"/>`
export const ORB_LOCKED = { credit: ORB, mult: ORB }

const ingot = (x: number, y: number): string =>
  `<path d="M${x} ${y}l7-16h26l7 16z" fill="url(#tv-gold)" stroke="#6b3200" stroke-width="1.300"/><path d="M${x + 7} ${y - 16}l5-7h22l-1 7z" fill="#fff3a8" stroke="#6b3200" stroke-width="1"/><path d="M${x + 11} ${y - 4}h18M${x + 13} ${y - 10}h14" stroke="#fff8d0" stroke-width="1.600" opacity=".8"/>`

export const VAULT_SYMBOLS: Record<string, string> = {
  VA: wrap(VAULT_DOOR + VAULT_WHEEL),
  LT: wrap(`<circle cx="50" cy="52" r="46" fill="url(#tv-halo)"/>${bolt(50, 56, 0.86)}
<g stroke="#232a66" stroke-width="1.200" fill="url(#tv-cloud)"><circle cx="26" cy="22" r="13"/><circle cx="74" cy="22" r="13"/><circle cx="42" cy="15" r="15"/><circle cx="60" cy="15" r="14"/></g><path d="M16 24q34 14 68 0v6q-34 10-68 0z" fill="#4a55a8"/>`),
  GB: wrap(ingot(5, 88) + ingot(55, 88) + ingot(30, 63) + `<path d="M50 6l3 10 10 3-10 3-3 10-3-10-10-3 10-3z" fill="#fff"/>`),
  OR: wrap(ORB + bolt(50, 51, 0.5)),
  EM: `<circle cx="50" cy="50" r="30" fill="#04061c" opacity=".55" stroke="#7fa8ff" stroke-opacity=".35" stroke-width="2"/>`,
  AA: royal('A'),
  KK: royal('K'),
  QQ: royal('Q'),
  JJ: royal('J')
}
