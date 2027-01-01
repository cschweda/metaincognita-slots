<!-- app/components/cabinet/wonder-wheel/BigWheel.vue -->
<!-- The 24-wedge prize wheel. Honesty rule: the ENGINE draws the wedge first and
     the wheel only turns to it. The wedges are drawn equal but weighted unequal;
     the cabinet says so beside the wheel, and the X-ray prints every weight. -->
<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import type { WheelMachineDef } from '~/engine'
import { WEDGE_COLORS } from './art'

const props = defineProps<{ def: WheelMachineDef, landed: number | null, lively: boolean }>()

const TURN_MS = 4200 // the ticker sound is matched to this
const C = 330
const R = 284
const step = computed(() => 360 / props.def.wedges.length)
const at = (r: number, deg: number): { x: number, y: number } => {
  const a = (deg - 90) * Math.PI / 180
  return { x: C + r * Math.cos(a), y: C + r * Math.sin(a) }
}
const wedges = computed(() => props.def.wedges.map((w, i) => {
  const a = at(R, i * step.value)
  const b = at(R, (i + 1) * step.value)
  const top = w.credits === Math.max(...props.def.wedges.map(x => x.credits))
  return {
    top,
    text: top ? 'MEGA' : String(w.credits),
    turn: (i + 0.5) * step.value,
    fill: top ? 'url(#ww-gold)' : WEDGE_COLORS[i % WEDGE_COLORS.length]!,
    path: `M${C} ${C}L${a.x.toFixed(2)} ${a.y.toFixed(2)}A${R} ${R} 0 0 1 ${b.x.toFixed(2)} ${b.y.toFixed(2)}Z`
  }
}))
const bulbs = Array.from({ length: 48 }, (_, i) => ({ ...at(307, i * 7.5), group: i % 3 }))

const rotor = ref<SVGGElement | null>(null)
const flapper = ref<SVGPathElement | null>(null)
/** where the wheel will stop; exposed as data-rotation so tests can pin it */
const target = ref(0)
let angle = 180 // open far from the top prize: no staged near miss
let turn: { from: number, start: number } | null = null
let timer: ReturnType<typeof setTimeout> | undefined

/** The angle that puts wedge i's center under the pointer. */
const restAngle = (i: number): number => 360 - (i + 0.5) * step.value

function apply(): void {
  rotor.value?.setAttribute('transform', `rotate(${angle.toFixed(2)} ${C} ${C})`)
}
/** Turn to wedge i, then call done. Instant with reduced motion. */
function turnTo(i: number, still: boolean, done: () => void): void {
  clearTimeout(timer)
  const from = angle % 360
  angle = from
  target.value = restAngle(i) + 360 * 6
  const finish = (): void => {
    turn = null
    angle = target.value
    apply()
    flapper.value?.removeAttribute('transform')
    done()
  }
  if (still) { // at once, but after everyone has seen the spin begin
    timer = setTimeout(finish, 0)
    return
  }
  turn = { from, start: performance.now() }
  timer = setTimeout(finish, TURN_MS) // ends on time even if the tab is hidden
}
/** Called by the cabinet's animation loop. */
function tick(dt: number): void {
  if (turn !== null) {
    const p = Math.min(1, (performance.now() - turn.start) / TURN_MS)
    const next = turn.from + (target.value - turn.from) * (1 - (1 - p) ** 4)
    const kick = Math.min(26, (next - angle) * 5) * Math.abs(Math.sin(next / step.value * Math.PI))
    flapper.value?.setAttribute('transform', `rotate(${(-kick).toFixed(1)} ${C} 14)`)
    angle = next
  } else if (props.landed === null) {
    angle = (angle + 0.05 * dt) % 360 // a lazy drift while nothing is at stake
  } else return
  apply()
}
onMounted(() => {
  if (props.landed !== null) angle = restAngle(props.landed)
  target.value = angle
  apply()
})
onBeforeUnmount(() => clearTimeout(timer))
defineExpose({ turnTo, tick })
</script>

<template>
  <svg
    viewBox="0 0 660 660"
    role="img"
    :aria-label="landed === null ? `Prize wheel with ${def.wedges.length} wedges` : `The wheel stopped on ${def.wedges[landed]?.credits} credits`"
  >
    <circle
      :cx="C"
      :cy="C"
      r="326"
      fill="#5a1d00"
    />
    <circle
      :cx="C"
      :cy="C"
      r="322"
      fill="url(#ww-gold)"
    />
    <circle
      :cx="C"
      :cy="C"
      r="294"
      fill="#2a0650"
    />
    <g :class="{ 'is-lively': lively }">
      <circle
        v-for="(b, i) in bulbs"
        :key="i"
        :cx="b.x"
        :cy="b.y"
        r="7"
        fill="#fffbe0"
        stroke="#b86200"
        stroke-width="2"
        :class="`bulb bulb-${b.group}`"
      />
    </g>
    <g
      ref="rotor"
      data-test="wheel-rotor"
      :data-rotation="target"
    >
      <g
        v-for="(w, i) in wedges"
        :key="i"
        :class="{ 'is-landed': i === landed, 'is-other': landed !== null && i !== landed }"
      >
        <path
          :d="w.path"
          :fill="w.fill"
          stroke="#fff4c0"
          stroke-width="2.5"
        />
        <text
          :x="C"
          :y="C - 238"
          text-anchor="middle"
          font-family="Bungee"
          :font-size="w.text.length > 3 ? 21 : 27"
          fill="#fff"
          stroke="#2a0650"
          stroke-width="5"
          paint-order="stroke"
          :transform="`rotate(${w.turn} ${C} ${C})`"
        >{{ w.text }}</text>
        <text
          v-if="w.top"
          :x="C"
          :y="C - 206"
          text-anchor="middle"
          font-size="28"
          fill="#fff"
          :transform="`rotate(${w.turn} ${C} ${C})`"
        >★</text>
      </g>
    </g>
    <circle
      :cx="C"
      :cy="C"
      :r="R"
      fill="url(#ww-shine)"
    />
    <circle
      :cx="C"
      :cy="C"
      r="84"
      fill="url(#ww-gold)"
      stroke="#7a3b00"
      stroke-width="4"
    />
    <circle
      :cx="C"
      :cy="C"
      r="70"
      fill="url(#ww-red)"
      stroke="#fff3a0"
      stroke-width="3"
    />
    <text
      :x="C"
      :y="C - 4"
      class="hub"
    >WONDER</text>
    <text
      :x="C"
      :y="C + 22"
      class="hub"
    >WHEEL</text>
    <path
      ref="flapper"
      :d="`M${C - 25} 2h50l-6 24L${C} 74 ${C - 19} 26z`"
      fill="url(#ww-red)"
      stroke="#fff"
      stroke-width="4"
      stroke-linejoin="round"
    />
  </svg>
</template>

<style scoped>
svg { position: relative; display: block; width: 100%; height: 100%; overflow: visible; }
.hub { text-anchor: middle; font: 24px Bungee, sans-serif; fill: #fff; }
.is-other { opacity: .5; }
@media (prefers-reduced-motion: no-preference) {
  .bulb { animation: chase 2.4s linear infinite; }
  .is-lively .bulb { animation-duration: 1.2s; }
  .bulb-1 { animation-delay: -.8s !important; }
  .bulb-2 { animation-delay: -1.6s !important; }
  .is-landed path { animation: glow 1s ease-in-out infinite alternate; }
}
@keyframes chase { 0%, 100% { opacity: 1; } 50% { opacity: .35; } }
@keyframes glow { to { filter: brightness(1.35); } }
</style>
