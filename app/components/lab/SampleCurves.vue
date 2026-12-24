<!-- app/components/lab/SampleCurves.vue -->
<script setup lang="ts">
import { computed } from 'vue'
import type { SimLabResult } from '~/engine/sessions'
import { chartHelp } from '~/utils/chartHelp'
import ChartFrame from './ChartFrame.vue'

const props = defineProps<{ result: SimLabResult }>()
const X0 = 6
const X1 = 314
const Y0 = 10
const Y1 = 148

const yMax = computed(() =>
  Math.max(props.result.startCredits, 1, ...props.result.sampleTrajectories.flatMap(t => t.points))
)

const curves = computed(() =>
  props.result.sampleTrajectories.map((t) => {
    // x is spins played, so a session that busted early stops early
    const n = Math.max(1, t.points.length - 1)
    const width = (t.spins / Math.max(1, props.result.spinCap)) * (X1 - X0)
    const pts = t.points.map((v, i) => {
      const x = X0 + (i / n) * width
      const y = Y1 - (v / yMax.value) * (Y1 - Y0)
      return `${x.toFixed(1)},${y.toFixed(1)}`
    }).join(' ')
    return { pts, stroke: t.busted ? '#fb7185' : '#34d399' }
  })
)
const startY = computed(() => Y1 - (props.result.startCredits / yMax.value) * (Y1 - Y0))
// The run keeps the first few of each fate, so the picture shows what each looks
// like, not how common it is.
const count = (busted: boolean): number => props.result.sampleTrajectories.filter(t => t.busted === busted).length
const caption = computed(() => `${count(true)} that busted, ${count(false)} that lasted (examples, not the real mix)`)
const summary = computed(() =>
  `Example bankroll paths over ${props.result.spinCap} spins: ${caption.value}. Rose paths busted, green lasted.`
)
</script>

<template>
  <ChartFrame
    title="Sample sessions"
    :summary="summary"
    :help="chartHelp('samples', result)"
  >
    <line
      :x1="X0"
      :y1="startY"
      :x2="X1"
      :y2="startY"
      stroke="#404040"
      stroke-width="1"
      stroke-dasharray="3 3"
    />
    <polyline
      v-for="(c, i) in curves"
      :key="i"
      :points="c.pts"
      fill="none"
      :stroke="c.stroke"
      stroke-width="1.5"
      opacity="0.85"
    />
    <text
      :x="X0"
      :y="Y1 + 12"
      fill="#a3a3a3"
      font-size="8"
    >
      {{ caption }}
    </text>
    <text
      :x="X1"
      :y="Y1 + 12"
      fill="#a3a3a3"
      font-size="8"
      text-anchor="end"
    >
      {{ result.spinCap }} spins
    </text>
  </ChartFrame>
</template>
