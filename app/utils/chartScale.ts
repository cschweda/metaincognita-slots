// app/utils/chartScale.ts
// Shared geometry and scales for the Sim Lab graphs, and the shapes ChartFrame reads.

/** The plot area inside every graph's viewBox. */
export const PLOT = { W: 320, H: 180, X0: 44, X1: 308, Y0: 18, Y1: 138 } as const

/** at: position in viewBox units */
export interface ChartTick { at: number, label: string }
/** low: leave a line for the starting-money label above the axis name */
export interface ChartAxis { name: string, ticks: ChartTick[], low?: boolean }
export interface ChartKey { label: string, color: string, kind: 'line' | 'dash' | 'box', value?: string }

/** One place on a graph that can be pointed at. */
export interface ChartPoint {
  x: number
  heading: string
  rows: { value: string, label: string, color?: string, dash?: boolean }[]
  /** where the lines are at this x */
  dots?: { y: number, color: string }[]
  /** the bar this point is about */
  band?: { x: number, w: number }
}
export interface ChartNumbers { head: string[], rows: string[][] }

/** The next round step at or above `raw`: 1, 2, 5, 10, 20, 25, 50, 100... */
export function niceStep(raw: number): number {
  if (!(raw > 0)) return 1
  const unit = 10 ** Math.floor(Math.log10(raw) + 1e-9)
  const steps = unit >= 10 ? [1, 2, 2.5, 5, 10] : [1, 2, 5, 10]
  return unit * steps.find(s => s * unit >= raw * (1 - 1e-9))!
}

const clean = (n: number): number => Number(n.toFixed(6))

/** Round values from 0 up to `max`, in at most `parts` steps. */
export function ticksUpTo(max: number, parts = 4): number[] {
  const step = niceStep(max / parts)
  return Array.from({ length: Math.floor(max / step + 1e-9) + 1 }, (_, i) => clean(i * step))
}

/** The same, going on to the first round value that covers `max`: for a scale with headroom. */
export function ticksOver(max: number, parts = 4): number[] {
  const step = niceStep(max / parts)
  return Array.from({ length: Math.max(1, Math.ceil(max / step - 1e-9)) + 1 }, (_, i) => clean(i * step))
}

export const plotX = (share: number): number => PLOT.X0 + Math.min(1, Math.max(0, share)) * (PLOT.X1 - PLOT.X0)
export const plotY = (share: number): number => PLOT.Y1 - Math.min(1, Math.max(0, share)) * (PLOT.Y1 - PLOT.Y0)

export const whole = (n: number): string => Math.round(n).toLocaleString('en-US')

/** Money short enough for an axis: "$250", "$12.5k", "$1M". */
export function tickMoney(cents: number): string {
  const dollars = cents / 100
  if (dollars >= 1_000_000) return `$${clean(dollars / 1_000_000)}M`
  if (dollars >= 10_000) return `$${clean(dollars / 1000)}k`
  return `$${Number.isInteger(dollars) ? dollars.toLocaleString('en-US') : dollars.toFixed(2)}`
}

export function spinAxis(cap: number): ChartAxis {
  return { name: 'Spins played', ticks: ticksUpTo(cap, 5).map(v => ({ at: plotX(v / cap), label: whole(v) })) }
}

export const PLAYING_AXIS: ChartAxis = {
  name: 'Players still playing',
  ticks: [0, 25, 50, 75, 100].map(v => ({ at: plotY(v / 100), label: `${v}%` }))
}
