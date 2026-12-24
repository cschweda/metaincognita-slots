// app/composables/useTour.ts
// Lulu's tour of the floor: one machine, five spins, a look inside, and the ticket.
import { ref } from 'vue'
import { useSlotsStore } from '~/stores/slots'
import { useTrophyStore } from '~/stores/trophies'

export const TOUR_MACHINE = 'diamond-doubler'
export const TOUR_STEPS = ['intro', 'spin', 'more', 'xray', 'leave', 'ticket'] as const
export type TourStep = (typeof TOUR_STEPS)[number]
const KEY = 'slots-tour'

function seen(): boolean {
  try {
    return localStorage.getItem(KEY) !== null
  } catch {
    return false
  }
}

const step = ref<TourStep | null>(null)
const offered = ref(!seen())
/** The machine's X-ray overlay: shared so Lulu can open it, and see it close. */
const xrayOpen = ref(false)

export function useTour() {
  function dismiss(): void {
    offered.value = false
    try {
      localStorage.setItem(KEY, 'seen')
    } catch { /* storage unavailable: it will be offered again */ }
  }
  async function start(): Promise<void> {
    useSlotsStore().enterMachine(TOUR_MACHINE)
    step.value = 'intro'
    await navigateTo('/game')
  }
  function stop(): void {
    step.value = null
  }
  function finish(): void {
    stop()
    dismiss()
    useTrophyStore().earn('tour')
  }
  function skip(): void {
    stop()
    dismiss()
  }
  return { step, offered, xrayOpen, start, stop, skip, finish, dismiss }
}
