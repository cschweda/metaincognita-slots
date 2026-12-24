// app/components/cabinet/high-roller-row/theme.ts
import { drawSidekick } from '~/components/cabinet/sidekick'
import { artImage } from '~/components/cabinet/svg'
import type { VideoTheme } from '~/components/cabinet/videoTheme'
import { formatCredits } from '~/utils/format'
import { dieFace, FLAMINGO_STANDING, ROLLER_DEFS, ROLLER_SYMBOLS } from './art'
import { drawStrip, paintStrip, STRIP } from './scene'

const CONFETTI = ['#ff3fa0', '#35f0ff', '#ffd23f', '#a86aff', '#ffffff'] as const

export const HIGH_ROLLER_THEME: VideoTheme = {
  name: 'High Roller Row',
  defs: ROLLER_DEFS,
  symbols: ROLLER_SYMBOLS,
  demo: { star: 'FL', plain: 'QQ', clear: ['WD'] },
  signs: (def) => {
    const prizes = [...def.boardBonus?.spaces ?? []].sort((a, b) => b.credits - a.credits)
    return prizes.slice(0, 3).map((s, i) => ({ tone: (['red', 'violet', 'blue'] as const)[i]!, label: s.name, value: formatCredits(s.credits) }))
  },
  scene: { ...STRIP, paint: paintStrip },
  actors: (redraw) => {
    const bird = artImage(ROLLER_DEFS, FLAMINGO_STANDING, '0 -10 104 170', 800, redraw)
    const die = artImage(ROLLER_DEFS, dieFace(6), '0 0 100 100', 200, redraw)
    return {
      back: drawStrip,
      front: (c, t, dt, mood) => {
        for (const side of [-1, 1] as const) {
          drawSidekick(c, bird, side, t, mood, { small: 290, big: 440, ratio: 0.61 })
          if (die.complete && mood.room > 90) { // fuzzy-dice weather, where there is room
            c.save()
            c.translate(640 + side * 700, 150 + Math.sin(t * 1.4 + side) * 18)
            c.rotate(t * 0.5 * side)
            c.drawImage(die, -44, -44, 88, 88)
            c.restore()
          }
          if (dt > 0 && mood.fury > 0.2) mood.particles.confetti(640 + side * 560, 480, side < 0 ? 1 : -1, 2, CONFETTI)
        }
      }
    }
  },
  vars: {
    '--logo': 'linear-gradient(#ffffff, #fff27a 40%, #ff5ab0 80%, #ff2a8a)',
    '--logo-edge': '#4a0a6a',
    '--logo-glow': '#ff3fa0',
    '--logo-font': '60px/1 Bungee, sans-serif',
    '--logo-small': '37px',
    '--frame': 'repeating-linear-gradient(90deg, #ff2a8a 0 24px, #ffd23f 24px 32px, #7a1ae0 32px 56px, #35f0ff 56px 64px)',
    '--frame-glow': '#ff3fa0cc',
    '--reel-a': 'linear-gradient(#2a0f6a, #6a1a9a)',
    '--reel-b': 'linear-gradient(#0f2a7a, #1a5aa8)',
    '--mood': '#ff5ab088',
    '--deck-edge': '#ffd23f',
    '--deck-bg': 'linear-gradient(#6a1aa8, #3a0a78 55%, #1a0448)',
    '--deck-glow': '#ff3fa0aa',
    '--lcd-edge': '#ff8ac8',
    '--lcd-glow': '#ff3fa088'
  }
}
