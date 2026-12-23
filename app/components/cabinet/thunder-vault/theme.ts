// app/components/cabinet/thunder-vault/theme.ts
import { artImage } from '~/components/cabinet/svg'
import type { VideoTheme } from '~/components/cabinet/videoTheme'
import type { VideoMachineDef } from '~/engine'
import { formatCredits } from '~/utils/format'
import { ORB_LOCKED, STORM_KING, VAULT_DEFS, VAULT_DOOR, VAULT_SYMBOLS, VAULT_WHEEL } from './art'
import { BANK, drawBolt, drawStorm, paintBank } from './scene'

const orbPrize = (def: VideoMachineDef, label: string): string => {
  const value = def.holdAndSpin?.orbValues.find(v => 'label' in v && v.label === label)
  return formatCredits(value !== undefined && 'credits' in value ? value.credits : 0)
}

export const THUNDER_VAULT_THEME: VideoTheme = {
  name: 'Thunder Vault',
  defs: VAULT_DEFS,
  symbols: VAULT_SYMBOLS,
  orb: ORB_LOCKED,
  demo: { star: 'VA', plain: 'JJ', clear: [] },
  signs: (def, _bet, grand) => [
    { tone: 'red', label: 'Grand', value: formatCredits(grand) },
    { tone: 'orange', label: 'Major', value: orbPrize(def, 'major') },
    { tone: 'violet', label: 'Minor', value: orbPrize(def, 'minor') },
    { tone: 'blue', label: 'Mini', value: orbPrize(def, 'mini') }
  ],
  scene: { ...BANK, paint: paintBank },
  actors: (redraw) => {
    const king = artImage(VAULT_DEFS, STORM_KING, '-8 -8 116 116', 420, redraw)
    const door = artImage(VAULT_DEFS, VAULT_DOOR, '-2 -2 104 104', 420, redraw)
    const wheel = artImage(VAULT_DEFS, VAULT_WHEEL, '-2 -2 104 104', 420, redraw)
    let turn = 0
    return {
      back: drawStorm,
      front: (c, t, dt, mood) => {
        // the storm king watches from the left; the vault wheel turns on the right
        const ky = 440 + Math.sin(t * 1.1) * 12
        if (king.complete) {
          const s = 1 + mood.fury * 0.1
          c.save()
          c.translate(80, ky)
          c.rotate(Math.sin(t * 0.9) * 0.05)
          c.scale(s, s)
          c.drawImage(king, -122, -122, 244, 244)
          c.restore()
        }
        turn += (0.004 + mood.fury * 0.07) * dt
        if (door.complete && wheel.complete) {
          c.save()
          c.translate(1200, 450)
          c.drawImage(door, -112, -112, 224, 224)
          c.rotate(turn)
          c.drawImage(wheel, -112, -112, 224, 224)
          c.restore()
        }
        // on a win, thin arcs crackle from the king along the frame
        if (dt > 0 && mood.fury > 0.15) {
          const seed = Math.floor(t * 9)
          const a = Math.min(1, mood.fury)
          drawBolt(c, [150, ky], [400, 164], seed, a, 1.1)
          drawBolt(c, [150, ky + 40], [420, 662], seed + 50, a, 1.1)
          drawBolt(c, [1130, 450], [880, 164], seed + 99, a, 1.1)
          if (Math.random() < 0.07 * dt) mood.particles.firework(1200, 450, '#9ae8ff', 18)
        }
      }
    }
  },
  vars: {
    '--logo': 'linear-gradient(#ffffff, #c8f2ff 34%, #4ab4ff 54%, #fff27a 58%, #ffb01a)',
    '--logo-edge': '#12084a',
    '--logo-glow': '#3a7dff',
    '--frame': 'linear-gradient(135deg, #f4faff, #8fa4c8 16%, #3a4870 32%, #dce8fa 50%, #5c6f96 68%, #f4faff 84%, #46557f)',
    '--frame-glow': '#4aa8ffaa',
    '--reel-a': 'linear-gradient(#1a1468, #4a2ab8 48%, #a84ad8)',
    '--reel-b': 'linear-gradient(#0a2460, #1a5ac0 48%, #3ab8e0)',
    '--mood': '#4aa8ff99',
    '--deck-edge': '#9fd8ff',
    '--deck-bg': 'linear-gradient(#3a4a8a, #1a2058 55%, #080a24)',
    '--deck-glow': '#4aa8ff88',
    '--lcd-edge': '#7fc8ff',
    '--lcd-glow': '#4aa8ff77'
  }
}
