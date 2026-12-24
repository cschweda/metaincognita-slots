<!-- app/components/lab/LabCompare.vue -->
<script setup lang="ts">
import { computed } from 'vue'
import type { SimLabResult } from '~/engine/sessions'
import { COMPARE_COLORS, compareRows, compareSide, compareWords } from '~/utils/labCompare'
import { formatPercent } from '~/utils/format'
import type { ChartHelp } from '~/utils/chartHelp'
import { PLAYING_AXIS, plotX, plotY, spinAxis, whole } from '~/utils/chartScale'
import type { ChartKey, ChartPoint } from '~/utils/chartScale'
import ChartFrame from './ChartFrame.vue'

const props = defineProps<{ first: SimLabResult, second: SimLabResult, stale?: boolean }>()

const runs = computed(() => [props.first, props.second] as const)
const a = computed(() => compareSide(props.first))
const b = computed(() => compareSide(props.second))
const words = computed(() => compareWords(a.value, b.value))
const rows = computed(() => compareRows(a.value, b.value))

const bars = computed(() => [a.value, b.value].map(s => ({
  name: s.name,
  parts: [
    { label: 'went bust', share: s.bust, fill: 'bg-rose-400' },
    { label: 'left with less, or the same', share: s.behind, fill: 'bg-neutral-500' },
    { label: 'left with more', share: s.ahead, fill: 'bg-emerald-400' }
  ]
})))

const cap = computed(() => Math.max(props.first.spinCap, props.second.spinCap, 1))
const lines = computed(() => runs.value.map((r, i) => ({
  color: COMPARE_COLORS[i]!,
  dash: i === 1 ? '6 3' : undefined,
  points: r.survival.map(s => `${plotX(s.spins / cap.value).toFixed(1)},${plotY(s.fraction).toFixed(1)}`).join(' ')
})))
const names = computed(() => [a.value.name, b.value.name])
const keys = computed<ChartKey[]>(() => names.value.map((label, i) => ({ label, color: COMPARE_COLORS[i]!, kind: i === 1 ? 'dash' : 'line' })))
// both runs share a spin cap, so their points line up
const points = computed<ChartPoint[]>(() => props.first.survival.map((s, k) => {
  const shares = runs.value.map(r => r.survival[k]?.fraction ?? 0)
  return {
    x: plotX(s.spins / cap.value),
    heading: `Still playing at spin ${whole(s.spins)}`,
    rows: shares.map((f, i) => ({ value: formatPercent(f, 1), label: `on ${names.value[i]}`, color: COMPARE_COLORS[i]!, dash: i === 1 })),
    dots: shares.map((f, i) => ({ y: plotY(f), color: COMPARE_COLORS[i]! }))
  }
}))
const numbers = computed(() => {
  const n = points.value.length - 1
  const every = Math.max(1, Math.round(n / 10))
  return {
    head: ['Spin', ...names.value],
    rows: props.first.survival.flatMap((s, k) => k % every === 0 || k === n
      ? [[whole(s.spins), ...points.value[k]!.rows.map(r => r.value)]]
      : [])
  }
})
const last = (r: SimLabResult): string => formatPercent(r.survival.at(-1)?.fraction ?? 0, 1)
const summary = computed(() =>
  `After ${cap.value.toLocaleString('en-US')} spins, ${last(props.first)} of visitors still had money to play on ${a.value.name} and ${last(props.second)} on ${b.value.name}.`
)
const help = computed<ChartHelp>(() => ({
  question: 'On which machine does the same money last longer?',
  across: `Spins played, from the first on the left to spin ${cap.value.toLocaleString('en-US')} on the right.`,
  up: 'How much of the crowd is still playing. The top is everybody; the bottom is nobody.',
  marks: `The solid orange line is ${a.value.name}. The dashed blue line is ${b.value.name}. The higher line is the machine where the money lasts longer. If you see only one line, they lie on top of each other.`,
  yourRun: summary.value,
  mixUp: 'Lasting longer is not the same as winning. A small bet on a machine that pays back less can still outlast a big bet on a better one.'
}))
</script>

<template>
  <section
    class="space-y-4"
    data-test="lab-compare"
  >
    <div class="space-y-2">
      <h2 class="text-xl font-bold text-neutral-100">
        {{ a.name }} against {{ b.name }}
      </h2>
      <p
        v-for="w in words"
        :key="w"
        data-test="compare-words"
        class="max-w-3xl text-sm leading-relaxed text-neutral-200"
      >
        {{ w }}
      </p>
      <p
        v-if="stale"
        data-test="compare-stale"
        class="text-sm text-amber-400"
      >
        You've changed the settings since this run. Press Run simulation to update the results.
      </p>
    </div>

    <div class="grid grid-cols-1 lg:grid-cols-2 gap-4 items-start">
      <div class="rounded-xl bg-neutral-900/70 border border-neutral-800 p-3">
        <table class="w-full text-sm">
          <caption class="sr-only">
            The two machines side by side
          </caption>
          <thead>
            <tr class="align-bottom">
              <td />
              <th
                v-for="(s, i) in [a, b]"
                :key="i"
                scope="col"
                class="py-1 pl-3 text-right font-bold text-neutral-100"
              >
                {{ s.name }}
                <svg
                  viewBox="0 0 24 4"
                  class="ml-auto mt-1 h-1 w-6"
                  aria-hidden="true"
                >
                  <line
                    x1="0"
                    y1="2"
                    x2="24"
                    y2="2"
                    :stroke="COMPARE_COLORS[i]"
                    stroke-width="4"
                    :stroke-dasharray="i === 1 ? '6 3' : undefined"
                  />
                </svg>
              </th>
            </tr>
          </thead>
          <tbody class="divide-y divide-neutral-800/60">
            <tr
              v-for="r in rows"
              :key="r.label"
              data-test="compare-row"
            >
              <th
                scope="row"
                class="py-1.5 text-left font-normal text-neutral-300"
              >
                {{ r.label }}
              </th>
              <td class="py-1.5 pl-3 text-right font-mono text-neutral-100">
                {{ r.a }}
              </td>
              <td class="py-1.5 pl-3 text-right font-mono text-neutral-100">
                {{ r.b }}
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <div class="space-y-4">
        <div class="rounded-xl bg-neutral-900/70 border border-neutral-800 p-3 space-y-3">
          <h3 class="text-xs uppercase tracking-widest text-neutral-400">
            How visits ended
          </h3>
          <div
            v-for="s in bars"
            :key="s.name"
            data-test="compare-bar"
            class="space-y-1.5"
          >
            <p class="text-sm font-bold text-neutral-100">
              {{ s.name }}
            </p>
            <div
              class="flex h-4 gap-0.5 overflow-hidden rounded"
              aria-hidden="true"
            >
              <span
                v-for="p in s.parts.filter(x => x.share > 0)"
                :key="p.label"
                :class="p.fill"
                :title="`${formatPercent(p.share, 1)} ${p.label}`"
                :style="{ width: `${p.share * 100}%` }"
              />
            </div>
            <ul class="flex flex-wrap gap-x-4 gap-y-1 text-xs text-neutral-300">
              <li
                v-for="p in s.parts"
                :key="p.label"
                class="flex items-center gap-1.5"
              >
                <span
                  class="h-2.5 w-2.5 rounded-sm"
                  :class="p.fill"
                  aria-hidden="true"
                />
                <span class="font-mono text-neutral-100">{{ formatPercent(p.share, 1) }}</span> {{ p.label }}
              </li>
            </ul>
          </div>
        </div>

        <ChartFrame
          title="Who is still playing"
          :summary="summary"
          :help="help"
          :x="spinAxis(cap)"
          :y="PLAYING_AXIS"
          :points="points"
          :numbers="numbers"
          :keys="keys"
        >
          <polyline
            v-for="l in lines"
            :key="l.color"
            data-test="compare-line"
            :points="l.points"
            fill="none"
            :stroke="l.color"
            :stroke-dasharray="l.dash"
            stroke-width="2"
          />
        </ChartFrame>
      </div>
    </div>
  </section>
</template>
