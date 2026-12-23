// app/components/cabinet/potion-party/theme.ts
import { artImage } from '~/components/cabinet/svg'
import type { VideoTheme } from '~/components/cabinet/videoTheme'
import { CAT, cauldron, POTION_DEFS, POTION_SYMBOLS, PRIZE_COIN } from './art'
import { drawShop, paintShop, SHOP } from './scene'

export const POTION_PARTY_THEME: VideoTheme = {
  name: 'Potion Party',
  defs: POTION_DEFS,
  symbols: POTION_SYMBOLS,
  orb: { credit: PRIZE_COIN, mult: PRIZE_COIN },
  pot: cauldron,
  maxScale: 1.6,
  demo: { star: 'PO', plain: 'JJ', clear: ['WD'] },
  signs: () => [],
  scene: { ...SHOP, paint: paintShop },
  actors: (redraw) => {
    const cat = artImage(POTION_DEFS, CAT, '-6 -14 112 160', 700, redraw)
    return {
      back: drawShop,
      front: (c, t, dt, mood) => {
        // the shop cat sits left of the reels and grows into whatever room there is
        const h = Math.min(520, 300 + mood.room * 1.3)
        const w = h * 0.7
        const x = Math.min(188 - w / 2, 95 - mood.room / 2)
        const hop = Math.abs(Math.sin(t * 5)) * mood.fury * 16
        if (cat.complete) {
          c.save()
          c.translate(x, 706 - hop)
          c.rotate(Math.sin(t * 1.3) * 0.018)
          c.scale(1, 1 + Math.sin(t * 1.8) * 0.008)
          c.drawImage(cat, -w / 2, -h, w, h)
          c.restore()
        }
        if (dt > 0 && Math.random() < 0.25 * dt) mood.particles.ember(260 + Math.random() * 760, 160)
      }
    }
  },
  vars: {
    '--logo': 'linear-gradient(#ffffff, #d8ff6a 38%, #3bdc5e 62%, #d8a0ff)',
    '--logo-edge': '#2a0a5a',
    '--logo-glow': '#b04cff',
    '--logo-font': '46px/1 Bungee, sans-serif',
    '--logo-small': '36px',
    '--frame': 'linear-gradient(135deg, #f0dcff, #8a3ae0 20%, #2a0a5a 40%, #c06aff 56%, #3a0f7a 74%, #f0d8ff)',
    '--frame-glow': '#b04cffaa',
    '--reel-a': 'linear-gradient(#2a1a7a, #7a2ab8)',
    '--reel-b': 'linear-gradient(#0f4a5a, #1a9a7a)',
    '--orb-cell': '#1a0a34',
    '--orb-edge': '#d08aff',
    '--orb-glow': '#b04cff',
    '--mood': '#7dff6a66',
    '--deck-edge': '#d08aff',
    '--deck-bg': 'linear-gradient(#5b2a9c, #2a0c58 55%, #1c0840)',
    '--deck-glow': '#b04cff88',
    '--lcd-edge': '#d08aff',
    '--lcd-glow': '#b04cff77'
  }
}
