// app/composables/useSpinControls.ts
// Whether the next spin is allowed, what it costs, and the one way to start it.
// Shared by the standard bet bar and every full cabinet.
import { computed } from 'vue'
import { nextSpinCost } from '~/engine'
import { canStopReels, stopReels } from '~/composables/useReelSpin'
import { useSlotsStore } from '~/stores/slots'
import { unlockAudio } from '~/utils/audio'

export function useSpinControls() {
  const store = useSlotsStore()
  const costCredits = computed(() => {
    const d = store.currentDef
    const s = store.currentState
    return d === null || s === null ? 0 : nextSpinCost(d, s, store.currentBet)
  })
  const canSpin = computed(() => {
    const d = store.currentDef
    if (store.demo !== null) return !store.spinning && !store.demo.done
    return d !== null && !store.spinning && !store.nightClosed && costCredits.value * d.denominationCents <= store.bankrollCents
  })
  const inFeature = computed(() => {
    const s = store.currentState
    return s !== null && (s.videoFeature !== null || (s.pachislo !== null && s.pachislo.bonus !== null))
  })
  /** why Spin is off, in words */
  const stuck = computed(() => store.nightClosed ? 'The night is over.' : 'Out of credits at this bet.')
  function spin(): void {
    unlockAudio() // the click is the gesture that wakes the AudioContext
    store.spinOnce()
  }
  /** What the Spin button and the space bar do: start the reels, or stop them early. */
  function press(): void {
    if (canStopReels.value) stopReels()
    else spin()
  }
  return { costCredits, canSpin, inFeature, stuck, spin, press, canStop: canStopReels }
}
