// app/components/cabinet/thunderhoof/theme.ts
import { drawSidekick } from '~/components/cabinet/sidekick'
import { artImage } from '~/components/cabinet/svg'
import { payOf, type VideoTheme } from '~/components/cabinet/videoTheme'
import { topWildMult } from '~/engine/wildMults'
import { formatCredits } from '~/utils/format'
import { waysIn } from '~/utils/payTag'
import { BISON_STANDING, HERD_DEFS, HERD_SYMBOLS } from './art'
import { drawPrairie, paintPrairie, PRAIRIE } from './scene'

const DUST = ['#ffd84a', '#ff9a3a', '#ff5a2a', '#fff2b0', '#ffffff'] as const

export const THUNDERHOOF_THEME: VideoTheme = {
  name: 'Thunderhoof',
  defs: HERD_DEFS,
  symbols: HERD_SYMBOLS,
  demo: { star: 'BI', plain: 'QQ', clear: ['WD', 'W2', 'W3'] },
  signs: def => [
    { tone: 'red', label: '5 Bison, each way', value: payOf(def, 'BI') },
    { tone: 'orange', label: `${def.scatter?.triggerCount} Horseshoes`, value: `${def.freeSpins?.count} FREE`, free: true },
    { tone: 'violet', label: 'Free game wilds', value: `UP TO ×${topWildMult(def)?.mult ?? 1}` },
    { tone: 'blue', label: 'Ways to win', value: formatCredits(waysIn(def)) }
  ],
  scene: { ...PRAIRIE, paint: paintPrairie },
  actors: (redraw) => {
    const bison = artImage(HERD_DEFS, BISON_STANDING, '-22 -6 144 150', 800, redraw)
    return {
      back: drawPrairie,
      front: (c, t, dt, mood) => {
        for (const side of [-1, 1] as const) {
          drawSidekick(c, bison, side, t, mood, { small: 170, big: 380, ratio: 0.96 })
          if (dt > 0 && mood.fury > 0.2) mood.particles.confetti(640 + side * 560, 480, side < 0 ? 1 : -1, 2, DUST)
        }
      }
    }
  },
  vars: {
    '--logo': 'linear-gradient(#fff8d0, #ffd23f 40%, #ff7a1a 75%, #d8281a)',
    '--logo-edge': '#3a0a0a',
    '--logo-glow': '#ff8a2a',
    '--logo-font': '64px/1 Bungee, sans-serif',
    '--logo-small': '46px',
    '--frame': 'linear-gradient(115deg, #ffe08a, #b8601a 18%, #5a2408 36%, #ffc85a 52%, #8a3e10 70%, #ffdf8a 88%, #a0501a)',
    '--frame-glow': '#ff8a2acc',
    '--reel-a': 'linear-gradient(#2a1060, #7a1f5a 60%, #c04a2a)',
    '--reel-b': 'linear-gradient(#1a1458, #5a1f6a 60%, #a03a3a)',
    '--mood': '#ffb03a99',
    '--deck-edge': '#ffc85a',
    '--deck-bg': 'linear-gradient(#8a3a12, #5a1f0a 55%, #2e0e06)',
    '--deck-glow': '#ff8a2aaa',
    '--lcd-edge': '#ffb870',
    '--lcd-glow': '#ff8a2a88'
  }
}
