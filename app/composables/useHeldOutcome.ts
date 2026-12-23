// app/composables/useHeldOutcome.ts
// The last LANDED result on this machine. The store books an outcome the moment
// Spin is pressed; showing it before the reels stop would spoil the spin, so the
// previous result is held until then. `onLand` fires once per landed spin, never
// for the result a restored session arrives with.
import { shallowRef, watch } from 'vue'
import type { SpinOutcome } from '~/engine'
import { useSlotsStore } from '~/stores/slots'

export function useHeldOutcome(onLand?: (out: SpinOutcome) => void) {
  const store = useSlotsStore()
  const own = (): SpinOutcome | null =>
    store.lastOutcome !== null && store.lastOutcome.machineId === store.currentMachineId ? store.lastOutcome : null
  const held = shallowRef<SpinOutcome | null>(store.spinning ? null : own())
  watch([() => store.spinning, () => store.lastOutcome], () => {
    if (store.spinning) return
    const next = own()
    if (next === held.value) return
    held.value = next
    if (next !== null) onLand?.(next)
  })
  return held
}
