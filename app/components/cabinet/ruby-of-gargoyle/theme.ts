// app/components/cabinet/ruby-of-gargoyle/theme.ts
import { artImage } from '~/components/cabinet/svg'
import { jackpotSigns, type VideoTheme } from '~/components/cabinet/videoTheme'
import { GARGOYLE_HEAD, GARGOYLE_WING, GEM_LOCKED, RUBY_DEFS, RUBY_SYMBOLS } from './art'
import { CATHEDRAL, drawNight, paintCathedral } from './scene'

export const RUBY_OF_GARGOYLE_THEME: VideoTheme = {
  name: 'Ruby of Gargoyle',
  defs: RUBY_DEFS,
  symbols: RUBY_SYMBOLS,
  orb: GEM_LOCKED,
  demo: { star: 'GA', plain: 'JJ', clear: [] },
  signs: (def, _bet, grand) => jackpotSigns(def, grand),
  scene: { ...CATHEDRAL, paint: paintCathedral },
  actors: (redraw) => {
    const head = artImage(RUBY_DEFS, GARGOYLE_HEAD, '-4 -8 108 108', 400, redraw)
    const wing = artImage(RUBY_DEFS, GARGOYLE_WING, '0 -18 100 100', 400, redraw)
    return {
      back: drawNight,
      front: (c, t, dt, mood) => {
        // two gargoyles hover beside the reels; a win sets them beating their wings
        for (const side of [-1, 1] as const) {
          const x = side < 0 ? 74 : 1206
          const beat = Math.sin(t * (2.2 + mood.fury * 3) + side) * (0.16 + mood.fury * 0.12)
          const y = 450 + Math.sin(t * 1.2 + side) * 13 - mood.fury * 14
          if (wing.complete && head.complete) {
            for (const w of [-1, 1] as const) {
              c.save()
              c.translate(x + w * 22, y + 10)
              c.scale(w, 1)
              c.rotate(-0.12 - beat)
              c.drawImage(wing, 0, -92, 128, 128)
              c.restore()
            }
            c.save()
            c.translate(x, y)
            c.rotate(Math.sin(t * 0.9 + side) * 0.05)
            const s = 1 + mood.fury * 0.09
            c.scale(s, s)
            c.drawImage(head, -84, -88, 168, 168)
            c.restore()
          }
          if (dt > 0 && mood.fury > 0.3) mood.particles.fire(x + side * -34, y + 34, side < 0 ? 1 : -1)
        }
        if (dt > 0 && Math.random() < 0.35 * dt) mood.particles.ember(Math.random() * 1280, 800)
      }
    }
  },
  vars: {
    '--logo': 'linear-gradient(#ffffff, #ffd0d8 32%, #ff5a7a 54%, #ffe27a 60%, #ff9a3a)',
    '--logo-edge': '#2a0020',
    '--logo-glow': '#ff1a4a',
    '--logo-small': '36px',
    '--frame': 'linear-gradient(135deg, #e8dcff, #8478bc 16%, #2a1e58 32%, #c8bcf0 50%, #4a3e80 68%, #e8dcff 84%, #3a2e6e)',
    '--frame-glow': '#ff2a5aaa',
    '--reel-a': 'linear-gradient(#2a0a5a, #7a1a8a 48%, #d83a7a)',
    '--reel-b': 'linear-gradient(#3a0430, #a01048 48%, #ff6a4a)',
    '--orb-cell': '#24041e',
    '--orb-edge': '#ff8aa4',
    '--orb-glow': '#ff1a4a',
    '--mood': '#ff2a5a99',
    '--deck-edge': '#ffb0c0',
    '--deck-bg': 'linear-gradient(#5a1a6a, #2a0a40 55%, #10041c)',
    '--deck-glow': '#ff2a5a88',
    '--lcd-edge': '#ff8aa4',
    '--lcd-glow': '#ff2a5a77'
  }
}
