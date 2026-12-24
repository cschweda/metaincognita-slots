// app/utils/histogramView.ts
// What both Sim Lab bar graphs share: how many players finished in each band of money.
import type { Histogram, SimLabResult } from '~/engine/sessions'
import { FLOOR } from '~/machines'
import { formatPercent } from '~/utils/format'
import { runMoney } from '~/utils/chartHelp'
import { PLOT, plotX, plotY, tickMoney, ticksOver, ticksUpTo, whole } from '~/utils/chartScale'
import type { ChartAxis } from '~/utils/chartScale'

export interface HistogramBar {
  x: number
  y: number
  w: number
  h: number
  count: number
  /** "$200 to $390", "$7,200 or more" */
  range: string
  share: string
}

export function histogramView(r: SimLabResult, h: Histogram) {
  const denom = FLOOR.find(m => m.id === r.machineId)?.denominationCents ?? 1
  const money = runMoney(r)
  const max = Math.max(1, h.binEdges.at(-1) ?? 1)
  const players = Math.max(1, r.sessions)
  const shares = ticksOver(Math.max(...h.counts, 0) / players * 100 || 1)
  const top = shares.at(-1)!
  const width = (PLOT.X1 - PLOT.X0) / h.counts.length
  // a bar with anyone in it is always tall enough to see
  const height = (n: number): number => n === 0 ? 0 : Math.max(1, plotY(0) - plotY(n / players * 100 / top))

  const bars: HistogramBar[] = h.counts.map((count, i) => {
    const lo = Math.ceil(h.binEdges[i]!)
    const hi = Math.max(lo, Math.ceil(h.binEdges[i + 1]!) - 1) // whole coins: up to one short of the next bar
    const open = h.beyond !== undefined && i === h.counts.length - 1
    return {
      x: PLOT.X0 + i * width + 0.5,
      y: PLOT.Y1 - height(count),
      w: Math.max(1, width - 1),
      h: height(count),
      count,
      range: open ? `${money(lo)} or more` : lo === hi ? money(lo) : `${money(lo)} to ${money(hi)}`,
      share: count > 0 && count / players < 0.0005 ? 'under 0.1%' : formatPercent(count / players, 1)
    }
  })
  const x = (name: string): ChartAxis => ({
    name, low: true, ticks: ticksUpTo(max * denom).map(c => ({ at: plotX(c / denom / max), label: tickMoney(c) }))
  })
  const y: ChartAxis = { name: 'Share of players', ticks: shares.map(v => ({ at: plotY(v / top), label: `${v}%` })) }
  const players_ = (n: number): string => `${whole(n)} ${n === 1 ? 'player' : 'players'}`
  return { bars, max, height, money, x, y, players: players_, xFor: (credits: number): number => plotX(credits / max) }
}
