<!-- app/pages/sim-lab.vue -->
<script setup lang="ts">
import { computed, onBeforeUnmount, ref, shallowRef, watch } from 'vue'
import type { Ref } from 'vue'
import type { SimLabResult } from '~/engine/sessions'
import { useSimWorker } from '~/composables/useSimWorker'
import type { SimRunParams } from '~/composables/useSimWorker'
import { useExactRtp } from '~/composables/useExactRtp'
import { labReportOpts } from '~/utils/floorIntel'
import { labExpectedMath } from '~/utils/labMath'
import { FLOOR } from '~/machines'
import { useTrophyStore } from '~/stores/trophies'
import LabCrowd from '~/components/lab/LabCrowd.vue'
import LabCompare from '~/components/lab/LabCompare.vue'
import LabForm from '~/components/lab/LabForm.vue'
import LabExpectedMath from '~/components/lab/LabExpectedMath.vue'
import LabProgress from '~/components/lab/LabProgress.vue'
import LabStatCards from '~/components/lab/LabStatCards.vue'
import SurvivalCurve from '~/components/lab/SurvivalCurve.vue'
import EndHistogram from '~/components/lab/EndHistogram.vue'
import SampleCurves from '~/components/lab/SampleCurves.vue'
import DrawdownHistogram from '~/components/lab/DrawdownHistogram.vue'

// One worker for each machine, so a comparison runs them side by side.
const one = useSimWorker()
const two = useSimWorker()

// Live expected math (§2.5): recomputed as the form changes, before any run.
const params = ref<SimRunParams | null>(null)
const params2 = ref<SimRunParams | null>(null)
function formMath(p: Ref<SimRunParams | null>) {
  const def = computed(() => FLOOR.find(m => m.id === p.value?.machineId) ?? null)
  const report = useExactRtp(() => def.value, () => def.value === null ? {} : labReportOpts(def.value, p.value?.bet))
  const model = computed(() => def.value === null || report.value === null || p.value === null
    ? null
    : labExpectedMath(def.value, report.value, p.value))
  return { def, model }
}
const { def, model } = formMath(params)
const { def: def2, model: model2 } = formMath(params2)
// Every change to the sentence plays out by itself, after a pause for typing. Huge runs wait for the button.
const PAUSE_MS = 450
const BIG = 5_000_000
let pause: ReturnType<typeof setTimeout> | undefined
const big = computed(() => (params.value === null ? 0 : params.value.sessions * params.value.spinCap) > BIG)
/** the visitor did something, rather than just opening the page */
let asked = false
let opened = false
function onChange(first: SimRunParams, second: SimRunParams | null): void {
  params.value = first
  params2.value = second
  asked = opened
  opened = true
  clearTimeout(pause)
  if (!big.value) pause = setTimeout(() => start(first, second), PAUSE_MS)
}
function again(first: SimRunParams, second: SimRunParams | null): void {
  asked = true
  clearTimeout(pause)
  start(first, second)
}
onBeforeUnmount(() => clearTimeout(pause))

// The results stay up while the form moves on, so say when they no longer match it.
const ran = ref<SimRunParams | null>(null)
const ran2 = ref<SimRunParams | null>(null)
const shown = ref<0 | 1>(0)
function start(first: SimRunParams, second: SimRunParams | null): void {
  ran.value = first
  ran2.value = second
  shown.value = 0
  one.run(first)
  if (second !== null) two.run(second)
}
function cancel(): void {
  one.cancel()
  two.cancel()
}
function differs(now: SimRunParams | null, then: SimRunParams | null): boolean {
  if (now === null || then === null) return now !== then
  return (['machineId', 'startCredits', 'bet', 'spinCap', 'sessions'] as const).some(k => now[k] !== then[k])
}
const stale = computed(() => ran.value !== null && (differs(params.value, ran.value) || differs(params2.value, ran2.value)))

const comparing = computed(() => ran2.value !== null)
const running = computed(() => one.running.value || (comparing.value && two.running.value))
const completed = computed(() => one.completed.value + (comparing.value ? two.completed.value : 0))
const total = computed(() => one.total.value + (comparing.value ? two.total.value : 0))
const progress = computed(() => total.value > 0 ? completed.value / total.value : 0)
const error = computed(() => one.error.value ?? (comparing.value ? two.error.value : null))

// The last crowd stays up until the next one has finished, so the page doesn't jump.
const results = shallowRef<SimLabResult[]>([])
const trophies = useTrophyStore()
watch([one.result, two.result, running], () => {
  const [a, b] = [one.result.value, two.result.value]
  if (running.value || a === null || (comparing.value && b === null)) return
  results.value = comparing.value ? [a, b!] : [a]
  if (!asked) return
  trophies.earn('lab')
  if (comparing.value) trophies.earn('compare')
})
const result = computed(() => results.value[shown.value] ?? null)
const nameOf = (r: SimLabResult): string => FLOOR.find(m => m.id === r.machineId)?.name ?? r.machineId

// The histogram's "expected" marker: the edge applied to the money the run really bet.
const runExpectedEndCredits = computed(() => {
  const r = result.value
  return r === null ? null : r.startCredits - r.houseEdge * r.avgCoinIn
})
</script>

<template>
  <div class="count-room">
    <div class="wide">
      <h1>The count room</h1>
      <LabForm
        :running="running"
        :big="big"
        @run="again"
        @change="onChange"
      />
      <LabProgress
        v-if="running && total > 20_000"
        :progress="progress"
        :completed="completed"
        :total="total"
        @cancel="cancel"
      />
      <p
        v-if="error"
        role="alert"
      >
        Something went wrong, and nobody got to play. Try again.
      </p>
      <p
        v-if="stale && big"
        data-test="lab-stale"
      >
        These are the last people you sent. Press Send them in for the new ones.
      </p>
      <div
        v-if="results.length > 0"
        class="crowds"
        :class="{ two: results.length === 2 }"
        aria-live="polite"
      >
        <LabCrowd
          v-for="(r, i) in results"
          :key="i"
          :result="r"
        />
      </div>
      <p
        v-else
        class="waiting"
      >
        Sending them in…
      </p>
      <p class="small">
        They're pretend people on the real machines, with the same reels and the same odds as the floor. Each one stops when they can't pay for another spin, or when their spins are up.
      </p>
      <details v-if="result">
        <summary>See the charts and the math</summary>
        <div class="more">
          <LabCompare
            v-if="results.length === 2"
            :first="results[0]!"
            :second="results[1]!"
          />
          <LabExpectedMath
            :def="def"
            :model="model"
            :result="results[0] ?? null"
          />
          <LabExpectedMath
            v-if="def2 !== null"
            :def="def2"
            :model="model2"
            :result="results[1] ?? null"
          />
          <div
            v-if="results.length === 2"
            class="flex flex-wrap items-center gap-2"
            role="group"
            aria-label="Which machine's charts to show"
          >
            <span>Charts for</span><UButton
              v-for="(r, i) in results"
              :key="r.machineId"
              size="sm"
              :variant="i === shown ? 'solid' : 'outline'"
              :aria-pressed="i === shown"
              data-test="show-side"
              @click="shown = i === 0 ? 0 : 1"
            >
              {{ nameOf(r) }}
            </UButton>
          </div>
          <LabStatCards :result="result" />
          <div class="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <SurvivalCurve :result="result" /><EndHistogram
              :result="result"
              :expected-end-credits="runExpectedEndCredits"
            /><SampleCurves :result="result" /><DrawdownHistogram :result="result" />
          </div>
        </div>
      </details>
    </div>
  </div>
</template>

<style scoped>
.count-room { min-height: 100%; padding: 30px max(4vw, 14px) 60px; background: #0d4a45; color: #f9ecd2; font-size: 17px; line-height: 1.5; }
.wide { display: grid; gap: 22px; max-width: 1180px; margin: auto; }
.wide > *, .more > * { min-width: 0; }
h1 { font: 400 clamp(32px, 5vw, 50px)/1.08 var(--font-sign); }
.crowds { display: grid; gap: 22px; }
.two { grid-template-columns: repeat(auto-fit, minmax(min(100%, 420px), 1fr)); }
.waiting { min-height: 420px; }
.small { max-width: 76ch; font-size: 15px; }
details { border-top: 2px solid #f9ecd244; }
summary { min-height: 48px; padding: 12px 0; font-weight: 700; cursor: pointer; }
.more { display: grid; gap: 22px; }
.count-room :focus-visible { outline: 3px solid #ffc93c; outline-offset: 3px; }
</style>
