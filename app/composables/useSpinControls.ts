// app/composables/useSpinControls.ts
// Whether the next spin is allowed, what it costs, and the one way to start it.
// Shared by the standard bet bar and every full cabinet.
import { computed } from 'vue'
import { nextSpinCost } from '~/engine'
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
    return d !== null && !store.spinning && costCredits.value * d.denominationCents <= store.bankrollCents
  })
  const inFeature = computed(() => {
    const s = store.currentState
    return s !== null && (s.videoFeature !== null || (s.pachislo !== null && s.pachislo.bonus !== null))
  })
  function spin(): void {
    unlockAudio() // the click is the gesture that wakes the AudioContext
    store.spinOnce()
  }
  return { costCredits, canSpin, inFeature, spin }
}
