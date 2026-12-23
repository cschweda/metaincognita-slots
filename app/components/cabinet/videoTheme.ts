// app/components/cabinet/videoTheme.ts
// What a 5-reel video machine brings to the shared VideoCabinet: its world.
import type { PotEffect, VideoMachineDef } from '~/engine'
import { formatCredits } from '~/utils/format'
import type { Particles } from '~/utils/particles'

export interface Sign {
  tone: 'red' | 'orange' | 'green' | 'blue' | 'violet'
  label: string
  value: string
  /** counts the free games down while they last */
  free?: boolean
}
/** What the moving parts may react to. */
export interface Mood {
  /** 0 calm to about 2 wild, fading after a win */
  fury: number
  /** stage px in view beyond each side of the cabinet, 0 to 240 */
  room: number
  particles: Particles
}
export interface Actors {
  back: (c: CanvasRenderingContext2D, t: number, dt: number) => void
  /** dt 0 = draw a still picture, add no particles */
  front: (c: CanvasRenderingContext2D, t: number, dt: number, mood: Mood) => void
}
export interface VideoTheme {
  name: string
  defs: string
  symbols: Record<string, string>
  /** the symbol How this pays stands on its path, and what replaces strays */
  demo: { star: string, plain: string, clear: string[] }
  signs: (def: VideoMachineDef, bet: number, grand: number) => Sign[]
  /** hold & spin machines: what a locked orb looks like behind its value */
  orb?: { credit: string, mult: string }
  /** collection pots, drawn over the reels in place of signs */
  pot?: (effect: PotEffect, level: number) => string
  /** how far the cabinet may grow on a big screen (1 = never past its natural size) */
  maxScale?: number
  scene: { x: number, y: number, w: number, h: number, paint: (c: CanvasRenderingContext2D) => void }
  /** called once per visit; `redraw` refreshes a still picture when art loads */
  actors: (redraw: () => void) => Actors
  /** CSS variables: colors, frame, reels, logo */
  vars: Record<string, string>
}

export const payOf = (def: VideoMachineDef, symbol: string, length = 5): string =>
  formatCredits(def.paytable.find(e => e.symbol === symbol && e.length === length)?.pay ?? 0)

/** The four jackpots of a hold & spin machine; the Grand is its live meter. */
export function jackpotSigns(def: VideoMachineDef, grand: number): Sign[] {
  const prize = (label: string): string => {
    const value = def.holdAndSpin?.orbValues.find(v => 'label' in v && v.label === label)
    return formatCredits(value !== undefined && 'credits' in value ? value.credits : 0)
  }
  return [
    { tone: 'red', label: 'Grand', value: formatCredits(grand) },
    { tone: 'orange', label: 'Major', value: prize('major') },
    { tone: 'violet', label: 'Minor', value: prize('minor') },
    { tone: 'blue', label: 'Mini', value: prize('mini') }
  ]
}
