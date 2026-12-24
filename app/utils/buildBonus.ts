// app/utils/buildBonus.ts
// Words for the building bonus and for giant symbols.
import type { BuildLevel, SpinOutcome, VideoMachineDef } from '~/engine'
import { cabinetMessage } from '~/utils/cabinetMessage'
import { formatCredits } from '~/utils/format'
import { pluralize } from '~/utils/winLines'

export const startsBuilding = (out: Pick<SpinOutcome, 'featureEvents'>): boolean =>
  out.featureEvents.some(e => e.type === 'build-started')

const count = (n: number, name: string): string => `${n} ${n === 1 ? name : pluralize(name)}`

/** "4 huts, 2 houses and 1 castle" */
export function streetText(levels: readonly BuildLevel[], def: VideoMachineDef): string {
  const parts = (def.buildBonus?.buildings ?? []).flatMap((b, i) => {
    const n = levels.filter(l => l === i + 1).length
    return n === 0 ? [] : [count(n, def.symbols[b.symbol]!.label.toLowerCase())]
  })
  return parts.length < 2 ? parts.join('') : `${parts.slice(0, -1).join(', ')} and ${parts[parts.length - 1]}`
}

/** One plain sentence about a bonus spin; null when the spin wasn't one. */
export function buildMessage(out: SpinOutcome, def: VideoMachineDef): string | null {
  if (def.buildBonus === undefined) return null
  const opened = out.featureEvents.find(e => e.type === 'build-opened')
  if (opened?.type === 'build-opened') {
    return `${opened.levels.every(l => l === 3) ? 'All castles!' : 'No tries left.'} Every building opens: ${formatCredits(opened.totalCredits)}.`
  }
  for (const e of out.featureEvents) {
    if (e.type === 'build-started') return `${e.cells.length} hammers put up ${e.cells.length} huts! You get ${e.tries} free tries to build higher.`
    if (e.type === 'hammers-landed') return `${count(e.cells.length, 'hammer')} landed. Back to ${e.tries} tries.`
    if (e.type === 'build-missed') return `No hammers. ${count(e.remaining, 'try')} left.`
  }
  return null
}

/** How to reach a bonus that nothing else on the machine explains. */
export function bonusHint(def: VideoMachineDef): string | null {
  if (def.buildBonus) return `${def.buildBonus.triggerCount} hammers in one spin start the building`
  if (def.boardBonus) return `${Math.min(...Object.keys(def.boardBonus.rolls).map(Number))} dice in one spin start the board`
  return null
}

export function giantOf(out: Pick<SpinOutcome, 'featureEvents'> | null): string | null {
  const e = out?.featureEvents.find(x => x.type === 'giant-landed')
  return e?.type === 'giant-landed' ? e.symbol : null
}

/** Names the giant, and says why when it paid nothing. */
export function giantMessage(out: SpinOutcome, def: VideoMachineDef): string | null {
  const giant = giantOf(out)
  if (giant === null) return null
  const name = def.symbols[giant]!.label
  const why = out.totalPayout > 0 ? `Giant ${name}!` : `Giant ${name}, but reel 1 has no match for it.`
  return `${why} ${cabinetMessage(out)}`
}
