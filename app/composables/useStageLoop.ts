// app/composables/useStageLoop.ts
// One animation loop for a cabinet's canvases. It runs only while the canvas is
// on screen and the tab is visible; with reduced motion it draws a single still.
import { onBeforeUnmount, onMounted, watch, type Ref } from 'vue'
import { useReducedMotion } from '~/composables/useReducedMotion'

/** `dt` is in 60ths of a second, clamped so a stall never launches particles. */
export function useStageLoop(anchor: Ref<HTMLElement | null>, draw: (seconds: number, dt: number) => void) {
  const reduced = useReducedMotion()
  let raf = 0
  let last = 0
  let onScreen = true
  let mounted = false
  let io: IntersectionObserver | null = null

  function frame(ms: number): void {
    const dt = last === 0 ? 1 : Math.min(3, (ms - last) / (1000 / 60))
    last = ms
    draw(ms / 1000, dt)
    raf = requestAnimationFrame(frame)
  }
  function sync(): void {
    cancelAnimationFrame(raf)
    raf = 0
    last = 0
    if (!mounted) return
    if (reduced.value) draw(0, 0)
    else if (onScreen && !document.hidden) raf = requestAnimationFrame(frame)
  }

  onMounted(() => {
    mounted = true
    if (typeof IntersectionObserver !== 'undefined' && anchor.value !== null) {
      io = new IntersectionObserver((entries) => {
        onScreen = entries[entries.length - 1]?.isIntersecting ?? true
        sync()
      })
      io.observe(anchor.value)
    }
    document.addEventListener('visibilitychange', sync)
    sync()
  })
  watch(reduced, sync)
  onBeforeUnmount(() => {
    mounted = false
    cancelAnimationFrame(raf)
    io?.disconnect()
    document.removeEventListener('visibilitychange', sync)
  })
  return { reduced, redraw: sync }
}
