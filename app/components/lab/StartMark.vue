<!-- app/components/lab/StartMark.vue: a line at the money every player came with -->
<script setup lang="ts">
import { computed } from 'vue'
import { PLOT, plotX } from '~/utils/chartScale'

const props = defineProps<{ max: number, start: number, money: (credits: number) => string }>()
// The mark is left off when the starting money is past the end of the graph.
const x = computed(() => props.start > props.max ? null : plotX(props.start / Math.max(1, props.max)))
const anchor = computed(() => {
  if (x.value === null) return 'middle'
  if (x.value - PLOT.X0 < 30) return 'start'
  return PLOT.X1 - x.value < 40 ? 'end' : 'middle'
})
</script>

<template>
  <g v-if="x !== null">
    <line
      :x1="x"
      :x2="x"
      :y1="PLOT.Y0"
      :y2="PLOT.Y1"
      stroke="#e5e5e5"
      stroke-width="0.75"
      stroke-dasharray="1.5 2"
    />
    <text
      class="chart-text"
      data-test="axis-start"
      :x="x"
      :y="PLOT.Y1 + 25"
      :text-anchor="anchor"
      fill="#e5e5e5"
    >
      started with {{ money(start) }}
    </text>
  </g>
</template>
