// app/utils/sessionFile.ts
// The session as a spreadsheet file: totals first, then each machine, then every
// spin still on record. CSV, so Excel, Numbers and Google Sheets all open it.
import { ALL_MACHINES } from '~/machines'
import type { SpinRecord } from '~/stores/slots'
import { entryLabel, gameKindLabel, machineName } from '~/utils/entryLabel'
import { joinLabels, netOf } from '~/utils/spinStats'

export interface SessionData {
  bankrollCents: number
  stats: { spins: number, totalInCents: number, totalOutCents: number, netPeakCents: number, maxDrawdownCents: number }
  perMachine: Record<string, { inCents: number, outCents: number, cycles: number }>
  history: readonly SpinRecord[]
}

const money = (cents: number): string => (cents / 100).toFixed(2)
const cell = (v: string | number): string => {
  const s = String(v)
  return /[",\r\n]/.test(s) ? `"${s.replaceAll('"', '""')}"` : s
}
const pad = (n: number): string => String(n).padStart(2, '0')
const day = (d: Date): string => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
const stamp = (t: number): string => {
  const d = new Date(t)
  return `${day(d)} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`
}

export function sessionFileName(now = new Date()): string {
  return `slots-session-${day(now)}-${pad(now.getHours())}${pad(now.getMinutes())}${pad(now.getSeconds())}.csv`
}

export function sessionCsv(s: SessionData, now = new Date()): string {
  const net = s.stats.totalOutCents - s.stats.totalInCents
  const rows: (string | number)[][] = [
    ['Slots Simulator session (play money, dollars)'],
    ['Saved', stamp(now.getTime())],
    ['Started with', money(s.bankrollCents - net)],
    ['Bankroll now', money(s.bankrollCents)],
    ['Games played', s.stats.spins],
    ['Total bet', money(s.stats.totalInCents)],
    ['Total paid back', money(s.stats.totalOutCents)],
    ['Won or lost', money(net)],
    ['Furthest ahead', money(s.stats.netPeakCents)],
    ['Biggest slide from a high point', money(s.stats.maxDrawdownCents)],
    [],
    ['Machine', 'Games', 'Bet', 'Paid back', 'Won or lost'],
    ...Object.entries(s.perMachine).map(([id, m]) =>
      [machineName(id), m.cycles, money(m.inCents), money(m.outCents), money(m.outCents - m.inCents)]),
    []
  ]
  const first = s.history[0]
  if (first !== undefined && first.id > 1) {
    rows.push([`Only the latest ${s.history.length} spins are listed. The totals above cover all of them.`])
  }
  rows.push(['Spin', 'Time', 'Machine', 'Kind', 'Bet', 'Paid back', 'Won or lost', 'What hit'])
  for (const r of s.history) {
    const def = ALL_MACHINES.find(m => m.id === r.machineId) ?? null
    rows.push([r.id, stamp(r.t), machineName(r.machineId), gameKindLabel(r.gameKind), money(r.coinsInCents), money(r.payoutCents), money(netOf(r)), r.entryIds.length === 0 ? 'Nothing' : joinLabels(r.entryIds.map(id => entryLabel(def, id)))])
  }
  return rows.map(r => r.map(cell).join(',')).join('\r\n') + '\r\n'
}

/** Hand the file to the browser; returns its name. The mark in front makes Excel read × correctly. */
export function saveSessionFile(s: SessionData): string {
  const name = sessionFileName()
  const url = URL.createObjectURL(new Blob(['\uFEFF', sessionCsv(s)], { type: 'text/csv;charset=utf-8' }))
  const a = document.createElement('a')
  a.href = url
  a.download = name
  a.click()
  URL.revokeObjectURL(url)
  return name
}
