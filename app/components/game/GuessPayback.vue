<!-- app/components/game/GuessPayback.vue -->
<!-- Guess what a machine pays back after 25 spins on it, then see the exact answer, and
     how little 25 spins could ever have told you. -->
<script setup lang="ts">
import { computed, nextTick, ref, watch } from 'vue'
import { freeSpinLog } from '~/composables/useCascade'
import { useExactRtp } from '~/composables/useExactRtp'
import { useTour } from '~/composables/useTour'
import { useSlotsStore } from '~/stores/slots'
import { useTrophyStore } from '~/stores/trophies'
import { labReportOpts } from '~/utils/floorIntel'
import { formatMeter } from '~/utils/format'
import { shortVisitsAsync } from '~/utils/rtpClient'
import { barOf, isOwnSpin, nearTruth, VISIT_SPINS } from '~/utils/shortVisits'
import type { ShortVisits } from '~/utils/shortVisits'
import { GUESS_MAX, GUESS_MIN } from '~/utils/trophies'

const store = useSlotsStore()
const trophies = useTrophyStore()
const { step } = useTour()
const def = computed(() => store.currentDef)
const free = computed(() => def.value?.family === 'cascade')
const answer = computed(() => trophies.answers[def.value?.id ?? ''])

const rows = computed(() => {
  const all = free.value ? freeSpinLog.value : store.history.filter(r => r.machineId === def.value?.id)
  return store.spinning ? all.slice(0, -1) : all // not the spin still turning
})
const spins = computed(() => rows.value.filter(r => isOwnSpin(r.gameKind, r.coinsInCents)).length)
const toGo = computed(() => VISIT_SPINS - spins.value)
const saw = computed(() => {
  const bet = rows.value.reduce((a, r) => a + r.coinsInCents, 0)
  return bet === 0 ? 0 : Math.round(rows.value.reduce((a, r) => a + r.payoutCents, 0) / bet * 100)
})

const opts = computed(() => def.value === null
  ? {}
  : {
      ...labReportOpts(def.value, free.value ? def.value.maxCoins : store.currentBet),
      ...(store.currentState?.pachislo ? { oddsLevel: store.currentState.pachislo.oddsLevel } : {})
    })
// the answer is only worked out once it's needed, so it can't slip out early
const report = useExactRtp(() => answer.value !== undefined || toGo.value <= 0 ? def.value : null, () => opts.value)
const real = computed(() => report.value === null ? null : report.value.rtpPerCoin * 100)

const guess = ref(75)
const card = ref<HTMLElement | null>(null)
async function lock(): Promise<void> {
  if (def.value === null || real.value === null) return
  trophies.guess(def.value.id, guess.value, Math.round(real.value * 100) / 100)
  await nextTick()
  card.value?.focus({ preventScroll: true })
}

const visits = ref<ShortVisits | null>(null)
watch([() => answer.value !== undefined, opts], async ([known]) => {
  visits.value = null
  if (!known || def.value === null) return
  const asked = opts.value
  const v = await shortVisitsAsync(def.value, asked)
  if (opts.value === asked) visits.value = v
}, { immediate: true })
const LABELS = ['$0', '$25', '$50', '$75', '$100', '$125', '$150', '$175', '$200+']
const bars = computed(() => {
  const v = visits.value
  if (v === null || real.value === null) return []
  const top = Math.max(...v.bars)
  const hit = barOf(real.value / 100)
  return v.bars.map((b, i) => ({ label: LABELS[i]!, count: b > 0 && b < 0.005 ? '<1' : String(Math.round(b * 100)), height: `${b / top * 82}%`, hit: i === hit }))
})
const near = computed(() => visits.value === null || real.value === null ? 0 : nearTruth(visits.value, real.value / 100) * 100)
const nearWords = computed(() => near.value < 0.5 ? 'Fewer than 1' : `Only about ${Math.round(near.value)}`)
const dollars = (share: number): string => `$${Math.round(share * 100)}`

const verdict = computed(() => {
  const a = answer.value
  if (!a) return 'You\'ve already seen the answer here'
  const off = Math.abs(a.guess - a.real)
  if (off <= 2) return 'Very close!'
  if (off <= 6) return 'Not far off'
  return a.guess < a.real ? 'It gives back more than that' : 'It gives back less than that'
})
/** The answer you guessed at stays put, even if you change the bet afterwards. */
const shownReal = computed(() => answer.value ? answer.value.real : real.value)
const betNow = computed(() => formatMeter((free.value ? def.value?.maxCoins ?? 0 : store.currentBet) * (def.value?.denominationCents ?? 0)))
const moved = computed(() => answer.value && real.value !== null && Math.abs(real.value - answer.value.real) > 0.01)
</script>

<template>
  <section
    v-if="def && step === null"
    ref="card"
    class="guess"
    aria-labelledby="guess-h"
    tabindex="-1"
    data-test="guess"
  >
    <h2 id="guess-h">
      Guess the payback
    </h2>

    <p v-if="answer === undefined && toGo > 0">
      For every $100 people bet here, how much comes back? Play {{ toGo }} more {{ toGo === 1 ? 'spin' : 'spins' }}, then you can guess.
    </p>

    <template v-else-if="answer === undefined">
      <label for="payback-guess">For every $100 people bet here, how much comes back?</label>
      <p>Your {{ spins }} spins gave back ${{ saw }} of every $100. Is that the machine, or your luck?</p>
      <output
        class="num"
        for="payback-guess"
      >${{ guess }}</output>
      <input
        id="payback-guess"
        v-model.number="guess"
        type="range"
        :min="GUESS_MIN"
        :max="GUESS_MAX"
        :aria-valuetext="`$${guess}`"
      >
      <div class="ends">
        <span>${{ GUESS_MIN }}</span><span>${{ GUESS_MAX }}</span>
      </div>
      <button
        type="button"
        data-test="guess-lock"
        :disabled="real === null"
        @click="lock"
      >
        {{ real === null ? 'Working out the answer…' : 'Lock in my guess' }}
      </button>
    </template>

    <template v-else>
      <h3>{{ verdict }}</h3>
      <dl>
        <div class="real">
          <dt>the real answer</dt><dd>{{ shownReal === null ? '…' : `$${shownReal.toFixed(2)}` }}</dd>
        </div>
        <div v-if="answer">
          <dt>your guess</dt><dd>${{ answer.guess }}</dd>
        </div>
        <div v-if="spins > 0">
          <dt>what your {{ spins }} {{ spins === 1 ? 'spin' : 'spins' }} gave back</dt><dd>${{ saw }}</dd>
        </div>
      </dl>
      <p>That's for every $100 bet, worked out from every way the reels can land.</p>
      <p v-if="moved && real !== null">
        Payback here changes with the machine's setting or your bet. Right now, at {{ betNow }} a spin, it's ${{ real.toFixed(2) }}.
      </p>
      <template v-if="visits">
        <p>
          <b>You can't tell from playing.</b> {{ nearWords }} in 100 visits of {{ VISIT_SPINS }} spins land within $5 of the real answer. One visit in ten gets back {{ visits.low < 0.005 ? 'nothing at all' : `${dollars(visits.low)} or less` }}, and one in ten more than {{ dollars(visits.high) }}.
        </p>
        <p><b>Out of 100 visits of {{ VISIT_SPINS }} spins, how many got back this much?</b> The red bar holds the real answer.</p>
        <ul class="hist">
          <li
            v-for="b in bars"
            :key="b.label"
            :class="{ 'is-hit': b.hit }"
          >
            <span class="col"><span>{{ b.count }}</span><i :style="{ height: b.height }" /></span>
            <span class="ax">{{ b.label }}</span>
          </li>
        </ul>
        <p class="small">
          Each bar starts at the amount under it. Amounts are for every $100 bet.
        </p>
      </template>
      <p v-else>
        Playing thousands of short visits to compare with yours…
      </p>
    </template>
  </section>
</template>

<style scoped>
.guess { padding: 18px; border-radius: 18px; background: #fff3d6; color: #23202c; outline: none; }
h2 { font: 20px/1.1 Bungee, sans-serif; color: #0d4a4c; }
h3 { margin-top: 10px; font: 19px/1.1 Bungee, sans-serif; }
label { display: block; margin-top: 10px; font-size: 17px; font-weight: 700; }
p { margin-top: 8px; max-width: 66ch; font-size: 15px; line-height: 1.45; }
.num { display: block; margin-top: 8px; font: clamp(44px, 12vw, 72px)/1 Bungee, sans-serif; color: #0d4a4c; }
input { width: 100%; height: 44px; accent-color: #c2243f; }
input:focus-visible, button:focus-visible { outline: 3px solid #1f4fa8; outline-offset: 2px; }
.ends { display: flex; justify-content: space-between; font-size: 15px; }
button { min-height: 44px; margin-top: 12px; padding: 6px 20px; border: 3px solid #a86a00; border-radius: 24px; background: #ffc84a; font-size: 16px; font-weight: 600; cursor: pointer; }
button:disabled { opacity: .6; cursor: default; }
dl { display: grid; grid-template-columns: repeat(auto-fit, minmax(92px, 1fr)); gap: 12px; margin-top: 12px; }
dl div { display: flex; flex-direction: column-reverse; justify-content: flex-end; }
dt { font-size: 14px; line-height: 1.3; }
dd { font: clamp(21px, 6vw, 38px)/1.1 Bungee, sans-serif; }
.real dd { color: #b81c38; }
.hist { display: grid; grid-template-columns: repeat(9, minmax(0, 1fr)); gap: 4px; margin-top: 12px; text-align: center; }
.col { display: flex; flex-direction: column; justify-content: flex-end; height: 150px; border-bottom: 2px solid #23202c; font-size: 14px; font-weight: 600; }
.col i { display: block; min-height: 2px; border-radius: 4px 4px 0 0; background: #2c8a8c; }
.is-hit i { background: #c2243f; }
.ax { font-size: clamp(11px, 3vw, 13px); }
.small { font-size: 14px; }
</style>
