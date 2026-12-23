// app/components/cabinet/yeti-peak/theme.ts
import { drawSidekick } from '~/components/cabinet/sidekick'
import { artImage } from '~/components/cabinet/svg'
import { payOf, type VideoTheme } from '~/components/cabinet/videoTheme'
import { PENGUIN, YETI, YETI_DEFS, YETI_SYMBOLS } from './art'
import { drawPeaks, paintPeaks, PEAKS } from './scene'

export const YETI_PEAK_THEME: VideoTheme = {
  name: 'Yeti Peak',
  defs: YETI_DEFS,
  symbols: YETI_SYMBOLS,
  maxScale: 1.6,
  demo: { star: 'PE', plain: 'JJ', clear: ['WD', 'SG'] },
  signs: def => [
    { tone: 'blue', label: 'Giant symbol, 3 × 3', value: `1 IN ${(def.giant?.denom ?? 0) / (def.giant?.numer ?? 1)}` },
    { tone: 'red', label: '5 Penguins', value: payOf(def, 'PE') },
    { tone: 'violet', label: `${def.scatter?.triggerCount} Snow Globes, all giant`, value: `${def.freeSpins?.count} FREE`, free: true }
  ],
  scene: { ...PEAKS, paint: paintPeaks },
  actors: (redraw) => {
    const yeti = artImage(YETI_DEFS, YETI, '-6 -2 112 156', 700, redraw)
    const penguin = artImage(YETI_DEFS, PENGUIN, '-4 0 108 104', 600, redraw)
    return {
      back: drawPeaks,
      front: (c, t, dt, mood) => {
        drawSidekick(c, yeti, -1, t, mood, { small: 300, big: 540, ratio: 0.72 })
        drawSidekick(c, penguin, 1, t, mood, { small: 210, big: 380, ratio: 1.04 })
        if (dt > 0 && mood.fury > 0.2) mood.particles.confetti(240 + Math.random() * 800, 120, Math.random() < 0.5 ? 1 : -1, 1, ['#ffffff', '#bfefff'])
      }
    }
  },
  vars: {
    '--logo': 'linear-gradient(#ffffff, #d8f6ff 40%, #3ac0ff 62%, #ffffff)',
    '--logo-edge': '#0a2a7a',
    '--logo-glow': '#6ad8ff',
    '--logo-small': '46px',
    '--frame': 'linear-gradient(135deg, #ffffff, #9ae0ff 20%, #2a6ac0 40%, #e8faff 56%, #3a8ad8 74%, #ffffff)',
    '--frame-glow': '#6ad8ffaa',
    '--reel-a': 'linear-gradient(#123a8a, #3a9ad8)',
    '--reel-b': 'linear-gradient(#3a1f8a, #7a6ae0)',
    '--mood': '#6ad8ff66',
    '--deck-edge': '#bfefff',
    '--deck-bg': 'linear-gradient(#1f5aa8, #0f2f7a 55%, #0a1f5a)',
    '--deck-glow': '#6ad8ff88',
    '--lcd-edge': '#9ae0ff',
    '--lcd-glow': '#6ad8ff77'
  }
}
