<!-- app/components/lab/EndHistogram.vue -->
<script setup lang="ts">
import { computed } from 'vue'
import type { SimLabResult } from '~/engine/sessions'
import { chartHelp } from '~/utils/chartHelp'
import { formatPercent } from '~/utils/format'
import { PLOT, whole } from '~/utils/chartScale'
import type { ChartKey, ChartPoint } from '~/utils/chartScale'
import { histogramView } from '~/utils/histogramView'
import ChartFrame from './ChartFrame.vue'
import StartMark from './StartMark.vue'

const props = defineProps<{ result: SimLabResult, expectedEndCredits?: number | null }>()
const ALIVE = '#fbbf24'
const BUST = '#fb7185'

const hist = computed(() => props.result.endHistogram)
const view = computed(() => histogramView(props.result, hist.value))
// A bar can cover a wide band of money, so the lowest one holds players who still
// had a little as well as the busted ones: colour each part.
const bustHeight = (i: number): number =>
  hist.value.counts[i]! === 0 ? 0 : view.value.bars[i]!.h * hist.value.bustCounts[i]! / hist.value.counts[i]!

// what the math predicts, against what happened
const model = computed(() => props.expectedEndCredits == null ? null : Math.max(0, props.expectedEndCredits))
const modelX = computed(() => model.value === null ? null : view.value.xFor(model.value))
const meanX = computed(() => model.value === null ? null : view.value.xFor(props.result.meanEnd))

const points = computed<ChartPoint[]>(() => view.value.bars.map((b, i) => {
  const bust = hist.value.bustCounts[i]!
  return {
    x: b.x + b.w / 2,
    band: { x: b.x, w: b.w },
    heading: `Left with ${b.range}`,
    rows: [
      { value: view.value.players(b.count), label: `(${b.share})` },
      ...(bust > 0
        ? [{ value: whole(bust), label: 'went bust', color: BUST }, { value: whole(b.count - bust), label: 'could still bet', color: ALIVE }]
        : [])
    ]
  }
}))
const keys = computed<ChartKey[]>(() => [
  { label: 'could still bet', color: ALIVE, kind: 'box' },
  { label: 'went bust', color: BUST, kind: 'box', value: formatPercent(props.result.riskOfRuin, 1) },
  ...(model.value === null
    ? []
    : [
      { label: 'average the math predicts', color: '#fde68a', kind: 'dash', value: view.value.money(model.value) },
      { label: 'average that happened', color: '#d4d4d4', kind: 'line', value: view.value.money(props.result.meanEnd) }
    ] satisfies ChartKey[])
])
const numbers = computed(() => ({
  head: ['Left with', 'Players', 'Share', 'Went bust'],
  rows: view.value.bars.flatMap((b, i) => b.count === 0 ? [] : [[b.range, whole(b.count), b.share, whole(hist.value.bustCounts[i]!)]])
}))
const note = computed(() => hist.value.beyond === undefined
  ? undefined
  : `The last bar is everyone who left with ${view.value.bars.at(-1)!.range}. The luckiest player left with ${view.value.money(hist.value.beyond)}.`)
const summary = computed(() =>
  `Distribution of ending bankrolls across ${props.result.sessions} sessions; `
  + `${hist.value.bustCount} busted (the rose part of the bars). Start was ${view.value.money(props.result.startCredits)}.`
  + (model.value === null
    ? ''
    : ` Expected end for the money bet ${view.value.money(model.value)}; measured mean end ${view.value.money(props.result.meanEnd)}.`)
)
</script>

<template>
  <ChartFrame
    title="Ending bankroll"
    :summary="summary"
    :help="chartHelp('ending', result)"
    :x="view.x('Money left at the end')"
    :y="view.y"
    :points="points"
    :numbers="numbers"
    :keys="keys"
    :note="note"
  >
    <template
      v-for="(b, i) in view.bars"
      :key="i"
    >
      <rect
        data-test="end-bar"
        :x="b.x"
        :y="b.y"
        :width="b.w"
        :height="b.h"
        :fill="ALIVE"
      />
      <rect
        v-if="bustHeight(i) > 0"
        data-test="bust-bar"
        :x="b.x"
        :y="PLOT.Y1 - bustHeight(i)"
        :width="b.w"
        :height="bustHeight(i)"
        :fill="BUST"
      />
    </template>
    <StartMark
      :max="view.max"
      :start="result.startCredits"
      :money="view.money"
    />
    <template v-if="modelX !== null && meanX !== null">
      <line
        data-test="mean-end"
        :x1="meanX"
        :y1="PLOT.Y0"
        :x2="meanX"
        :y2="PLOT.Y1"
        stroke="#d4d4d4"
        stroke-width="1.5"
      />
      <line
        data-test="model-end"
        :x1="modelX"
        :y1="PLOT.Y0"
        :x2="modelX"
        :y2="PLOT.Y1"
        stroke="#fde68a"
        stroke-width="1.5"
        stroke-dasharray="4 3"
      />
    </template>
  </ChartFrame>
</template>
