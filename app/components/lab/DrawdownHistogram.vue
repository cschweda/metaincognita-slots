<!-- app/components/lab/DrawdownHistogram.vue -->
<script setup lang="ts">
import { computed } from 'vue'
import type { SimLabResult } from '~/engine/sessions'
import { chartHelp } from '~/utils/chartHelp'
import { whole } from '~/utils/chartScale'
import type { ChartPoint } from '~/utils/chartScale'
import { histogramView } from '~/utils/histogramView'
import ChartFrame from './ChartFrame.vue'
import StartMark from './StartMark.vue'

const props = defineProps<{ result: SimLabResult }>()
const hist = computed(() => props.result.drawdownHistogram)
const view = computed(() => histogramView(props.result, hist.value))
const points = computed<ChartPoint[]>(() => view.value.bars.map(b => ({
  x: b.x + b.w / 2,
  band: { x: b.x, w: b.w },
  heading: `Worst slide of ${b.range}`,
  rows: [{ value: view.value.players(b.count), label: `(${b.share})` }]
})))
const numbers = computed(() => ({
  head: ['Worst slide', 'Players', 'Share'],
  rows: view.value.bars.filter(b => b.count > 0).map(b => [b.range, whole(b.count), b.share])
}))
const note = computed(() => hist.value.beyond === undefined
  ? undefined
  : `The last bar is everyone whose worst slide was ${view.value.bars.at(-1)!.range}. The biggest was ${view.value.money(hist.value.beyond)}.`)
const summary = computed(() =>
  `Distribution of the worst peak-to-trough dip each of ${props.result.sessions} sessions suffered.`
)
</script>

<template>
  <ChartFrame
    title="Max drawdown"
    :summary="summary"
    :help="chartHelp('drawdown', result)"
    :x="view.x('Size of the worst slide')"
    :y="view.y"
    :points="points"
    :numbers="numbers"
    :note="note"
  >
    <rect
      v-for="(b, i) in view.bars"
      :key="i"
      :x="b.x"
      :y="b.y"
      :width="b.w"
      :height="b.h"
      fill="#a78bfa"
    />
    <StartMark
      :max="view.max"
      :start="result.startCredits"
      :money="view.money"
    />
  </ChartFrame>
</template>
