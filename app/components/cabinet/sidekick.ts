// app/components/cabinet/sidekick.ts
// A character standing beside the reels: it breathes, hops on a win, and grows
// into whatever room the screen leaves next to the cabinet.
import type { Mood } from './videoTheme'

export function drawSidekick(
  c: CanvasRenderingContext2D, img: HTMLImageElement, side: -1 | 1, t: number, mood: Mood,
  size: { small: number, big: number, ratio: number }
): void {
  if (!img.complete) return
  const h = Math.min(size.big, size.small + mood.room * 1.3)
  const w = h * size.ratio
  const left = Math.min(188 - w / 2, 95 - mood.room / 2)
  c.save()
  c.translate(side < 0 ? left : 1280 - left, 716 - Math.abs(Math.sin(t * 5 + side)) * mood.fury * 16)
  c.rotate(Math.sin(t * 1.3 + side) * 0.02)
  c.scale(-side, 1 + Math.sin(t * 1.8 + side) * 0.008)
  c.drawImage(img, -w / 2, -h, w, h)
  c.restore()
}
