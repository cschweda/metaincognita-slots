// app/composables/useAutoSpin.ts
// Automatic spinning with a meter: a set number of spins, never an endless run. It plays
// through the same spin as the button, waits for the reels, and pauses whenever you
// can't see the machine.
import { computed, onBeforeUnmount, ref, watch } from 'vue'
import { nextSpinCost } from '~/engine'
import { useSpinControls } from '~/composables/useSpinControls'
import { useTheater } from '~/composables/useTheater'
import { useTour } from '~/composables/useTour'
import { useSlotsStore } from '~/stores/slots'
import { formatMeter } from '~/utils/format'
import { isFreePlay } from '~/utils/freePlay'

export const AUTO_SPINS = [10, 25, 50] as const
/** Stop once you are down this many bets; 0 plays them all. */
export const AUTO_LIMITS = [5, 10, 0] as const
const GAP_MS = 700
/** long enough for a big win, or a bonus being announced, to have its moment */
const PARTY_MS = 3300
const RECHECK_MS = 400

export const autoRunning = ref(false)
const total = ref<number>(25)
const limitBets = ref<number>(10)
/** first record of this run; null before one has been started here */
const from = ref<number | null>(null)
const note = ref('')
const paused = ref(false)
const opened = ref(0)
/** milliseconds per paid spin, free games included; null until two have been timed */
const pace = ref<number | null>(null)

export function useAutoSpin() {
  const store = useSlotsStore()
  const { step } = useTour()
  /** Stock Rush's reels are stopped by hand, and Temple of Gold costs nothing. */
  const canAuto = computed(() => {
    const d = store.currentDef
    return d !== null && store.demo === null && step.value === null && d.family !== 'pachislo' && d.family !== 'blackjack-reel' && d.family !== 'lock-reel' && !isFreePlay(d)
  })
  /** Ask the panel to come into view. */
  function show(): void {
    opened.value++
  }
  return { canAuto, show, opened }
}

/** The run itself. Only the panel uses this: when it goes away, the run ends. */
export function useAutoRun() {
  const store = useSlotsStore()
  const theater = useTheater()
  const { spin } = useSpinControls()
  let timer: ReturnType<typeof setTimeout> | undefined
  let lastStart: number | null = null
  let timed = 0
  let timedMs = 0

  /** the bet this run was played at; the meter describes that, whatever you set since */
  const runCoins = ref(store.currentBet)
  const coins = computed(() => from.value === null ? store.currentBet : runCoins.value)
  const betCents = computed(() => coins.value * (store.currentDef?.denominationCents ?? 0))
  const rows = computed(() => from.value === null ? [] : store.history.filter(r => r.id >= from.value! && r.machineId === store.currentMachineId))
  const inCents = computed(() => rows.value.reduce((a, r) => a + r.coinsInCents, 0))
  /** what has been paid so far, without giving away a spin that is still turning */
  const outCents = computed(() => rows.value.reduce((a, r) => a + r.payoutCents, 0) - (rows.value.length > 0 ? store.unrevealedPayoutCents : 0))
  const done = computed(() => rows.value.filter(r => r.coinsInCents > 0).length)
  const left = computed(() => Math.max(0, total.value - done.value))

  function reset(): void {
    clearTimeout(timer)
    autoRunning.value = false
    paused.value = false
    from.value = null
    note.value = ''
    pace.value = null
    lastStart = null
    timed = 0
    timedMs = 0
  }
  function finish(why: string): void {
    clearTimeout(timer)
    autoRunning.value = false
    paused.value = false
    note.value = why
  }
  const played = (): string => `${done.value} ${done.value === 1 ? 'spin' : 'spins'}`
  function start(): void {
    if (autoRunning.value || store.spinning || store.demo !== null) return
    reset()
    from.value = store.nextRecordId
    runCoins.value = store.currentBet
    autoRunning.value = true
    next()
  }
  function stop(): void {
    if (autoRunning.value) finish(`You stopped it after ${played()}.`)
  }
  function outOfSight(): boolean {
    return document.hidden || theater.active.value || document.querySelector('[role="dialog"][data-state="open"]') !== null
  }
  function next(): void {
    clearTimeout(timer)
    const def = store.currentDef
    const state = store.currentState
    if (!autoRunning.value || store.spinning || def === null || state === null) return
    paused.value = outOfSight()
    if (paused.value) {
      lastStart = null // a pause doesn't count toward the speed
      timer = setTimeout(next, RECHECK_MS)
      return
    }
    // free games play themselves out, even after the last spin
    const cost = nextSpinCost(def, state, store.currentBet) * def.denominationCents
    if (cost > 0) {
      const down = inCents.value - outCents.value
      if (store.nightClosed) return finish(`Stopped after ${played()}: the night is over.`)
      if (left.value === 0) return finish(`Done: ${played()} played.`)
      if (limitBets.value > 0 && down >= limitBets.value * betCents.value) return finish(`Stopped after ${played()}: you're down ${formatMeter(down)}.`)
      if (cost > store.bankrollCents) return finish(`Stopped after ${played()}: not enough money for another.`)
      const now = performance.now()
      if (lastStart !== null) {
        timed++
        timedMs += now - lastStart
        pace.value = timedMs / timed
      }
      lastStart = now
    }
    spin()
  }

  watch(() => store.spinning, (spinning) => {
    clearTimeout(timer)
    if (spinning || !autoRunning.value) return
    const def = store.currentDef
    const state = store.currentState
    const last = store.lastOutcome
    if (def === null || state === null || last === null) return
    const bonusWon = last.coinsIn > 0 && nextSpinCost(def, state, store.currentBet) === 0
    timer = setTimeout(next, bonusWon || last.totalPayout >= store.currentBet * 4 ? PARTY_MS : GAP_MS)
  })
  // another bet is another price: choose again
  watch(() => store.currentBet, () => {
    if (autoRunning.value) finish(`Stopped after ${played()}: you changed the bet.`)
  })
  reset()
  onBeforeUnmount(reset)

  return { total, limitBets, note, paused, pace, running: autoRunning, started: computed(() => from.value !== null), coins, betCents, inCents, outCents, left, start, stop, reset }
}
