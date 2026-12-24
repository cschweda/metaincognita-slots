<!-- app/components/lab/EndHistogram.vue -->
<script setup lang="ts">
import { computed } from 'vue'
import type { SimLabResult } from '~/engine/sessions'
import { FLOOR } from '~/machines'
import { formatCents } from '~/utils/format'
import { chartHelp, runMoney } from '~/utils/chartHelp'
import ChartFrame from './ChartFrame.vue'
import MoneyAxis from './MoneyAxis.vue'

const props = defineProps<{ result: SimLabResult, expectedEndCredits?: number | null }>()
const X0 = 34
const X1 = 312
const Y0 = 10
const Y1 = 148
const denom = computed(() => FLOOR.find(m => m.id === props.result.machineId)?.denominationCents ?? 1)

// Model-vs-measured markers: linear map over the histogram's [0, maxEnd] range.
const hiCredits = computed(() => {
  const edges = props.result.endHistogram.binEdges
  return Math.max(1, edges[edges.length - 1] ?? 1)
})
const xFor = (credits: number): number =>
  X0 + Math.min(1, Math.max(0, credits / hiCredits.value)) * (X1 - X0)
const modelX = computed(() =>
  props.expectedEndCredits === undefined || props.expectedEndCredits === null
    ? null
    : xFor(Math.max(0, props.expectedEndCredits)))
const meanX = computed(() => modelX.value === null ? null : xFor(props.result.meanEnd))

const bars = computed(() => {
  const h = props.result.endHistogram
  const max = Math.max(1, ...h.counts)
  const bw = (X1 - X0) / h.counts.length
  const height = (n: number): number => (n / max) * (Y1 - Y0)
  return h.counts.map((c, i) => ({
    x: X0 + i * bw + 1,
    y: Y1 - height(c),
    w: Math.max(1, bw - 2),
    h: height(c),
    // A bar can be wide (over $100), so the lowest one holds sessions that
    // survived with little left as well as the busted ones: colour each part.
    bustH: height(h.bustCounts[i]!)
  }))
})
const summary = computed(() =>
  `Distribution of ending bankrolls across ${props.result.sessions} sessions; `
  + `${props.result.endHistogram.bustCount} busted (the rose part of the bars). Start was ${formatCents(Math.round(props.result.startCredits * denom.value))}.`
  + (modelX.value === null
    ? ''
    : ` Expected end for the money bet ${formatCents(Math.round(Math.max(0, props.expectedEndCredits!) * denom.value))}; measured mean end ${formatCents(Math.round(props.result.meanEnd * denom.value))}.`)
)
</script>

<template>
  <ChartFrame
    title="Ending bankroll"
    :summary="summary"
    :help="chartHelp('ending', result)"
  >
    <line
      :x1="X0"
      :y1="Y1"
      :x2="X1"
      :y2="Y1"
      stroke="#404040"
      stroke-width="1"
    />
    <rect
      v-for="(b, i) in bars"
      :key="i"
      data-test="end-bar"
      :x="b.x"
      :y="b.y"
      :width="b.w"
      :height="b.h"
      fill="#fbbf24"
    />
    <rect
      v-for="(b, i) in bars.filter(x => x.bustH > 0)"
      :key="`bust-${i}`"
      data-test="bust-bar"
      :x="b.x"
      :y="Y1 - b.bustH"
      :width="b.w"
      :height="b.bustH"
      fill="#fb7185"
    />
    <MoneyAxis
      :x0="X0"
      :x1="X1"
      :y="Y1"
      :max="hiCredits"
      :start="result.startCredits"
      :money="runMoney(result)"
    />
    <text
      :x="X1"
      y="38"
      text-anchor="end"
      font-size="8"
      fill="#fb7185"
    >
      ■ went bust
    </text>
    <template v-if="modelX !== null && meanX !== null">
      <line
        data-test="model-end"
        :x1="modelX"
        :y1="Y0"
        :x2="modelX"
        :y2="Y1"
        stroke="#fbbf24"
        stroke-width="1.5"
        stroke-dasharray="4 3"
      />
      <line
        data-test="mean-end"
        :x1="meanX"
        :y1="Y0"
        :x2="meanX"
        :y2="Y1"
        stroke="#a3a3a3"
        stroke-width="1.5"
      />
      <text
        :x="X1"
        y="18"
        text-anchor="end"
        font-size="8"
        fill="#fbbf24"
      >
        ⋯ average the math predicts
      </text>
      <text
        :x="X1"
        y="28"
        text-anchor="end"
        font-size="8"
        fill="#a3a3a3"
      >
        — average that happened
      </text>
    </template>
  </ChartFrame>
</template>
