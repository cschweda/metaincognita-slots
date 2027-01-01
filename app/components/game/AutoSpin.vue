<!-- app/components/game/AutoSpin.vue -->
<!-- Automatic spinning, with a taxi meter running. The meter rides at the bottom of the
     screen during a run, so the reels and the cost are always in sight together. -->
<script setup lang="ts">
import { computed, nextTick, ref, watch } from 'vue'
import { AUTO_LIMITS, AUTO_SPINS, useAutoRun, useAutoSpin } from '~/composables/useAutoSpin'
import { useExactRtp } from '~/composables/useExactRtp'
import { useSlotsStore } from '~/stores/slots'
import { useTrophyStore } from '~/stores/trophies'
import { formatMeter } from '~/utils/format'

const store = useSlotsStore()
const trophies = useTrophyStore()
const { canAuto, opened } = useAutoSpin()
const { total, limitBets, note, paused, pace, running, started, coins, betCents, inCents, outCents, left, start, stop, reset } = useAutoRun()

const down = computed(() => inCents.value - outCents.value)
/** The average gives away the payback, so it waits until you have guessed, or asked. */
const known = computed(() => trophies.answers[store.currentMachineId ?? ''] !== undefined)
const report = useExactRtp(() => canAuto.value && known.value ? store.currentDef : null, () => ({ coins: coins.value }))
const keeps = (cents: number): string | null => report.value === null ? null : formatMeter(Math.round(cents * (1 - report.value.rtpPerCoin)))
const hourly = computed(() => pace.value === null ? null : Math.round(betCents.value * 3_600_000 / pace.value))
const hourWords = computed(() => {
  if (hourly.value === null) return ''
  const bet = `At this speed you'd bet ${formatMeter(hourly.value)} an hour`
  const lost = known.value ? keeps(hourly.value) : null
  return lost === null ? `${bet}.` : `${bet}, and lose about ${lost} of it on average.`
})
const limits = computed(() => AUTO_LIMITS.map(bets => ({ bets, label: bets === 0 ? 'Don\'t stop early' : `${formatMeter(bets * betCents.value)} (${bets} bets)` })))
const status = computed(() => note.value || (paused.value ? 'Paused until you\'re back at the machine.' : `${left.value} ${left.value === 1 ? 'spin' : 'spins'} left`))

const panel = ref<HTMLElement | null>(null)
const meter = ref<HTMLElement | null>(null)
const go = ref<HTMLButtonElement | null>(null)
watch(opened, () => {
  panel.value?.scrollIntoView({ block: 'center' })
  go.value?.focus({ preventScroll: true })
})
/** Keep the button deck just above the meter. */
function makeRoom(always: boolean): void {
  const main = document.querySelector('main')
  const deck = main?.querySelector('.deck')
  if (!deck || meter.value === null) return
  const hidden = deck.getBoundingClientRect().bottom + 14 - meter.value.getBoundingClientRect().top
  if (always || hidden > 0) main!.scrollBy({ top: hidden })
}
// the meter gains lines as it learns the speed and the average
watch([() => hourly.value !== null, () => report.value !== null], () => {
  if (running.value) makeRoom(false)
}, { flush: 'post' })
async function begin(): Promise<void> {
  start()
  await nextTick()
  makeRoom(true) // bring the reels and the button deck back into view
  meter.value?.querySelector<HTMLButtonElement>('button')?.focus({ preventScroll: true })
}
async function close(): Promise<void> {
  reset()
  await nextTick()
  go.value?.focus({ preventScroll: true })
}
</script>

<template>
  <section
    v-if="canAuto"
    ref="panel"
    class="auto"
    aria-labelledby="auto-h"
    data-test="auto"
  >
    <h2 id="auto-h">
      Automatic spinning
    </h2>
    <fieldset :disabled="running">
      <legend>How many spins?</legend>
      <button
        v-for="n in AUTO_SPINS"
        :key="n"
        type="button"
        :aria-pressed="total === n"
        :data-test="`auto-${n}`"
        @click="total = n"
      >
        {{ n }}
      </button>
    </fieldset>
    <fieldset :disabled="running">
      <legend>Stop early if I'm down</legend>
      <button
        v-for="l in limits"
        :key="l.bets"
        type="button"
        :aria-pressed="limitBets === l.bets"
        :data-test="`limit-${l.bets}`"
        @click="limitBets = l.bets"
      >
        {{ l.label }}
      </button>
    </fieldset>

    <div
      ref="meter"
      class="meter"
      :class="{ 'is-riding': started }"
      data-test="meter"
    >
      <template v-if="started">
        <dl>
          <div><dt>You bet</dt><dd>{{ formatMeter(inCents) }}</dd></div>
          <div><dt>It paid back</dt><dd>{{ formatMeter(outCents) }}</dd></div>
          <div :class="down > 0 ? 'is-down' : 'is-up'">
            <dt>{{ down >= 0 ? 'You\'re down' : 'You\'re ahead' }}</dt><dd>{{ formatMeter(Math.abs(down)) }}</dd>
          </div>
        </dl>
        <p v-if="known && keeps(inCents)">
          <b>The average cost of this much play is {{ keeps(inCents) }}.</b> The rest is luck, good or bad.
        </p>
        <p v-if="hourly !== null">
          {{ hourWords }}
        </p>
      </template>
      <template v-else>
        <p>
          <b>{{ total }} spins at {{ formatMeter(betCents) }} means betting {{ formatMeter(total * betCents) }}.</b>
          <template v-if="known && keeps(total * betCents)">
            On average the machine keeps {{ keeps(total * betCents) }} of that. One visit can go far above or below the average.
          </template>
        </p>
        <p v-if="!known">
          The average cost would give away the guessing game below.
          <button
            type="button"
            class="link"
            data-test="auto-reveal"
            @click="trophies.sawAnswer(store.currentMachineId)"
          >
            Show it anyway
          </button>
        </p>
      </template>
      <div class="row">
        <button
          v-if="!started"
          ref="go"
          type="button"
          class="go"
          data-test="auto-start"
          :disabled="store.spinning"
          @click="begin"
        >
          Start
        </button>
        <button
          v-else-if="running"
          type="button"
          class="go"
          data-test="auto-stop"
          @click="stop"
        >
          Stop
        </button>
        <button
          v-else
          type="button"
          class="go"
          data-test="auto-close"
          @click="close"
        >
          Put the meter away
        </button>
        <span
          v-if="started"
          data-test="auto-status"
        >{{ status }}</span>
        <span
          class="sr-only"
          role="status"
        >{{ note }}</span>
      </div>
    </div>
  </section>
</template>

<style scoped>
.auto { padding: 16px; border: 3px solid #ffd98a; border-radius: 18px; background: #2a0a1c; color: #fff; }
h2 { margin-bottom: 8px; font: 20px/1.1 Bungee, sans-serif; }
fieldset { display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 14px; }
legend { margin-bottom: 6px; font-size: 15px; font-weight: 600; }
button { min-height: 44px; padding: 6px 16px; border: 3px solid #ffb03a; border-radius: 24px; background: #1c0620; font-size: 15px; font-weight: 600; cursor: pointer; }
button[aria-pressed='true'], .go { background: #ffc84a; color: #2a0a1c; }
button:focus-visible { outline: 3px solid #7ff0ff; outline-offset: 2px; }
fieldset:disabled button, button:disabled { opacity: .5; cursor: default; }
.meter { padding: 14px 16px; border: 4px solid #6d5a4a; border-radius: 14px; background: #0b0508; }
.meter p { font-size: 15px; line-height: 1.4; }
.meter p + p { margin-top: 4px; }
.is-riding { position: fixed; z-index: 30; bottom: 46px; left: 50%; translate: -50% 0; width: min(720px, calc(100vw - 16px)); padding: 10px 16px; box-shadow: 0 -4px 40px #000c; }
dl { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 10px; margin-bottom: 6px; }
dt { font-size: 14px; color: #e8d4c4; }
dd { font: clamp(17px, 4.8vw, 30px)/1.1 Bungee, sans-serif; color: #ffb03a; }
.is-down dd { color: #ff7a6a; }
.is-up dd { color: #6ff09a; }
.row { display: flex; flex-wrap: wrap; align-items: center; gap: 8px 14px; margin-top: 10px; font-size: 15px; }
.link { min-height: 32px; padding: 0 4px; border: 0; background: none; color: #ffd98a; text-decoration: underline; text-underline-offset: 3px; }
@media (max-width: 560px) {
  .is-riding { padding: 8px 12px; }
  .is-riding p { font-size: 14px; line-height: 1.3; }
  .is-riding .row { margin-top: 6px; }
}
</style>
