// app/composables/useOrbBoard.ts
// What the lock board may show right now. The engine locks new orbs the moment
// Spin is pressed; the board keeps the previous picture until the reels stop,
// and keeps the final one after the bonus ends, until the next paid spin.
import { ref, shallowRef, watch } from 'vue'
import type { VideoMachineDef } from '~/engine'
import { useSlotsStore } from '~/stores/slots'
import { withNewOrbs, type Board } from '~/utils/orbBoard'

export function useOrbBoard() {
  const store = useSlotsStore()
  const board = shallowRef<Board | null>(null)
  /** null once the bonus is over */
  const tries = ref<number | null>(null)
  /** the Grand meter, also held until the reels stop */
  const grand = ref(0)

  function sync(): void {
    const out = store.lastOutcome
    if (store.spinning) {
      if (out?.gameKind !== 'respin') board.value = tries.value = null
      return
    }
    const progressive = store.currentState?.progressive
    grand.value = progressive?.kind === 'percent' ? Math.floor(progressive.value) : 0
    const feature = store.currentState?.videoFeature
    if (feature?.kind === 'holdAndSpin') {
      board.value = [...feature.locked]
      tries.value = feature.respins
    } else if (board.value !== null && out?.gameKind === 'respin') {
      board.value = withNewOrbs(board.value, out, store.currentDef as VideoMachineDef)
      tries.value = null
    }
  }
  watch([() => store.spinning, () => store.lastOutcome, () => store.currentState?.videoFeature], sync, { immediate: true })
  return { board, tries, grand }
}
