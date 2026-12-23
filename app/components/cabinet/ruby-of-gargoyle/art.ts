// app/components/cabinet/ruby-of-gargoyle/art.ts
// Original artwork, drawn in code. Constant strings only, never user input
// (v-html). Every gradient id carries an rg- prefix: SVG ids are global.
import { lg, mir, range, rg, shadow } from '~/components/cabinet/svg'

const ROYALS: [string, string, string, string][] = [
  ['A', '#ffd8dc', '#f0204a', '#6a0020'], ['K', '#fff0c0', '#f0a01a', '#7a3a00'],
  ['Q', '#f0d0ff', '#b040f0', '#430a80'], ['J', '#d0fff0', '#18b088', '#04483c']
]
export const RUBY_DEFS = [
  lg('rg-gold', [[0, '#fffbd0'], [0.3, '#ffd84a'], [0.55, '#e0880c'], [0.75, '#ffd65a'], [1, '#7a3a00']]),
  lg('rg-stone', [[0, '#d4ccf0'], [0.5, '#8478bc'], [1, '#3a2e6e']]),
  lg('rg-iron', [[0, '#a89cd8'], [0.5, '#4a3e80'], [1, '#1a1040']]),
  rg('rg-ruby', [[0, '#fff0f4'], [0.25, '#ff6a8c'], [0.6, '#e8103a'], [1, '#5a0018']], '.38 .28 .8'),
  rg('rg-halo', [[0, '#ff6a8c', 0.95], [0.6, '#ff1a4a', 0.45], [1, '#ff1a4a', 0]], '.5 .5 .5'),
  rg('rg-eye', [[0, '#fffbd0'], [0.4, '#ffd23f'], [0.8, '#ff7a1a'], [1, '#a82a00']], '.5 .5 .55'),
  rg('rg-eyehalo', [[0, '#ffe27a', 0.95], [0.6, '#ffa01a', 0.45], [1, '#ffa01a', 0]], '.5 .5 .5'),
  lg('rg-wine', [[0, '#ff8aa0'], [1, '#a00828']]),
  ...ROYALS.map(([k, a, b, c]) => lg(`rg-r${k}`, [[0, a], [0.42, b], [0.5, c], [0.56, b], [1, a]])),
  shadow('rg-sh')
].join('')

const wrap = (inner: string): string => `<g filter="url(#rg-sh)">${inner}</g>`
const stud = (x: number, y: number, r = 4): string =>
  `<path d="M${x} ${y - r}l${r} ${r}-${r} ${r}-${r}-${r}z" fill="url(#rg-ruby)" stroke="#ffd84a" stroke-width="1"/>`
const royal = (k: string): string => {
  const text = (attrs: string): string => `<text x="50" y="80" text-anchor="middle" font-family="Georgia,serif" font-weight="900" font-size="84" fill="url(#rg-r${k})" stroke-linejoin="round" paint-order="stroke" ${attrs}>${k}</text>`
  return wrap(text('stroke="#14062a" stroke-width="13"') + text('stroke="url(#rg-stone)" stroke-width="7"')) + stud(50, 7) + stud(12, 91) + stud(88, 91)
}

/** The gargoyle's face, and one wing, so the wings can beat behind it. */
export const GARGOYLE_HEAD = `
${mir(`<path d="M58 28C58 12 74 12 74-4c14 12 8 32-8 38z" fill="url(#rg-gold)" stroke="#14062a" stroke-width="1.300"/><path d="M69 42l24-12c1 14-10 23-23 23z" fill="url(#rg-stone)" stroke="#14062a" stroke-width="1.300"/><path d="M73 45l14-7c-1 7-6 11-13 12z" fill="#b04a7a"/>`)}
<path d="M50 19c20 0 29 13 26 28-2 11-7 13-8 22-2 14-9 21-18 21s-16-7-18-21c-1-9-6-11-8-22-3-15 6-28 26-28z" fill="url(#rg-stone)" stroke="#14062a" stroke-width="1.700"/>
<path d="M34 70q16 7 32 0-2 15-16 16-14-1-16-16z" fill="#3a0418" stroke="#14062a"/>
${mir('<path d="M53 48q9-12 22-8-2 13-14 13-5 0-8-5z" fill="#ff1a3a" stroke="#14062a" stroke-width="1.200"/><circle cx="64" cy="46" r="3.600" fill="#fff27a"/><ellipse cx="64" cy="46" rx="1" ry="3" fill="#3a0010"/><path d="M51 43c8-12 18-13 27-7-9 1-15 3-24 11z" fill="url(#rg-iron)" stroke="#14062a"/><path d="M65 71l-3 10-4-8zM56 74l-2 5-2-5z" fill="#fffbe8"/><path d="M70 62q-4 5-10 5M72 56l5 2" stroke="#3a2e6e" stroke-width="1.500" fill="none"/>')}
<path d="M44 55l6-7 6 7-2 7h-8z" fill="#6a5ea0" stroke="#14062a" stroke-width=".9"/><path d="M50 20l9 9-9 13-9-13z" fill="url(#rg-ruby)" stroke="#ffd84a" stroke-width="2"/><path d="M50 23l4 6h-8z" fill="#fff" opacity=".6"/>`
export const GARGOYLE_WING = `<path d="M4 60C16 26 46 8 98 2c-10 12-12 20-10 30-12-2-18 4-20 16-10-4-18 0-22 12-12-6-26-4-42 0z" fill="url(#rg-stone)" stroke="#14062a" stroke-width="1.800"/><path d="M6 58Q34 26 96 4M10 58Q44 34 86 32M14 58q26-12 52-10" fill="none" stroke="#2a1e58" stroke-width="1.800"/>`

const FACETS = '<path d="M28 14h44l22 25-44 53L6 39z" fill="url(#rg-ruby)" stroke="#ffd84a" stroke-width="3" stroke-linejoin="round"/><path d="M6 39h88M28 14l8 25 14 53 14-53 8-25M36 39l14-25 14 25" fill="none" stroke="#ffd0da" stroke-width="1.300" opacity=".7"/><path d="M28 14h22L36 39H6z" fill="#fff" opacity=".38"/>'
const EYE = `<circle cx="50" cy="50" r="50" fill="url(#rg-eyehalo)"/>
<path d="M2 50Q50-4 98 50 50 104 2 50z" fill="url(#rg-iron)" stroke="url(#rg-gold)" stroke-width="4"/><circle cx="50" cy="50" r="30" fill="url(#rg-eye)" stroke="#5a1a00" stroke-width="2"/>
${range(16).map(i => `<path d="M50 50L49 23h2z" fill="#a83a00" opacity=".5" transform="rotate(${i * 22.5} 50 50)"/>`).join('')}<ellipse cx="50" cy="50" rx="7" ry="25" fill="#3a0400"/><ellipse cx="40" cy="34" rx="8" ry="4.500" fill="#fff" opacity=".8" transform="rotate(-24 40 34)"/>`
export const GEM_LOCKED = { credit: `<circle cx="50" cy="50" r="50" fill="url(#rg-halo)"/>${FACETS}`, mult: EYE }

export const RUBY_SYMBOLS: Record<string, string> = {
  GA: wrap(`<g transform="translate(46 8) scale(.54)">${GARGOYLE_WING}</g><g transform="translate(54 8) scale(-.54 .54)">${GARGOYLE_WING}</g>${GARGOYLE_HEAD}`),
  CH: wrap(`<path d="M20 12h60c2 28-8 44-24 47v14c0 5 18 6 20 17H24c2-11 20-12 20-17V59C28 56 18 40 20 12z" fill="url(#rg-gold)" stroke="#5a2400" stroke-width="2"/><ellipse cx="50" cy="13" rx="30" ry="7" fill="url(#rg-wine)" stroke="#5a2400" stroke-width="2"/>
<path d="M27 26q23 9 46 0" stroke="#5a2400" stroke-width="1.500" fill="none"/>${stud(50, 40, 9)}${stud(33, 38, 5)}${stud(67, 38, 5)}<ellipse cx="50" cy="68" rx="9" ry="4.500" fill="url(#rg-gold)" stroke="#5a2400" stroke-width="1.500"/><path d="M27 30q1 14 9 21" stroke="#fff" stroke-width="3" fill="none" opacity=".65" stroke-linecap="round"/>`),
  CR: wrap(`<path d="M14 82L5 28l23 21L50 8l22 41 23-21-9 54z" fill="url(#rg-gold)" stroke="#5a2400" stroke-width="2.200" stroke-linejoin="round"/><path d="M14 82q36 10 72 0v-12q-36 10-72 0z" fill="url(#rg-wine)" stroke="#5a2400" stroke-width="1.500"/>
${stud(50, 52, 10)}${stud(27, 60, 6)}${stud(73, 60, 6)}${[[5, 27], [50, 8], [95, 27]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="5.500" fill="url(#rg-ruby)" stroke="#ffd84a" stroke-width="1.500"/>`).join('')}`),
  RU: wrap(`<circle cx="50" cy="50" r="50" fill="url(#rg-halo)"/>${FACETS}`),
  EM: '<path d="M50 20l28 30-28 30-28-30z" fill="#14031a" opacity=".55" stroke="#ff7a94" stroke-opacity=".35" stroke-width="2"/>',
  AA: royal('A'),
  KK: royal('K'),
  QQ: royal('Q'),
  JJ: royal('J')
}
