// app/composables/useVisit.ts
// One visit to one machine, from sitting down to walking away, and the ticket it prints.
import { shallowRef } from 'vue'
import { freeSpinLog } from '~/composables/useCascade'
import { HISTORY_LIMIT, useSlotsStore } from '~/stores/slots'
import { FLOOR } from '~/machines'
import { averageKeep, ticketFrom } from '~/utils/visitTicket'
import type { VisitTicket } from '~/utils/visitTicket'

/** Fewer spins than this say nothing, so no ticket prints. */
export const TICKET_SPINS = 10

/** The last ticket printed. It waits for you on the floor. */
export const ticket = shallowRef<VisitTicket | null>(null)
let visit: { machineId: string, from: number } | null = null

export function clearTicket(): void {
  ticket.value = null
}

export function beginVisit(): void {
  const store = useSlotsStore()
  clearTicket()
  visit = store.currentMachineId === null ? null : { machineId: store.currentMachineId, from: store.nextRecordId }
}

export async function endVisit(atLeast = TICKET_SPINS): Promise<void> {
  const store = useSlotsStore()
  const v = visit
  visit = null
  const def = FLOOR.find(d => d.id === v?.machineId)
  if (v === null || def === undefined) return
  const rows = def.family === 'cascade'
    ? freeSpinLog.value
    : store.history.filter(r => r.id >= v.from && r.machineId === v.machineId)
  const trimmed = rows.length >= HISTORY_LIMIT
  const printed = ticketFrom(def, rows, trimmed)
  if (printed.spins < atLeast) return
  ticket.value = printed
  const odds = store.machineStates[def.id]?.pachislo?.oddsLevel
  try {
    const keepCents = await averageKeep(def, rows, odds)
    // a newer ticket, or a torn-up one, must not be overwritten
    if (ticket.value === printed) ticket.value = { ...printed, keepCents }
  } catch { /* the ticket reads fine without the average */ }
}
