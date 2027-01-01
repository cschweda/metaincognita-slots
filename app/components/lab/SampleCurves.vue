<!-- app/components/lab/SampleCurves.vue -->
<script setup lang="ts">
import { computed } from 'vue'
import type { SimLabResult } from '~/engine/sessions'
import { FLOOR } from '~/machines'
import { chartHelp, runMoney } from '~/utils/chartHelp'
import { PLOT, plotX, plotY, spinAxis, tickMoney, ticksOver, whole } from '~/utils/chartScale'
import type { ChartKey, ChartPoint } from '~/utils/chartScale'
import ChartFrame from './ChartFrame.vue'

const props = defineProps<{ result: SimLabResult }>()
const BUST = '#fb7185'
const LASTED = '#34d399'
const money = computed(() => runMoney(props.result))
const denom = computed(() => FLOOR.find(m => m.id === props.result.machineId)?.denominationCents ?? 1)
const cap = computed(() => Math.max(1, props.result.spinCap))
const paths = computed(() => props.result.sampleTrajectories)

const ticks = computed(() => ticksOver(
  Math.max(props.result.startCredits, 1, ...paths.value.flatMap(t => t.points)) * denom.value))
/** height on the graph for an amount in credits */
const yFor = (credits: number): number => plotY(credits * denom.value / ticks.value.at(-1)!)
const yAxis = computed(() => ({ name: 'Money in hand', ticks: ticks.value.map(c => ({ at: yFor(c / denom.value), label: tickMoney(c) })) }))

const curves = computed(() => paths.value.map((t) => {
  // x is spins played, so a session that busted early stops early
  const n = Math.max(1, t.points.length - 1)
  return {
    pts: t.points.map((v, i) => `${plotX(i / n * t.spins / cap.value).toFixed(1)},${yFor(v).toFixed(1)}`).join(' '),
    stroke: t.busted ? BUST : LASTED
  }
}))

const points = computed<ChartPoint[]>(() => {
  const steps = Math.min(80, cap.value)
  return Array.from({ length: steps + 1 }, (_, k) => {
    const spin = Math.round(k / steps * cap.value)
    const players = paths.value.map((t, i) => {
      const out = spin > t.spins
      const n = t.points.length - 1
      const value = t.points[out || t.spins === 0 ? n : Math.round(spin / t.spins * n)] ?? 0
      return { i, out, value, color: t.busted ? BUST : LASTED, spins: t.spins }
    })
    return {
      x: plotX(spin / cap.value),
      heading: `${cap.value > 79 ? 'Around' : 'At'} spin ${whole(spin)}`,
      rows: [...players].sort((a, b) => b.value - a.value).map(p => ({
        value: money.value(p.value), color: p.color,
        label: `player ${p.i + 1}${p.out ? `, out at spin ${whole(p.spins)}` : ''}`
      })),
      dots: players.filter(p => !p.out).map(p => ({ y: yFor(p.value), color: p.color }))
    }
  })
})
// The run keeps the first few of each fate, so the picture shows what each looks
// like, not how common it is.
const count = (busted: boolean): number => paths.value.filter(t => t.busted === busted).length
const caption = computed(() => `${count(true)} that busted, ${count(false)} that lasted (examples, not the real mix)`)
const keys = computed<ChartKey[]>(() => [
  { label: 'went bust', color: BUST, kind: 'line' },
  { label: 'lasted to the end', color: LASTED, kind: 'line' },
  { label: 'starting money', color: '#a3a3a3', kind: 'dash', value: money.value(props.result.startCredits) }
])
const numbers = computed(() => ({
  head: ['Player', 'Best moment', 'Finished with', 'Spins'],
  rows: paths.value.map((t, i) => [
    `${i + 1}, ${t.busted ? 'went bust' : 'lasted'}`, money.value(Math.max(...t.points)), money.value(t.points.at(-1) ?? 0), whole(t.spins)
  ])
}))
const summary = computed(() =>
  `Money in hand over ${props.result.spinCap} spins for a few players: ${caption.value}. Pink lines ran out, green ones lasted.`
)
</script>

<template>
  <ChartFrame
    title="A few visits, spin by spin"
    :summary="summary"
    :help="chartHelp('samples', result)"
    :x="spinAxis(cap)"
    :y="yAxis"
    :points="points"
    :numbers="numbers"
    :keys="keys"
    :note="`${paths.length} of ${whole(result.sessions)} players: ${caption}.`"
  >
    <line
      :x1="PLOT.X0"
      :y1="yFor(result.startCredits)"
      :x2="PLOT.X1"
      :y2="yFor(result.startCredits)"
      stroke="#a3a3a3"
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
  </ChartFrame>
</template>
