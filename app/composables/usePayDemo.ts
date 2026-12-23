// app/composables/usePayDemo.ts
// Steps through a cabinet's "How this pays" examples. Display only: it can't
// spin or bet, it won't open while the reels turn, and any spin closes it.
import { onBeforeUnmount, ref, watch } from 'vue'
import { useReducedMotion } from '~/composables/useReducedMotion'
import { useSlotsStore } from '~/stores/slots'

export function usePayDemo(count: () => number) {
  const store = useSlotsStore()
  const reduced = useReducedMotion()
  const step = ref<number | null>(null)
  let timer: ReturnType<typeof setInterval> | undefined
  let shown = 0

  function stop(): void {
    clearInterval(timer)
    step.value = null
  }
  function toggle(): void {
    if (step.value !== null) return stop()
    if (store.spinning || count() === 0) return
    step.value = 0
    shown = 1
    if (reduced.value) return // a still picture until it is closed
    timer = setInterval(() => {
      if (++shown > count() * 2) stop()
      else step.value = (shown - 1) % count()
    }, 1500)
  }
  watch(() => store.spinning, (s) => {
    if (s) stop()
  })
  onBeforeUnmount(stop)
  return { step, toggle }
}
