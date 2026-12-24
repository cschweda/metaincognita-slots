<!-- app/components/lab/LabCompare.vue -->
<script setup lang="ts">
import { computed } from 'vue'
import type { SimLabResult } from '~/engine/sessions'
import { COMPARE_COLORS, compareRows, compareSide, compareWords } from '~/utils/labCompare'
import { formatPercent } from '~/utils/format'
import type { ChartHelp } from '~/utils/chartHelp'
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

// plot area inside the 320x170 viewBox, as on the other Lab charts
const X0 = 34
const X1 = 312
const Y0 = 10
const Y1 = 148
const cap = computed(() => Math.max(props.first.spinCap, props.second.spinCap, 1))
const lines = computed(() => runs.value.map((r, i) => ({
  color: COMPARE_COLORS[i]!,
  dash: i === 1 ? '6 3' : undefined,
  points: r.survival.map(s =>
    `${(X0 + (s.spins / cap.value) * (X1 - X0)).toFixed(1)},${(Y1 - s.fraction * (Y1 - Y0)).toFixed(1)}`
  ).join(' ')
})))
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
        >
          <path
            :d="`M${X0},${Y0} V${Y1} H${X1}`"
            fill="none"
            stroke="#404040"
          />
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
          <text
            :x="X0 - 4"
            :y="Y0 + 4"
            fill="#a3a3a3"
            font-size="8"
            text-anchor="end"
          >
            100%
          </text>
          <text
            :x="X0 - 4"
            :y="Y1"
            fill="#a3a3a3"
            font-size="8"
            text-anchor="end"
          >
            0%
          </text>
          <text
            :x="X1"
            :y="Y1 + 12"
            fill="#a3a3a3"
            font-size="8"
            text-anchor="end"
          >
            {{ cap.toLocaleString('en-US') }} spins
          </text>
        </ChartFrame>
      </div>
    </div>
  </section>
</template>
