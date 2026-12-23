// app/components/cabinet/canal-royale/theme.ts
import { artImage } from '~/components/cabinet/svg'
import { payOf, type VideoTheme } from '~/components/cabinet/videoTheme'
import { CANAL_DEFS, CANAL_SYMBOLS, MASK_FACE } from './art'
import { drawCanal, paintVenice, VENICE } from './scene'

const CONFETTI = ['#ff3d6a', '#ffd23f', '#4de8d8', '#b07cff', '#ff9a3a', '#ffffff'] as const

export const CANAL_ROYALE_THEME: VideoTheme = {
  name: 'Canal Royale',
  defs: CANAL_DEFS,
  symbols: CANAL_SYMBOLS,
  demo: { star: 'LI', plain: 'TT', clear: ['WD'] },
  signs: (def, bet) => [
    { tone: 'red', label: '5 Winged Lions', value: payOf(def, 'LI') },
    { tone: 'violet', label: '5 Masks', value: payOf(def, 'MA') },
    { tone: 'green', label: `${def.scatter?.triggerCount} Gondolas`, value: `${def.freeSpins?.count} FREE ×${def.freeSpins?.multiplier}`, free: true },
    { tone: 'blue', label: 'Lines played', value: `${bet} OF ${def.maxCoins}` }
  ],
  scene: { ...VENICE, paint: paintVenice },
  actors: (redraw) => {
    const mask = artImage(CANAL_DEFS, MASK_FACE, '-6 -8 112 112', 400, redraw)
    return {
      back: drawCanal,
      front: (c, t, dt, mood) => {
        // two masked revelers sway beside the reels, and throw confetti on a win
        for (const side of [-1, 1] as const) {
          const x = side < 0 ? 78 : 1202
          const y = 470 + Math.sin(t * 1.1 + side) * 14
          if (mask.complete) {
            const s = 1 + mood.fury * 0.1
            c.save()
            c.translate(x, y)
            c.rotate(side * 0.1 + Math.sin(t * 1.3 + side) * (0.06 + mood.fury * 0.05))
            c.scale(s * side, s)
            c.drawImage(mask, -112, -112, 224, 224)
            c.restore()
          }
          if (dt > 0 && mood.fury > 0.2) mood.particles.confetti(x, y + 40, side < 0 ? 1 : -1, 2, CONFETTI)
        }
        if (dt > 0 && Math.random() < 0.06 * dt) mood.particles.confetti(Math.random() * 1280, 0, Math.random() < 0.5 ? 1 : -1, 1, CONFETTI)
      }
    }
  },
  vars: {
    '--logo': 'linear-gradient(#fffdf0, #ffe08a 42%, #e58a12 60%, #fff0c0 78%, #ff5a7a)',
    '--logo-edge': '#3a0430',
    '--logo-glow': '#3a0650',
    '--logo-font': 'italic 900 70px/1 Georgia, serif',
    '--logo-case': 'none',
    '--logo-small': '46px',
    '--frame': 'linear-gradient(135deg, #fffaf0, #f0d9b0 16%, #b98a4a 32%, #fff4dc 50%, #c99a5a 68%, #fffaf0 84%, #a8743a)',
    '--frame-glow': '#ff8ab0aa',
    '--reel-a': 'linear-gradient(#5a0a4a, #b01a4a 48%, #ff8a4a)',
    '--reel-b': 'linear-gradient(#0a2a7a, #0f7aa0 48%, #4ae0c0)',
    '--mood': '#ff5aa099',
    '--deck-edge': '#ffd98a',
    '--deck-bg': 'linear-gradient(#8a1a4a, #4a0a38 55%, #1c0420)',
    '--deck-glow': '#ff5a8a99',
    '--lcd-edge': '#ffb070',
    '--lcd-glow': '#ff8a5a77'
  }
}
