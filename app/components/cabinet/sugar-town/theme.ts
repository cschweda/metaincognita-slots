// app/components/cabinet/sugar-town/theme.ts
import { drawSidekick } from '~/components/cabinet/sidekick'
import { artImage } from '~/components/cabinet/svg'
import type { VideoTheme } from '~/components/cabinet/videoTheme'
import { formatCredits } from '~/utils/format'
import { CASTLE, GINGERBREAD, SUGAR_DEFS, SUGAR_SYMBOLS } from './art'
import { CANDYLAND, drawCandyland, paintCandyland } from './scene'

const SPRINKLES = ['#ff3f8f', '#ffb01f', '#35c8ff', '#4dff9c', '#ffffff'] as const

export const SUGAR_TOWN_THEME: VideoTheme = {
  name: 'Sugar Town',
  defs: SUGAR_DEFS,
  symbols: SUGAR_SYMBOLS,
  maxScale: 1.6,
  demo: { star: 'LO', plain: 'QQ', clear: ['WD'] },
  signs: def => (def.buildBonus?.buildings ?? []).map((b, i) => {
    const prizes = b.prizes.map(p => p.credits)
    return {
      tone: (['green', 'blue', 'red'] as const)[i]!,
      label: def.symbols[b.symbol]!.label,
      value: `${formatCredits(Math.min(...prizes))} to ${formatCredits(Math.max(...prizes))}`
    }
  }),
  scene: { ...CANDYLAND, paint: paintCandyland },
  actors: (redraw) => {
    const baker = artImage(SUGAR_DEFS, GINGERBREAD, '0 -10 100 120', 700, redraw)
    const castle = artImage(SUGAR_DEFS, CASTLE, '-6 -10 112 112', 500, redraw)
    return {
      back: (c, t) => {
        drawCandyland(c, t)
        if (castle.complete) for (const x of [-190, 1170]) c.drawImage(castle, x, 210, 300, 300)
      },
      front: (c, t, dt, mood) => {
        for (const side of [-1, 1] as const) {
          drawSidekick(c, baker, side, t, mood, { small: 230, big: 350, ratio: 0.83 })
          if (dt > 0 && mood.fury > 0.2) mood.particles.confetti(640 + side * 560, 480, side < 0 ? 1 : -1, 2, SPRINKLES)
        }
      }
    }
  },
  vars: {
    '--logo': 'linear-gradient(#ff6ab8, #e0107a 55%, #a0006a)',
    '--logo-edge': '#8a0a5a',
    '--logo-glow': '#ff8ad0',
    '--logo-filter': 'drop-shadow(3px 0 0 #fff) drop-shadow(-3px 0 0 #fff) drop-shadow(0 3px 0 #fff) drop-shadow(0 -3px 0 #fff) drop-shadow(0 4px 6px #a0006a)',
    '--logo-font': '58px/1 Bungee, sans-serif',
    '--logo-small': '42px',
    '--frame': 'repeating-linear-gradient(45deg, #fff 0 22px, #ff2f6a 22px 44px)',
    '--frame-glow': '#ff8ad0cc',
    '--reel-a': 'linear-gradient(#ff8ad0, #ffd0ec)',
    '--reel-b': 'linear-gradient(#5ac8ff, #c8f0ff)',
    '--mood': '#fff6b088',
    '--deck-edge': '#ffffff',
    '--deck-bg': 'linear-gradient(#d41f86, #a01070 55%, #7a0858)',
    '--deck-glow': '#ff8ad0aa',
    '--lcd-edge': '#ffb0dc',
    '--lcd-glow': '#ff8ad099'
  }
}
