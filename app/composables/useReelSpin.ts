// app/composables/useReelSpin.ts
import { computed, onUnmounted, ref, watch } from 'vue'
import { useSlotsStore } from '~/stores/slots'
import { useReducedMotion } from '~/composables/useReducedMotion'
import { stopTune } from '~/utils/machineMusic'
import { voiceFor } from '~/utils/soundBank'

export const REEL_CELL_PX = 96
export const REEL_GAP_PX = 8
const STRIDE = REEL_CELL_PX + REEL_GAP_PX
const BUFFER = 16 // filler cells above the landing window
/** A press this soon after the first is a double click, not a wish to stop. */
const STOP_AFTER_MS = 250

/** Reels are turning, and a press of Spin may stop them. One machine is on screen at a time. */
export const canStopReels = ref(false)
const stopAsked = ref(0)
/** Quick stop: skips the show. The result was booked when Spin was pressed. */
export function stopReels(): void {
  if (canStopReels.value) stopAsked.value++
}

export interface ReelSpinOptions {
  reelCount: () => number // getter so a late/changed def is tracked reactively
  visibleRows: number
  grid: () => string[][] // resolved visible grid [reel][row]
  filler: () => string[] // candidate ids shown while spinning
  /**
   * True when the spin that just started is NOT a reel spin and another
   * surface owns its reveal (Wonder Wheel's topper). Read after the outcome is
   * booked; when true this composable stays settled and never calls revealDone.
   */
  skip?: () => boolean
  /** px between cell tops; defaults to the standard 96px cell + gap */
  stride?: number
  /** 'up' (default) lands from below; 'down' falls from above like a video slot */
  direction?: 'up' | 'down'
}

export function useReelSpin(opts: ReelSpinOptions) {
  const store = useSlotsStore()
  const stride = opts.stride ?? STRIDE
  const down = opts.direction === 'down'
  const reduced = useReducedMotion()

  // The cabinet's period voice (silent for cascade/parked): reel thunks and
  // the payout-scaled reveal ride the SAME timers as the visuals.
  const voice = computed(() => voiceFor(store.currentDef?.family ?? 'cascade', store.currentMachineId))
  function revealSound() {
    const def = store.currentDef
    if (def !== null && store.lastOutcome !== null) voice.value.reveal(def, store.lastOutcome)
  }

  // Filler shown above the landing window; empty when settled (strips === grid).
  const buffer = ref<string[][]>([])
  const offsetY = ref<number[]>(Array(opts.reelCount()).fill(0))
  const blur = ref<number[]>(Array(opts.reelCount()).fill(0))
  const durationMs = ref<number[]>(Array(opts.reelCount()).fill(0))
  const revealed = ref(opts.reelCount())
  let timers: ReturnType<typeof setTimeout>[] = []
  // What the glass shows at rest, so a 'down' spin starts from it.
  let shown = opts.grid().map(col => [...col])

  // Strips are REACTIVE to grid(): the landing cells always reflect the live
  // resolved outcome, so the board can never display a stale grid relative to
  // the scored win (the snapshot version could capture the previous outcome
  // because spinOnce sets `spinning` before `lastOutcome`).
  const strips = computed<string[][]>(() => {
    const g = opts.grid()
    const b = buffer.value
    return Array.from({ length: opts.reelCount() }, (_, r) =>
      b.length === 0
        ? (g[r] ?? [])
        : down ? [...(g[r] ?? []), ...(b[r] ?? [])] : [...(b[r] ?? []), ...(g[r] ?? [])])
  })

  function pick(): string {
    const f = opts.filler()
    return f.length ? f[Math.floor(Math.random() * f.length)]! : ''
  }
  function clearTimers() {
    timers.forEach(clearTimeout)
    timers = []
  }
  let started = 0
  function settle() {
    canStopReels.value = false
    buffer.value = []
    offsetY.value = Array(opts.reelCount()).fill(0)
    blur.value = Array(opts.reelCount()).fill(0)
    durationMs.value = Array(opts.reelCount()).fill(0)
    revealed.value = opts.reelCount()
    shown = opts.grid().map(col => [...col])
  }

  watch(() => store.spinning, (spinning) => {
    clearTimers()
    if (!spinning) return
    if (opts.skip?.() === true) return
    if (reduced.value) {
      settle()
      // a moment later, not here: others watch `spinning` too, and must see it go on and off
      timers.push(setTimeout(() => {
        store.revealDone()
        voice.value.reelStop(opts.reelCount() - 1, opts.reelCount()) // one settle click
        revealSound()
      }, 0))
      return
    }

    revealed.value = 0
    canStopReels.value = true
    started = performance.now()
    const durations = Array.from({ length: opts.reelCount() }, (_, r) => 1100 + r * 220)
    const landing = BUFFER * stride
    // 'down' first jumps (no transition) to the old symbols at the strip's far end
    durationMs.value = down ? durations.map(() => 0) : durations
    buffer.value = Array.from({ length: opts.reelCount() }, (_, r) => {
      const b = Array.from({ length: BUFFER }, pick)
      return down ? [...b.slice(opts.visibleRows), ...(shown[r] ?? [])] : b
    })
    offsetY.value = Array(opts.reelCount()).fill(down ? -(BUFFER - opts.visibleRows + (opts.grid()[0]?.length ?? 0)) * stride : 0)
    blur.value = Array(opts.reelCount()).fill(0)
    voice.value.spinStart(store.currentMachineId ?? undefined, opts.reelCount(), store.lastOutcome?.coinsIn ?? 0)

    timers.push(setTimeout(() => {
      durationMs.value = durations
      offsetY.value = offsetY.value.map(() => down ? 0 : -landing)
      blur.value = blur.value.map(() => 2)
    }, down ? 40 : 16))
    for (let r = 0; r < opts.reelCount(); r++) {
      const dur = durations[r]!
      timers.push(setTimeout(() => {
        blur.value = blur.value.map((v, i) => i === r ? 0 : v)
      }, dur * 0.55))
      timers.push(setTimeout(() => {
        revealed.value = r + 1
        voice.value.reelStop(r, opts.reelCount())
        if (r === opts.reelCount() - 1) {
          store.revealDone()
          settle() // collapse the buffer: strips === grid (exact outcome, clean a11y tree)
          revealSound()
        }
      }, dur))
    }
  })

  watch(stopAsked, () => {
    if (!store.spinning || !canStopReels.value || performance.now() - started < STOP_AFTER_MS) return
    clearTimers()
    voice.value.reelStop(opts.reelCount() - 1, opts.reelCount()) // they all land as one
    store.revealDone()
    settle()
    revealSound()
  })

  onUnmounted(() => {
    clearTimers()
    canStopReels.value = false
    if (store.spinning) stopTune() // left mid-spin: the reels go quiet too
    store.revealDone()
  })

  return { strips, offsetY, blur, durationMs, revealed, cellPx: REEL_CELL_PX, gapPx: REEL_GAP_PX, stride, visibleRows: opts.visibleRows, buffer: BUFFER }
}
