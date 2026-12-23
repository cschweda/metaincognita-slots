// app/components/cabinet/dragons-hoard/art.ts
// Original artwork, drawn in code: SVG children for a 100x100 viewBox. Symmetric
// art is one half, mirrored. Constant strings only, never user input (v-html).
// Every gradient id carries a dh- prefix: SVG ids are global to the page.
type Stop = [number, string, number?]
const mir = (h: string): string => `${h}<g transform="matrix(-1 0 0 1 100 0)">${h}</g>`
const lg = (id: string, stops: Stop[], v = '0 0 0 1'): string => {
  const [x1, y1, x2, y2] = v.split(' ')
  return `<linearGradient id="${id}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}">${stops.map(([o, c, a = 1]) => `<stop offset="${o}" stop-color="${c}" stop-opacity="${a}"/>`).join('')}</linearGradient>`
}
const rg = (id: string, stops: Stop[], p = '.4 .3 .75'): string => {
  const [x, y, r] = p.split(' ')
  return `<radialGradient id="${id}" cx="${x}" cy="${y}" r="${r}">${stops.map(([o, c, a = 1]) => `<stop offset="${o}" stop-color="${c}" stop-opacity="${a}"/>`).join('')}</radialGradient>`
}
export const DRAGON_DEFS = [
  lg('dh-gold', [[0, '#fffbd0'], [0.3, '#ffd84a'], [0.55, '#f39a10'], [0.75, '#ffcf3f'], [1, '#a34a00']]),
  lg('dh-gold2', [[0, '#fff6b0'], [0.5, '#ffb91f'], [1, '#b65300']]),
  rg('dh-jade', [[0, '#c9ffb0'], [0.3, '#3fe07a'], [0.7, '#07964f'], [1, '#024a35']]),
  rg('dh-jade2', [[0, '#f0ffc0'], [0.5, '#8df07a'], [1, '#1c9a50']], '.5 .2 .8'),
  lg('dh-flame', [[0, '#ff2d3f'], [0.5, '#ff7a18'], [1, '#ffd23f']]), lg('dh-flameUp', [[0, '#ffe45c'], [0.45, '#ff8a1c'], [1, '#e0103a']]),
  rg('dh-eye', [[0, '#fff59a'], [0.6, '#ffb000'], [1, '#d42a00']], '.5 .5 .6'),
  rg('dh-pearl', [[0, '#ffffff'], [0.35, '#f4e8ff'], [0.6, '#a9dcff'], [0.82, '#ffb8ea'], [1, '#7f6bd6']], '.36 .3 .8'),
  lg('dh-koi', [[0, '#fff8ea'], [0.35, '#ffb067'], [0.7, '#ff5a1f'], [1, '#c81e1e']]),
  lg('dh-fin', [[0, '#fff0b8', 0.95], [1, '#ff5a2a', 0.75]]),
  lg('dh-lotus', [[0, '#fff0fa'], [0.45, '#ff8fd0'], [1, '#d41f8f']]), lg('dh-lotus2', [[0, '#e6c4ff'], [0.5, '#a44dff'], [1, '#5a12b8']]),
  lg('dh-gloss', [[0, '#fff', 0.9], [1, '#fff', 0]]), lg('dh-ruby', [[0, '#ff9aa8'], [0.5, '#ff1744'], [1, '#7a0020']]),
  ...([['A', '#ffd0d0', '#ff2540', '#7d0018'], ['K', '#f0d2ff', '#b044ff', '#3d0a8a'], ['Q', '#ffd3f2', '#ff3fae', '#850052'], ['J', '#cfeeff', '#1fa0ff', '#07348f'], ['T', '#d8ffd6', '#2ed65a', '#04591f']] as [string, string, string, string][]).map(([k, a, b, c]) => lg('dh-r' + k, [[0, a], [0.42, b], [0.5, c], [0.56, b], [1, a]])),
  '<filter id="dh-sh" x="-30%" y="-30%" width="160%" height="170%"><feDropShadow dx="0" dy="3" stdDeviation="2" flood-color="#12001f" flood-opacity=".7"/></filter>'
].join('')
const petal = (len: number, w: number, rot: number, fill: string, x = 50, y = 50): string => `<path d="M${x} ${y}c${-w} ${-len * 0.35} ${-w} ${-len * 0.75} 0 ${-len}c${w} ${len * 0.25} ${w} ${len * 0.65} 0 ${len}z" fill="${fill}" stroke="#a3102b" stroke-width=".6" transform="rotate(${rot} ${x} ${y})"/>`
const range = (n: number): number[] => [...Array(n).keys()]
const gem = (x: number, y: number, r = 3): string => `<path d="M${x} ${y - r}l${r} ${r}l${-r} ${r}l${-r} ${-r}z" fill="url(#dh-ruby)" stroke="#fff3b0" stroke-width=".6"/>`
const banner = (t: string): string => `<g><path d="M4 74l8 4-8 0zM96 74l-8 4 8 0z" fill="#7a0020"/><path d="M6 73q44 9 88 0v17q-44 9-88 0z" fill="url(#dh-ruby)" stroke="url(#dh-gold)" stroke-width="2.4"/><text x="50" y="91" text-anchor="middle" font-family="Bungee" font-size="15" fill="#fff7c4" stroke="#5a0010" stroke-width="2.6" paint-order="stroke">${t}</text></g>`
const royal = (k: string, t: string): string => `<g filter="url(#dh-sh)"><text x="50" y="${t === '10' ? 75 : 80}" text-anchor="middle" font-family="Georgia,serif" font-weight="900" font-size="${t === '10' ? 68 : 86}" ${t === '10' ? 'letter-spacing="-6"' : ''} fill="url(#dh-r${k})" stroke="#4a1a00" stroke-width="11" stroke-linejoin="round" paint-order="stroke">${t}</text><text x="50" y="${t === '10' ? 75 : 80}" text-anchor="middle" font-family="Georgia,serif" font-weight="900" font-size="${t === '10' ? 68 : 86}" ${t === '10' ? 'letter-spacing="-6"' : ''} fill="url(#dh-r${k})" stroke="url(#dh-gold)" stroke-width="6.5" stroke-linejoin="round" paint-order="stroke">${t}</text></g>${gem(16, 18, 4)}${gem(84, 82, 4)}`
export const DRAGON_FACE = `
${mir(range(7).map(i => `<path d="M50 52c${6 + i} ${-8} ${12} ${-26} ${4} ${-46 + i}c10 10 18 24 6 46z" fill="url(#dh-flameUp)" stroke="#9c0f20" stroke-width=".7" transform="rotate(${22 + i * 20} 50 54)"/>`).join(''))}
${mir(`<path d="M59 29C61 17 74 16 79 3c5 9 1 17-5 21 7 0 12-3 16-8 0 11-9 17-19 17z" fill="url(#dh-gold)" stroke="#7c3500" stroke-width="1"/>
<path d="M75 40c9-3 14-9 22-8-2 12-9 20-21 20z" fill="url(#dh-jade)" stroke="#013d2b" stroke-width="1"/><path d="M80 43c6-2 9-5 13-6-2 7-6 11-13 12z" fill="#ff9aa8"/>`)}
<path d="M50 21C69 21 81 34 78 50c-2 9-6 12-7 20-2 13-11 22-21 22s-19-9-21-22c-1-8-5-11-7-20-3-16 9-29 28-29z" fill="url(#dh-jade)" stroke="#013d2b" stroke-width="1.4"/>
<path d="M30 72q20 9 40 0c0 12-9 19-20 19s-20-7-20-19z" fill="#5c0014" stroke="#013d2b"/><path d="M39 84q11-9 22 0-10 9-22 0z" fill="#ff5a7a"/>
${mir('<path d="M66 73l-3 10-4-8zM57 76l-2 5-3-5z" fill="#fffdf0" stroke="#b9a878" stroke-width=".4"/>')}
<path d="M50 55c17 0 25 6 22 14-3 7-13 8-22 8s-19-1-22-8c-3-8 5-14 22-14z" fill="url(#dh-jade2)" stroke="#0a7a44"/>
${mir(`<path d="M55 63c2-5 10-4 11 0-3 3-8 3-11 0z" fill="#083f2a"/><ellipse cx="66" cy="46" rx="9" ry="7.4" fill="#fff" stroke="#013d2b"/><circle cx="64.5" cy="46.5" r="5.4" fill="url(#dh-eye)"/><ellipse cx="64" cy="46.5" rx="1.7" ry="4.8" fill="#1a0500"/><circle cx="66.6" cy="43.8" r="1.7" fill="#fff"/>
<path d="M53 46c4-12 17-15 27-8-3 1-5 2-7 2-7-2-13 1-20 6z" fill="url(#dh-gold)" stroke="#7c3500" stroke-width=".9"/>
<path d="M69 66c14-6 17 8 29 0-7 13-17 6-28 5z" fill="url(#dh-gold2)" stroke="#7c3500" stroke-width=".7"/><path d="M72 58q4-1 5-5M70 52" stroke="#c9ffb0" stroke-width="1.2" fill="none"/>`)}
<path d="M42 24q8-4 16 0l-3 13q-5 4-10 0z" fill="url(#dh-gold)" stroke="#7c3500" stroke-width=".9"/>${gem(50, 30, 5)}<ellipse cx="50" cy="59" rx="9" ry="2" fill="#fff" opacity=".7"/>`
export const DRAGON_SYMBOLS: Record<string, string> = {
  DR: `<g filter="url(#dh-sh)">${DRAGON_FACE}</g>`,
  PH: `<g filter="url(#dh-sh)">${mir(range(4).map(i => petal(44 - i * 3, 6, 168 - i * 13, i % 2 ? 'url(#dh-gold2)' : 'url(#dh-flame)', 50, 56)).join('') + range(8).map(i => petal(50 - Math.abs(i - 2) * 3, 8, 24 + i * 12, i % 2 ? 'url(#dh-flame)' : 'url(#dh-flameUp)', 52, 56)).join('') + range(6).map(i => petal(28, 5, 34 + i * 13, 'url(#dh-gold2)', 52, 55)).join(''))}
<path d="M50 24c11 0 11 14 10 22 3 12-2 24-10 28-8-4-13-16-10-28-1-8-1-22 10-22z" fill="url(#dh-flameUp)" stroke="#9c0f20"/>${mir(range(3).map(i => petal(15 - i * 2, 3, 8 + i * 24, 'url(#dh-gold)', 50, 26)).join(''))}
${mir('<ellipse cx="54.5" cy="33" rx="2.6" ry="3" fill="#fff"/><circle cx="54.3" cy="33.4" r="1.5" fill="#1a0500"/>')}<path d="M46.500 37h7L50 46z" fill="url(#dh-gold)" stroke="#7c3500" stroke-width=".7"/>${range(3).map(i => `<path d="M43 ${52 + i * 5}q7 5 14 0" stroke="#ffe98a" stroke-width="1.6" fill="none"/>`).join('')}</g>`,
  KO: `<g filter="url(#dh-sh)"><g opacity=".9">${range(7).map(i => `<ellipse cx="${14 + i * 12}" cy="${88 + (i % 2) * 3}" rx="11" ry="5" fill="${i % 2 ? '#35d6ff' : '#0a86e8'}"/>`).join('')}</g>
<path d="M30 70C16 68 8 76 3 66c8 0 8-8 5-18 9 4 18 8 25 14z" fill="url(#dh-fin)" stroke="#b83210"/><path d="M46 36C40 20 52 10 66 12c-4 6 0 12 6 18z" fill="url(#dh-fin)" stroke="#b83210"/>
<path d="M22 66C24 42 46 22 70 24c14 1 24 10 26 20-6 12-18 16-32 20C50 70 36 80 22 66z" fill="url(#dh-koi)" stroke="#8c1c06" stroke-width="1.4"/><path d="M34 66c14-2 32-8 58-20-6 10-16 13-28 17-12 4-20 8-30 3z" fill="#fff8ea" opacity=".85"/>
${range(9).map(i => `<path d="M${36 + (i % 5) * 7} ${50 - (i % 5) * 3 + (i > 4 ? 8 : 0)}q5 1 4 7" stroke="#fff1cf" stroke-width="1.3" fill="none" opacity=".85"/>`).join('')}
<path d="M54 60c-2 12 6 20 16 20-1-8-1-15-3-22z" fill="url(#dh-fin)" stroke="#b83210"/><circle cx="82" cy="38" r="5.600" fill="#fff" stroke="#8c1c06"/><circle cx="83" cy="38" r="3" fill="#160500"/><circle cx="84.300" cy="36.600" r="1.100" fill="#fff"/><path d="M90 50q7 3 5 12M86 52q2 6-1 11" stroke="url(#dh-gold)" stroke-width="2" fill="none" stroke-linecap="round"/><path d="M42 40q14-13 32-10" stroke="#fff" stroke-width="3" opacity=".6" fill="none" stroke-linecap="round"/>
${([[12, 30], [22, 20], [92, 74]] as [number, number][]).map(([x, y]) => `<circle cx="${x}" cy="${y}" r="4" fill="#9ff0ff" opacity=".8"/><circle cx="${x - 1}" cy="${y - 1}" r="1.300" fill="#fff"/>`).join('')}</g>`,
  WD: `<g filter="url(#dh-sh)">${range(10).map(i => petal(47, 13, 18 + i * 36, 'url(#dh-lotus2)', 50, 44)).join('') + range(10).map(i => petal(42, 12, i * 36, 'url(#dh-lotus)', 50, 44)).join('')}<circle cx="50" cy="44" r="29" fill="url(#dh-gold)"/><circle cx="50" cy="44" r="25.500" fill="url(#dh-pearl)"/><ellipse cx="42" cy="31" rx="11" ry="6.500" fill="#fff" opacity=".9" transform="rotate(-28 42 31)"/>${banner('WILD')}</g>`,
  SC: `<g filter="url(#dh-sh)">${range(16).map(i => `<path d="M50 42L46 -4h8z" fill="#fff3a0" opacity=".55" transform="rotate(${i * 22.5} 50 42)"/>`).join('')}<path d="M4 34C20 52 34 38 50 38s30 14 46-4c0 24-12 38-26 38H30C16 72 4 58 4 34z" fill="url(#dh-gold)" stroke="#8a3d00" stroke-width="1.600"/><path d="M28 43c2-20 42-20 44 0-14 8-30 8-44 0z" fill="url(#dh-gold2)" stroke="#8a3d00" stroke-width="1.200"/><path d="M34 36q8-12 24-9" stroke="#fff" stroke-width="3.500" stroke-linecap="round" fill="none" opacity=".9"/><path d="M12 48q8 14 18 16" stroke="#fff" stroke-width="2.500" stroke-linecap="round" fill="none" opacity=".7"/>${banner('BONUS')}</g>`,
  AA: royal('A', 'A'), KK: royal('K', 'K'), QQ: royal('Q', 'Q'), JJ: royal('J', 'J'), TT: royal('T', '10')
}
