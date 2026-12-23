// app/components/cabinet/classic/theme.ts
// What sets the three classics apart: room, trim, light, and a little wear.
import { wear } from '~/components/cabinet/bally/art'
import { DIAMOND_SYMBOLS, SEVENS_SYMBOLS, STOCK_SYMBOLS } from './art'
import { drawBlaze, drawDiamonds, drawParlor, paintBlaze, paintDiamonds, paintParlor } from './scenes'

type Paint = (c: CanvasRenderingContext2D) => void
export interface ClassicTheme {
  symbols: Record<string, string>
  paint: Paint
  draw: (c: CanvasRenderingContext2D, t: number) => void
  /** examples for "How this pays": what stands on each path */
  demo: string[][]
  vars: Record<string, string>
}
const same = (s: string): string[] => [s, s, s]
const paper = (edge: string, mid: string): string => `linear-gradient(90deg, #0002, #0000 6% 94%, #0002), linear-gradient(${edge}, ${mid} 50%, ${edge})`

export const CLASSIC_THEMES: Record<string, ClassicTheme> = {
  'diamond-doubler': {
    symbols: DIAMOND_SYMBOLS,
    paint: paintDiamonds,
    draw: drawDiamonds,
    demo: [same('S7'), ['DW', 'B3', 'B3'], ['DW', 'DW', 'S7'], ['CH', 'BL', 'B1']],
    vars: {
      '--logo': 'linear-gradient(#ffffff, #cfeeff 42%, #4aa8f0 60%, #ffffff)', '--logo-edge': '#0a2a6a', '--logo-glow': '#8ad8ff',
      '--trim': 'linear-gradient(135deg, #fff, #99aabb 18%, #3a4658 34%, #f4faff 50%, #6a7a90 68%, #fff 84%, #7a8aa0)', '--glow': '#8ad8ff',
      '--paper': paper('#d5deec', '#ffffff'), '--line': '#ff2a4a', '--sign': 'linear-gradient(#2a72c8, #0a2f7a)', '--sign-lit': 'linear-gradient(#0f63c0, #0a3a9a)',
      '--deck-edge': '#e8f4ff', '--deck-bg': 'linear-gradient(#2a5aa8, #123674 50%, #081a44)', '--deck-glow': '#6ac8ff88', '--lcd-edge': '#9ad0ff', '--lcd-glow': '#4ab0ff66',
      '--wear': wear(12, 800, 418)
    }
  },
  'sevens-ablaze': {
    symbols: SEVENS_SYMBOLS,
    paint: paintBlaze,
    draw: drawBlaze,
    demo: [same('F7'), ['F7', 'S7', 'S7'], ['B1', 'B3', 'B2'], ['CH', 'BL', 'B1']],
    vars: {
      '--logo': 'linear-gradient(#fffbd0, #ffd23f 40%, #ff6a1a 62%, #fff0a0)', '--logo-edge': '#5a0008', '--logo-glow': '#ff7a2a',
      '--trim': 'linear-gradient(135deg, #fff6b0, #f39a10 18%, #8a3400 34%, #ffd84a 52%, #a34a00 70%, #fff0a0 84%, #c86a00)', '--glow': '#ff7a2a',
      '--paper': paper('#eadcc8', '#fffaf0'), '--line': '#ff2a2a', '--sign': 'linear-gradient(#8a1410, #4a0408)', '--sign-lit': 'linear-gradient(#d42814, #8a0610)',
      '--deck-edge': '#ffd84a', '--deck-bg': 'linear-gradient(#a01818, #6a0a10 50%, #3a0408)', '--deck-glow': '#ff6a2a99', '--lcd-edge': '#ffb04a', '--lcd-glow': '#ff6a2a66',
      '--wear': wear(77, 800, 418)
    }
  },
  'stock-rush': {
    symbols: STOCK_SYMBOLS,
    paint: paintParlor,
    draw: drawParlor,
    demo: [same('R7'), same('BE'), same('WM'), ['R7', 'R7', 'BB'], same('BE')],
    vars: {
      '--logo': 'linear-gradient(#ffffff, #6af8ff 42%, #ff5ac8 62%, #fff0a0)', '--logo-edge': '#2a0a6a', '--logo-glow': '#ff4ac0',
      '--trim': 'linear-gradient(135deg, #ffb0e8, #e01a8a 22%, #3a0a6a 42%, #3df0ff 58%, #1a3a9a 76%, #ffd0f4)', '--glow': '#ff4ac0',
      '--paper': paper('#d4daf0', '#ffffff'), '--line': '#1fb8e0', '--sign': 'linear-gradient(#5a1a9a, #2a0a5a)', '--sign-lit': 'linear-gradient(#d01a8a, #7a0a6a)',
      '--deck-edge': '#3df0ff', '--deck-bg': 'linear-gradient(#5a1a9a, #38107a 50%, #12063a)', '--deck-glow': '#ff4ac088', '--lcd-edge': '#ff7ad8', '--lcd-glow': '#ff4ac066',
      '--wear': wear(31, 800, 372)
    }
  }
}
