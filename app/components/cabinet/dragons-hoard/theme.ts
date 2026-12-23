// app/components/cabinet/dragons-hoard/theme.ts
import { artImage } from '~/components/cabinet/svg'
import { payOf, type VideoTheme } from '~/components/cabinet/videoTheme'
import { DRAGON_DEFS, DRAGON_FACE, DRAGON_SYMBOLS } from './art'
import { dragonHeadAt, drawDragonBody } from './dragon'
import { paintScene, SCENE } from './scene'

export const DRAGONS_HOARD_THEME: VideoTheme = {
  name: 'Dragon\'s Hoard',
  defs: DRAGON_DEFS,
  symbols: DRAGON_SYMBOLS,
  demo: { star: 'DR', plain: 'TT', clear: ['WD'] },
  signs: def => [
    { tone: 'red', label: '5 Dragons', value: payOf(def, 'DR') },
    { tone: 'orange', label: '5 Phoenix', value: payOf(def, 'PH') },
    { tone: 'green', label: `${def.scatter?.triggerCount} Ingots`, value: `${def.freeSpins?.count} FREE`, free: true },
    { tone: 'blue', label: 'Ways to win', value: String(3 ** def.strips.length) }
  ],
  scene: { ...SCENE, paint: paintScene },
  actors: (redraw) => {
    const head = artImage(DRAGON_DEFS, DRAGON_FACE, '-6 -6 112 112', 360, redraw)
    return {
      back: drawDragonBody,
      front: (c, t, dt, mood) => {
        const [x, y] = dragonHeadAt(t)
        if (head.complete) {
          const s = 1 + mood.fury * 0.12
          c.save()
          c.translate(x, y)
          c.rotate(Math.sin(t * 1.4) * 0.07)
          c.scale(s, s)
          c.drawImage(head, -98, -98, 196, 196)
          c.restore()
        }
        if (dt === 0) return
        if (Math.random() < 0.5 * dt) mood.particles.ember(Math.random() * 1280, 810)
        if (mood.fury > 0) for (let i = 0; i < 4; i++) mood.particles.fire(x - 2, y + 45, -1)
      }
    }
  },
  vars: {
    '--logo': 'linear-gradient(#fffde0, #ffd23f 40%, #ff7a18 58%, #fff0a0 75%, #e0103a)',
    '--logo-edge': '#6b0014',
    '--logo-glow': '#ff5a1f',
    '--frame': 'linear-gradient(135deg, #fff6b0, #f39a10 18%, #8a3400 34%, #ffd84a 52%, #a34a00 70%, #fff0a0 84%, #c86a00)',
    '--frame-glow': '#ff6a1f88',
    '--reel-a': 'linear-gradient(#7a1fae, #c2247c 45%, #ff6a3a)',
    '--reel-b': 'linear-gradient(#0e5fc4, #1aa3c9 45%, #38d9a9)'
  }
}
