// app/components/cabinet/bally/theme.ts
// What sets the three apart: shape, paint, and which photographs hang behind them.
// All three stand in the back room.
import { wear, wood } from './art'

export interface Print {
  /** file in public/photos, without the vegas- prefix */
  src: string
  /** center of the print in stage px, from the machine's middle */
  x: number
  y: number
  w: number
  h: number
  tilt: number
  /** which part of the photo to keep */
  crop?: string
}
export interface BallyTheme {
  /** the two Ballys follow the cabinets in the maker's own parts catalog */
  shape: 'square' | 'silver' | 'giant'
  prints: Print[]
  /** cabinet sides, painted top glass, and its lettering */
  body: string
  glass: string
  rays: string
  ink: string
  edge: string
  deck: string
  wear: string
  glow: string
  /** examples for "How this pays": the symbol on each path */
  demo: string[]
}

/** Two walls of prints, close enough to overlap, wide enough for any screen. */
const hang = (left: string[], right: string[], tall: [string, string], out = 0): Print[] => {
  const column = (names: string[], x: number, sign: number): Print[] => names.map((src, i) =>
    ({ src, x: sign * (x + (i % 2) * 26), y: 118 + i * 282, w: 446, h: 304, tilt: [-4, 3, -2][i]! * sign }))
  const inner = [...column(left, 560, -1), ...column(right, 560, 1)]
  const outer: Print[] = [-1, 1].flatMap((s, i) => [
    { src: tall[i]!, x: s * 960, y: 250, w: 380, h: 540, tilt: 3 * s },
    { src: i === 0 ? 'blur' : 'strip', x: s * 990, y: 660, w: 430, h: 296, tilt: -3 * s },
    { src: i === 0 ? 'motel' : 'cowboy', x: s * 1310, y: 200, w: 430, h: 420, tilt: -4 * s, crop: '70% 50%' },
    { src: i === 0 ? 'nugget' : 'casino', x: s * 1330, y: 610, w: 430, h: 330, tilt: 2 * s }
  ])
  return [...outer, ...inner].map(p => ({ ...p, x: p.x + Math.sign(p.x) * out })) // the nearest ones on top
}

export const BALLY_THEMES: Record<string, BallyTheme> = {
  'big-lulu': {
    shape: 'giant',
    prints: hang(['strip', 'casino', 'swirl'], ['motel', 'nugget', 'cowboy'], ['nugget-tall', 'swirl'], 250),
    body: wood(33, '#241008', '#8a4a2c'),
    glass: 'radial-gradient(circle at 50% 115%, #ffdc9a, #e08a58 30%, #a83a34 58%, #23595c)',
    rays: '#ffe2b0',
    ink: '#a5302a',
    edge: '#fbe8c0',
    deck: 'linear-gradient(#2f6a6a, #1c4448 50%, #0c2226)',
    wear: wear(57, 1120, 382),
    glow: '#ffb45a',
    demo: ['PL', 'OR', 'CH']
  },
  'series-e-3line': {
    shape: 'square',
    prints: hang(['casino', 'cowboy', 'motel'], ['nugget', 'strip', 'blur'], ['swirl', 'nugget-tall']),
    body: wood(9, '#200d06', '#6e3a20'),
    glass: 'radial-gradient(circle at 50% 110%, #ffd98a, #d9803a 34%, #a2361f 68%, #5e1710)',
    rays: '#ffe2a0',
    ink: '#8f2416',
    edge: '#f8e3b0',
    deck: 'linear-gradient(#8f5a34, #5d331b 50%, #2f170b)',
    wear: wear(37, 760, 382),
    glow: '#ff9a3a',
    demo: ['PL', 'OR', 'BE']
  },
  'series-e-multiplier': {
    shape: 'silver',
    prints: hang(['nugget', 'motel', 'cowboy'], ['casino', 'blur', 'strip'], ['nugget-tall', 'swirl']),
    body: 'linear-gradient(#26231f, #0e0c0a)',
    glass: 'radial-gradient(circle at 50% 110%, #ffe9a0, #c9a544 34%, #5f7438 70%, #2c3a1a)',
    rays: '#fff0b8',
    ink: '#33471f',
    edge: '#fbeec0',
    deck: 'linear-gradient(#3a3733, #1c1a18 50%, #0c0b0a)',
    wear: wear(91, 760, 382),
    glow: '#e8c04a',
    demo: ['PL', 'CH']
  }
}
