<!-- app/components/lab/ChartAxes.vue: grid, numbers and names for both axes -->
<script setup lang="ts">
import { PLOT } from '~/utils/chartScale'
import type { ChartAxis } from '~/utils/chartScale'

defineProps<{ x: ChartAxis, y: ChartAxis }>()
const anchor = (at: number): string => at > PLOT.X1 - 14 ? 'end' : 'middle'
</script>

<template>
  <g
    class="chart-text"
    fill="#a3a3a3"
  >
    <line
      v-for="t in y.ticks"
      :key="`g${t.at}`"
      :x1="PLOT.X0"
      :x2="PLOT.X1"
      :y1="t.at"
      :y2="t.at"
      :stroke="t.at === PLOT.Y1 ? '#525252' : '#262626'"
      stroke-width="0.75"
    />
    <text
      v-for="t in y.ticks"
      :key="`y${t.at}`"
      data-test="tick-y"
      :x="PLOT.X0 - 4"
      :y="t.at + 3"
      text-anchor="end"
    >
      {{ t.label }}
    </text>
    <line
      v-for="t in x.ticks"
      :key="`m${t.at}`"
      :x1="t.at"
      :x2="t.at"
      :y1="PLOT.Y1"
      :y2="PLOT.Y1 + 3"
      stroke="#525252"
      stroke-width="0.75"
    />
    <text
      v-for="t in x.ticks"
      :key="`x${t.at}`"
      data-test="tick-x"
      :x="anchor(t.at) === 'end' ? Math.min(t.at + 8, PLOT.W) : t.at"
      :y="PLOT.Y1 + 13"
      :text-anchor="anchor(t.at)"
    >
      {{ t.label }}
    </text>
    <text
      x="2"
      y="9"
      fill="#d4d4d4"
    >
      {{ y.name }}
    </text>
    <text
      :x="(PLOT.X0 + PLOT.X1) / 2"
      :y="x.low ? PLOT.H - 4 : PLOT.H - 14"
      text-anchor="middle"
      fill="#d4d4d4"
    >
      {{ x.name }}
    </text>
  </g>
</template>

<style>
/* viewBox units: the graph shrinks on a phone, so its words have to grow */
.chart-text { font-size: 8px; }
@media (max-width: 640px) { .chart-text { font-size: 10.5px; } }
</style>
