// app/components/cabinet/temple-of-gold/art.ts
// Original artwork, drawn in code. Constant strings only, never user input.
// Every gradient id carries a tg- prefix: SVG ids are global.
import { lg, mir, range, rg, shadow } from '~/components/cabinet/svg'

export const TEMPLE_DEFS = [
  lg('tg-gold', [[0, '#fffbd0'], [0.3, '#ffd84a'], [0.55, '#e8930c'], [0.75, '#ffd65a'], [1, '#8a4200']]),
  lg('tg-jade', [[0, '#d0ffe4'], [0.45, '#22c486'], [1, '#04543a']]),
  lg('tg-deep', [[0, '#1a9a70'], [1, '#03382a']]),
  lg('tg-fur', [[0, '#ffe08a'], [0.5, '#ff9a2a'], [1, '#b84a08']]),
  lg('tg-sky', [[0, '#a8f0ff'], [0.5, '#1fa8e8'], [1, '#0a3a9a']]),
  rg('tg-ruby', [[0, '#ffd0dc'], [0.35, '#ff2a5a'], [1, '#6a0024']]),
  shadow('tg-sh')
].join('')

const wrap = (inner: string): string => `<g filter="url(#tg-sh)">${inner}</g>`
const INK = 'stroke="#3a1600" stroke-linejoin="round"'
const feather = (deg: number, fill: string, len: number): string =>
  `<g transform="rotate(${deg} 50 62)"><path d="M50 62Q38 ${62 - len * 0.7} 50 ${62 - len}q12 ${len * 0.3} 0 ${len}z" fill="${fill}" ${INK} stroke-width="1.200"/><circle cx="50" cy="${72 - len}" r="3.500" fill="url(#tg-gold)"/></g>`

export const IDOL = `
${range(16).map(i => `<path d="M50 48L45-4h10z" fill="${i % 2 ? '#ff9a1a' : 'url(#tg-gold)'}" stroke="#6a3000" stroke-width=".8" transform="rotate(${i * 22.5} 50 48)"/>`).join('')}
<circle cx="50" cy="50" r="38" fill="url(#tg-gold)" stroke="#6a3000" stroke-width="2"/>
<path d="M20 34h60l-6-14H26z" fill="url(#tg-jade)" stroke="#6a3000" stroke-width="1.500"/>${range(5).map(i => `<circle cx="${30 + i * 10}" cy="27" r="3" fill="url(#tg-ruby)"/>`).join('')}
${mir('<rect x="56" y="42" width="18" height="12" rx="3" fill="#fff" stroke="#6a3000" stroke-width="1.500"/><rect x="60" y="43" width="8" height="10" fill="#0a7a5a"/><path d="M54 38h23" stroke="#6a3000" stroke-width="3.500"/><circle cx="87" cy="58" r="8" fill="url(#tg-jade)" stroke="#6a3000" stroke-width="1.500"/>')}
<path d="M46 44h8l5 18H41z" fill="#ffe89a" stroke="#6a3000" stroke-width="1.300"/><rect x="32" y="67" width="36" height="12" rx="3" fill="#6a1408" stroke="#6a3000" stroke-width="1.500"/><path d="M38 68v10M44 68v10M50 68v10M56 68v10M62 68v10" stroke="#ffe89a" stroke-width="3"/>`

const SPOTS = [[70, 22], [79, 34], [82, 50], [62, 17], [74, 66]] as const
export const TEMPLE_SYMBOLS: Record<string, string> = {
  MASK: wrap(`<path d="M50 4c28 0 38 16 38 40 0 28-16 52-38 52S12 72 12 44C12 20 22 4 50 4z" fill="url(#tg-gold)" ${INK} stroke-width="2"/><path d="M50 12c22 0 30 12 30 32 0 24-13 44-30 44S20 68 20 44c0-20 8-32 30-32z" fill="url(#tg-jade)" ${INK} stroke-width="1.500"/>
${mir('<path d="M56 44q10-10 20 0-10 9-20 0z" fill="#fff" stroke="#03382a" stroke-width="2"/><circle cx="66" cy="44" r="4.200" fill="#5a1400"/><path d="M53 35q12-9 26-2" stroke="#03382a" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M62 56h14M60 63h12" stroke="#04543a" stroke-width="2.500"/><circle cx="89" cy="56" r="7" fill="url(#tg-ruby)" stroke="#ffd84a" stroke-width="2"/>')}
<path d="M46 38h8l7 21q-11 7-22 0z" fill="url(#tg-deep)" stroke="#03382a" stroke-width="1.200"/><path d="M36 70q14-7 28 0-4 11-14 11t-14-11z" fill="#4a0a10" stroke="#03382a" stroke-width="2"/><path d="M41 70h18v4H41z" fill="#fff6d8"/><path d="M50 13l8 9-8 10-8-10z" fill="url(#tg-ruby)" stroke="#ffd84a" stroke-width="2"/><path d="M27 34q3-12 11-16" stroke="#fff" stroke-width="4" fill="none" opacity=".6" stroke-linecap="round"/>`),
  JAGUAR: wrap(`${mir(`<circle cx="80" cy="22" r="14" fill="url(#tg-fur)" ${INK} stroke-width="2"/><circle cx="80" cy="23" r="7" fill="#6a1a1a"/>`)}<path d="M50 9c26 0 39 17 39 39 0 24-17 45-39 45S11 72 11 48C11 26 24 9 50 9z" fill="url(#tg-fur)" ${INK} stroke-width="2"/>
${mir(`${SPOTS.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="4" fill="none" stroke="#5a1e00" stroke-width="3"/>`).join('')}<path d="M55 45q10-11 21-3-4 11-15 9-5-2-6-6z" fill="#c8ff5a" ${INK} stroke-width="2"/><ellipse cx="66" cy="45" rx="2.200" ry="5" fill="#1a0800"/><path d="M52 40q10-10 25-6" stroke="#3a1600" stroke-width="3.500" fill="none"/>`)}
<path d="M50 56c16-4 22 6 20 15-2 9-11 9-20 5-9 4-18 4-20-5-2-9 4-19 20-15z" fill="#fff4dc" ${INK} stroke-width="1.500"/><path d="M41 55h18l-9 10z" fill="#c8285a" ${INK} stroke-width="1.500"/><path d="M36 74q14 6 28 0-2 13-14 13t-14-13z" fill="#6a0a18" ${INK} stroke-width="1.500"/><path d="M39 75l3 8 4-7zM61 75l-3 8-4-7z" fill="#fff"/><path d="M50 12l7 8-7 9-7-9z" fill="url(#tg-jade)" stroke="#ffd84a" stroke-width="2"/>`),
  CROWN: wrap(`${[-66, -44, -22, 0, 22, 44, 66].map((a, i) => feather(a, ['url(#tg-sky)', 'url(#tg-ruby)', 'url(#tg-jade)'][i % 3]!, i % 2 ? 54 : 60)).join('')}
<path d="M12 62q38-22 76 0l-5 27q-33-14-66 0z" fill="url(#tg-gold)" ${INK} stroke-width="2"/><circle cx="50" cy="66" r="15" fill="url(#tg-gold)" ${INK} stroke-width="2"/><circle cx="50" cy="66" r="9" fill="url(#tg-ruby)" stroke="#fff3a8" stroke-width="1.500"/><circle cx="26" cy="70" r="5" fill="url(#tg-jade)" ${INK}/><circle cx="74" cy="70" r="5" fill="url(#tg-jade)" ${INK}/>`),
  GOLD: wrap(`<path d="M2 84l12-28h34l10 28z" fill="url(#tg-gold)" ${INK} stroke-width="2"/><path d="M42 84l10-28h34l12 28z" fill="url(#tg-gold)" ${INK} stroke-width="2"/><path d="M20 56l12-30h36l12 30z" fill="url(#tg-gold)" ${INK} stroke-width="2"/><path d="M32 26l7-10h32l-3 10z" fill="#fff7c0" ${INK} stroke-width="1.500"/>
<circle cx="50" cy="42" r="9" fill="#ffe27a" stroke="#8a4200" stroke-width="2"/><path d="M50 35v14M43 42h14" stroke="#8a4200" stroke-width="2.500"/><path d="M27 50l8-20M9 78l8-17M50 78l7-17" stroke="#fff" stroke-width="3.500" opacity=".75" stroke-linecap="round"/><path d="M86 8l3 8 8 3-8 3-3 8-3-8-8-3 8-3z" fill="#fff"/>`),
  IDOL: wrap(`<g transform="translate(5 6) scale(.9)">${IDOL}</g>`)
}
