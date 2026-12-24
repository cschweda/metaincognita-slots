// app/composables/useMachineCall.ts
// A modern machine nobody is playing calls out now and then, as they do on a
// real floor. Any spin, key or click puts it off.
import { onBeforeUnmount, onMounted } from 'vue'
import { autoRunning } from '~/composables/useAutoSpin'
import { useSlotsStore } from '~/stores/slots'
import { callOut, stopTune } from '~/utils/machineMusic'

const FIRST_MS = 15_000
const AGAIN_MS = 35_000

export function useMachineCall(): void {
  const store = useSlotsStore()
  let timer: ReturnType<typeof setTimeout> | undefined
  function wait(ms: number): void {
    clearTimeout(timer)
    timer = setTimeout(() => {
      if (!document.hidden && !store.spinning && !autoRunning.value) callOut(store.currentMachineId ?? undefined)
      wait(AGAIN_MS)
    }, ms)
  }
  const postpone = (): void => wait(FIRST_MS)
  onMounted(() => {
    window.addEventListener('pointerdown', postpone)
    window.addEventListener('keydown', postpone)
    postpone()
  })
  onBeforeUnmount(() => {
    clearTimeout(timer)
    window.removeEventListener('pointerdown', postpone)
    window.removeEventListener('keydown', postpone)
    stopTune() // walking away leaves the machine behind
  })
}
