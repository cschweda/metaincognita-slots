// app/components/cabinet/paint.ts
// Small helpers for painting a scene on a canvas.
export type Ctx = CanvasRenderingContext2D
export const TAU = Math.PI * 2

/** Top to bottom, evenly spaced colors. */
export function fade(c: Ctx, y0: number, y1: number, colors: readonly string[]): CanvasGradient {
  const g = c.createLinearGradient(0, y0, 0, y1)
  colors.forEach((color, i) => g.addColorStop(i / (colors.length - 1), color))
  return g
}
export function disc(c: Ctx, x: number, y: number, r: number, fill: string | CanvasGradient): void {
  c.fillStyle = fill
  c.beginPath()
  c.arc(x, y, r, 0, TAU)
  c.fill()
}
/** `color` is #rrggbb with an optional alpha pair. */
export function glow(c: Ctx, x: number, y: number, r: number, color: string): void {
  const g = c.createRadialGradient(x, y, 0, x, y, r)
  g.addColorStop(0, color)
  g.addColorStop(1, `${color.slice(0, 7)}00`)
  c.fillStyle = g
  c.fillRect(x - r, y - r, r * 2, r * 2)
}
/** Rolling ground: a smooth line through the points, filled down to `bottom`. */
export function ground(c: Ctx, points: readonly (readonly [number, number])[], bottom: number, fill: string | CanvasGradient): void {
  const last = points[points.length - 1]!
  c.fillStyle = fill
  c.beginPath()
  c.moveTo(points[0]![0], bottom)
  c.lineTo(...points[0]!)
  for (let i = 1; i < points.length - 1; i++) {
    const [x, y] = points[i]!
    const [nx, ny] = points[i + 1]!
    c.quadraticCurveTo(x, y, (x + nx) / 2, (y + ny) / 2)
  }
  c.lineTo(...last)
  c.lineTo(last[0], bottom)
  c.fill()
}
