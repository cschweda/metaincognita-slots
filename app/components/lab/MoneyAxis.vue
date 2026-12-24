<!-- app/components/lab/MoneyAxis.vue: dollar labels under a bar graph, with a mark at the starting money -->
<script setup lang="ts">
import { computed } from 'vue'

const props = defineProps<{ x0: number, x1: number, y: number, max: number, start: number, money: (credits: number) => string }>()
// The mark is left off when the starting money is past the end of the graph.
const startX = computed(() => props.start > props.max ? null : props.x0 + (props.start / Math.max(1, props.max)) * (props.x1 - props.x0))
const anchor = computed(() => {
  if (startX.value === null) return 'middle'
  if (startX.value - props.x0 < 40) return 'start'
  return props.x1 - startX.value < 40 ? 'end' : 'middle'
})
</script>

<template>
  <g
    font-size="8"
    fill="#a3a3a3"
  >
    <text
      :x="x0"
      :y="y + 10"
      data-test="axis-min"
    >
      $0
    </text>
    <text
      :x="x1"
      :y="y + 10"
      text-anchor="end"
      data-test="axis-max"
    >
      {{ money(max) }}
    </text>
    <template v-if="startX !== null">
      <line
        :x1="startX"
        :y1="y"
        :x2="startX"
        :y2="y + 12"
        stroke="#e5e5e5"
        stroke-width="1"
      />
      <text
        :x="startX"
        :y="y + 20"
        :text-anchor="anchor"
        fill="#e5e5e5"
        data-test="axis-start"
      >
        started with {{ money(start) }}
      </text>
    </template>
  </g>
</template>
