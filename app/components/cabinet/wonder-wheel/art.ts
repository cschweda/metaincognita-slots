// app/components/cabinet/wonder-wheel/art.ts
// Original artwork, drawn in code: SVG children for a 100x100 viewBox. Constant
// strings only, never user input (v-html). Gradient ids carry a ww- prefix:
// SVG ids are global to the page.
const lg = (id: string, ...stops: string[]): string =>
  `<linearGradient id="ww-${id}" x1="0" y1="0" x2="0" y2="1">${stops.map((c, i) => `<stop offset="${i / (stops.length - 1)}" stop-color="${c}"/>`).join('')}</linearGradient>`
const range = (n: number): number[] => [...Array(n).keys()]
const polar = (r: number, deg: number, cx = 50, cy = 50): string => {
  const a = (deg - 90) * Math.PI / 180
  return `${(cx + r * Math.cos(a)).toFixed(2)} ${(cy + r * Math.sin(a)).toFixed(2)}`
}

/** Shared by the big wheel and its reel symbol. */
export const WEDGE_COLORS = ['#e8174e', '#ff8a00', '#0a9fd6', '#7c3aed', '#e0359a', '#12a150']

export const WHEEL_DEFS = [
  lg('seven', '#fff36b', '#ff9d1f', '#ff2d78', '#b3006e'),
  lg('star', '#fffbd0', '#ffd21f', '#ff8a00'),
  lg('pink', '#ff9ad0', '#f0187f', '#97004c'),
  lg('violet', '#cdb0ff', '#7c3aed', '#3d0d9c'),
  lg('cyan', '#9aefff', '#0a93cf', '#004f86'),
  lg('red', '#ff6a6a', '#d1102f', '#7d0018'),
  lg('gold', '#fff7c0', '#ffc62e', '#b86200'),
  '<radialGradient id="ww-cherry" cx=".35" cy=".28" r=".8"><stop offset="0" stop-color="#ffd0d8"/><stop offset=".25" stop-color="#ff3557"/><stop offset=".8" stop-color="#a3001f"/><stop offset="1" stop-color="#560010"/></radialGradient>',
  '<radialGradient id="ww-shine" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#fff" stop-opacity=".5"/><stop offset=".55" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".28"/></radialGradient>',
  '<filter id="ww-drop" x="-20%" y="-20%" width="140%" height="150%"><feDropShadow dx="0" dy="2.5" stdDeviation="1.6" flood-color="#1a0040" flood-opacity=".55"/></filter>'
].join('')

const wrap = (inner: string): string => `<g filter="url(#ww-drop)">${inner}</g>`

const bar = (y: number, h: number, fill: string): string =>
  `<rect x="7" y="${y}" width="86" height="${h}" rx="7" fill="url(#ww-${fill})" stroke="#2a0650" stroke-width="2.5"/>`
  + `<rect x="10.500" y="${y + 3}" width="79" height="${h * 0.32}" rx="4" fill="#fff" opacity=".38"/>`
  + `<text x="50" y="${y + h * 0.78}" text-anchor="middle" font-family="Bungee" font-size="${h * 0.8}" fill="#fff" stroke="#2a0650" stroke-width="3" paint-order="stroke" letter-spacing="4">BAR</text>`

const star = (cx: number, cy: number, r: number): string =>
  range(10).map(i => polar(i % 2 ? r * 0.46 : r, i * 36, cx, cy)).join(' L')

export const WHEEL_SYMBOLS: Record<string, string> = {
  W7: wrap(['stroke="#2a0650" stroke-width="13"', 'stroke="#29e0ff" stroke-width="7"', 'stroke="#fff" stroke-width="2.5"']
    .map(s => `<path d="M17 13h67v17L55 90H31L58 34H17z" fill="url(#ww-seven)" ${s} stroke-linejoin="round"/>`).join('')
    + '<path d="M22 17h56v5H22z" fill="#fff" opacity=".65"/>'),
  ST: wrap(['#ff2d8a', '#ffb020', '#22c8ff'].map((c, i) =>
    `<path d="M${4 + i * 7} ${70 + i * 9}Q${28 + i * 5} ${70 + i * 4} ${48 + i * 4} ${44 + i * 5}" stroke="${c}" stroke-width="8" fill="none" stroke-linecap="round"/>`).join('')
  + `<path d="M${star(60, 42, 37)}Z" fill="url(#ww-star)" stroke="#8a3b00" stroke-width="3" stroke-linejoin="round"/>`
  + '<path d="M58 14L52 34 34 34z" fill="#fff" opacity=".7"/><circle cx="53" cy="42" r="3" fill="#5a2400"/><circle cx="67" cy="42" r="3" fill="#5a2400"/><path d="M52 49q8 8 16 0" stroke="#5a2400" stroke-width="2.6" fill="none" stroke-linecap="round"/>'),
  B3: wrap(bar(7, 27, 'pink') + bar(37, 27, 'pink') + bar(67, 27, 'pink')),
  B2: wrap(bar(18, 30, 'violet') + bar(53, 30, 'violet')),
  B1: wrap(bar(32, 36, 'cyan')),
  CH: wrap('<path d="M32 58Q34 28 62 20M70 60Q70 34 62 20" stroke="#0b7a3a" stroke-width="4.500" fill="none" stroke-linecap="round"/><path d="M62 21q12-14 28-6-10 14-28 6z" fill="#20b85a" stroke="#0b5a2c" stroke-width="1.500"/>'
    + [[30, 68], [70, 71]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="21" fill="url(#ww-cherry)" stroke="#560010" stroke-width="1.500"/><ellipse cx="${x! - 7}" cy="${y! - 9}" rx="6" ry="4" fill="#fff" opacity=".85" transform="rotate(-30 ${x! - 7} ${y! - 9})"/>`).join('')
    + `<path d="M${star(60, 17, 14)}Z" fill="#fff3a0" stroke="#ff7a00" stroke-width="2.500"/>`),
  WH: wrap('<circle cx="50" cy="47" r="45" fill="url(#ww-gold)" stroke="#7a3b00" stroke-width="1.500"/>'
    + range(12).map(i => `<path d="M50 47L${polar(39, i * 30, 50, 47)}A39 39 0 0 1 ${polar(39, i * 30 + 30, 50, 47)}Z" fill="${WEDGE_COLORS[i % 6]}" stroke="#fff" stroke-width="1"/>`).join('')
    + range(12).map(i => `<circle cx="${polar(42, i * 30 + 15, 50, 47).split(' ')[0]}" cy="${polar(42, i * 30 + 15, 50, 47).split(' ')[1]}" r="1.800" fill="#fffbe0"/>`).join('')
    + '<circle cx="50" cy="47" r="39" fill="url(#ww-shine)"/>'
    + '<path d="M2 62h96l-6 13 6 13H2l6-13z" fill="url(#ww-red)" stroke="#fff3a0" stroke-width="2.500"/><text x="50" y="82.500" text-anchor="middle" font-family="Bungee" font-size="20" fill="#fff" textLength="74" lengthAdjust="spacingAndGlyphs">WHEEL</text>'),
  BL: '<text x="50" y="76" text-anchor="middle" font-family="Bungee" font-size="12" fill="#7d6ba6">NO PRIZE</text>'
}
