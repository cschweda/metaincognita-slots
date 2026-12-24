<!-- app/pages/sim-lab.vue -->
<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import type { Ref } from 'vue'
import type { SimLabResult } from '~/engine/sessions'
import { useSimWorker } from '~/composables/useSimWorker'
import type { SimRunParams } from '~/composables/useSimWorker'
import { useExactRtp } from '~/composables/useExactRtp'
import { labReportOpts } from '~/utils/floorIntel'
import { labExpectedMath } from '~/utils/labMath'
import { FLOOR } from '~/machines'
import { useTrophyStore } from '~/stores/trophies'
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
function onChange(first: SimRunParams, second: SimRunParams | null): void {
  params.value = first
  params2.value = second
}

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

// A comparison shows nothing until both machines are done.
const results = computed<SimLabResult[]>(() => {
  const [a, b] = [one.result.value, two.result.value]
  if (running.value || a === null) return []
  return !comparing.value ? [a] : b === null ? [] : [a, b]
})
const trophies = useTrophyStore()
watch(() => results.value.length, (n) => {
  if (n > 0) trophies.earn('lab')
  if (n === 2) trophies.earn('compare')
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
  <div class="px-4 py-8 max-w-[1100px] mx-auto space-y-6">
    <header class="space-y-1">
      <h1 class="text-3xl font-bold">
        <span class="text-amber-400">Sim</span> Lab
      </h1>
      <p class="text-neutral-400 text-sm max-w-2xl">
        Run thousands of bankrolls against a machine until they bust or hit a spin cap, and see what
        variance actually does to your money. Pick a second machine to see what the same money does there. Every figure comes from the same engine that runs the floor.
      </p>
    </header>

    <LabForm
      :running="running"
      @run="start"
      @change="onChange"
    />
    <LabProgress
      v-if="running"
      :progress="progress"
      :completed="completed"
      :total="total"
      @cancel="cancel"
    />
    <p
      v-if="error"
      class="text-rose-400 text-sm"
    >
      {{ error }}
    </p>
    <LabCompare
      v-if="results.length === 2"
      :first="results[0]!"
      :second="results[1]!"
      :stale="stale"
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

    <template v-if="result">
      <div
        v-if="results.length === 2"
        class="flex flex-wrap items-center gap-2 border-t border-neutral-800 pt-6"
        role="group"
        aria-label="Which machine's full results to show"
      >
        <span class="text-sm text-neutral-300">Full results for</span>
        <UButton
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
      <LabStatCards
        :result="result"
        :stale="stale && results.length === 1"
      />
      <div class="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <SurvivalCurve :result="result" />
        <EndHistogram
          :result="result"
          :expected-end-credits="runExpectedEndCredits"
        />
        <SampleCurves :result="result" />
        <DrawdownHistogram :result="result" />
      </div>
    </template>
  </div>
</template>
