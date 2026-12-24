<!-- app/components/cabinet/DiceBoard.vue -->
<!-- The board of the dice bonus, over the 15 boxes: twenty spaces, two dice, and
     a car that drives the roll one space at a time. The engine has already decided
     where it stops; this only shows the way there. -->
<script setup lang="ts">
import { computed, onBeforeUnmount, ref, watch } from 'vue'
import { CONVERTIBLE, dieFace, SPACE_ART } from '~/components/cabinet/high-roller-row/art'
import type { Trip } from '~/composables/useOrbBoard'
import type { VideoMachineDef } from '~/engine'
import { noiseBurst, reducedMotion, tone } from '~/utils/audio'
import { spaceSpot } from '~/utils/boardBonus'
import { formatCredits } from '~/utils/format'

const props = defineProps<{ trip: Trip, def: VideoMachineDef, spinning: boolean, compact: boolean }>()
const STEP_MS = 150
const NEON = ['#ff3fa0', '#35d8ff', '#ffb82a', '#a86aff', '#3ae08a', '#ff6a3a']

const spaces = computed(() => props.def.boardBonus!.spaces.map((s, i) => ({
  ...s, i, ...spaceSpot(i), art: SPACE_ART[i] ?? '', color: NEON[i % NEON.length]!,
  pays: s.credits === 0 ? props.def.boardBonus!.passCredits : s.credits
})))

// ── the car ──
const at = ref(props.trip.position)
const driving = ref(false)
let timers: ReturnType<typeof setTimeout>[] = []
function clear(): void {
  timers.forEach(clearTimeout)
  timers = []
}
watch(() => props.trip, (trip) => {
  clear()
  const roll = trip.roll
  if (roll === null || reducedMotion()) {
    at.value = trip.position
    return
  }
  const steps = roll.dice[0] + roll.dice[1]
  at.value = roll.from
  driving.value = true
  for (let k = 1; k <= steps; k++) {
    timers.push(setTimeout(() => {
      at.value = (roll.from + k) % spaces.value.length
      tone(330 + k * 40, 0.08, 0.07, 'square')
      if (k === steps) driving.value = false
    }, k * STEP_MS))
  }
})
const car = computed(() => spaceSpot(at.value))
/** it drives left along the bottom and up the left side */
const facing = computed(() => at.value >= 10 ? -1 : 1)

// ── the dice ──
const tumbling = ref<[number, number]>([3, 4])
let shaker: ReturnType<typeof setInterval> | undefined
watch(() => props.spinning, (spinning) => {
  clearInterval(shaker)
  if (!spinning) return
  clear()
  driving.value = false
  at.value = props.trip.position
  if (reducedMotion()) return
  let n = 0
  shaker = setInterval(() => {
    n++
    tumbling.value = [1 + (n * 5) % 6, 1 + (n * 3 + 2) % 6]
    noiseBurst(0.04, 0.13, 'bandpass', 1300 + (n % 5) * 420, 3)
  }, 90)
})
const dice = computed(() => props.spinning ? tumbling.value : props.trip.roll?.dice ?? null)
const landed = computed(() => props.spinning || driving.value || props.trip.roll === null ? null : props.trip.roll)

onBeforeUnmount(() => {
  clear()
  clearInterval(shaker)
})
</script>

<template>
  <div
    class="db"
    :class="{ 'is-compact': compact }"
    data-test="dice-board"
  >
    <!-- constant art strings from the machine's art.ts -->
    <!-- eslint-disable vue/no-v-html -->
    <div
      v-for="s in spaces"
      :key="s.i"
      class="db-space"
      :class="{ 'is-here': s.i === at, 'is-won': landed !== null && s.i === landed.to, 'is-rich': s.credits >= 200 }"
      :style="{ 'gridColumn': s.col, 'gridRow': s.row, '--neon': s.color }"
      role="img"
      :aria-label="`${s.name}: ${formatCredits(s.pays)} credits${s.i === at ? '. You are here.' : ''}`"
      :data-space="s.i"
    >
      <svg
        viewBox="-4 -6 108 108"
        aria-hidden="true"
        v-html="s.art"
      />
      <small>{{ s.i === 0 ? 'Start' : s.name }}</small>
      <b>{{ s.i === 0 ? '+' : '' }}{{ formatCredits(s.pays) }}</b>
    </div>

    <div class="db-middle">
      <div
        v-if="dice"
        class="db-dice"
        :class="{ 'is-shaking': spinning }"
        role="img"
        :aria-label="spinning ? 'The dice are rolling' : `Dice: ${dice[0]} and ${dice[1]}`"
        data-test="dice"
      >
        <svg
          v-for="(n, k) in dice"
          :key="k"
          viewBox="0 0 100 100"
          aria-hidden="true"
          v-html="dieFace(n)"
        />
      </div>
      <p
        v-else
        class="db-ready"
      >
        Roll the dice!
      </p>
      <p
        v-if="landed"
        class="db-won"
      >
        +{{ formatCredits(landed.credits) }}<i v-if="landed.doubles">Doubles!</i>
      </p>
    </div>

    <svg
      class="db-car"
      :class="{ 'is-driving': driving }"
      viewBox="0 14 100 76"
      aria-hidden="true"
      :style="{ left: `${(car.col - 0.5) / 7 * 100}%`, top: `${(car.row - 0.5) / 5 * 100}%`, scale: `${facing} 1` }"
      v-html="CONVERTIBLE"
    />
    <!-- eslint-enable vue/no-v-html -->
  </div>
</template>

<style scoped>
.db { position: absolute; inset: 0; z-index: 4; display: grid; grid-template: repeat(5, 1fr) / repeat(7, 1fr); gap: 4px; padding: 4px; background: #14042e; }
.db-space { position: relative; display: grid; justify-items: center; align-content: center; overflow: hidden; border: 3px solid var(--neon); border-radius: 9px; background: linear-gradient(#2c1060, #14063a); box-shadow: inset 0 0 14px var(--neon); text-align: center; }
.db-space svg { width: 42px; height: 38px; overflow: visible; }
.db-space small { font: 700 13px/1.2 system-ui, sans-serif; color: #fff; white-space: nowrap; }
.db-space b { font: 400 18px/1 Bungee, sans-serif; color: #fff27a; }
.db-space.is-rich { background: linear-gradient(#b8186a, #5a0a6a); }
.db-space.is-rich b { font-size: 22px; }
.db-space.is-won { background: linear-gradient(#fff6b0, #ffb82a); box-shadow: 0 0 26px #ffe45c, inset 0 0 12px #fff; }
.db-space.is-won small, .db-space.is-won b { color: #3a0a1a; }
.db-middle { grid-area: 2 / 2 / 5 / 7; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 10px; border-radius: 14px; background: radial-gradient(circle at 50% 45%, #1fa06a, #0a5a3e 60%, #06382a); box-shadow: inset 0 0 0 5px #ffd23f, inset 0 0 40px #0008; }
.db-dice { display: flex; gap: 26px; }
.db-dice svg { width: 118px; height: 118px; overflow: visible; filter: drop-shadow(0 10px 8px #0008); }
.db-dice svg:first-child { rotate: -7deg; }
.db-dice svg:last-child { rotate: 6deg; }
.db-ready, .db-won { font: 400 46px/1 Bungee, sans-serif; color: #fff27a; -webkit-text-stroke: 9px #4a0a3a; paint-order: stroke fill; }
.db-won i { margin-left: 18px; font-style: normal; color: #7afff0; }
.db-car { position: absolute; z-index: 2; width: 86px; height: 65px; margin: -60px 0 0 -43px; overflow: visible; pointer-events: none; filter: drop-shadow(0 5px 3px #000a) drop-shadow(0 0 8px #fff); }
/* on a phone the names are too small to read: the message below says them */
.is-compact .db-space small { display: none; }
.is-compact .db-space svg { width: 50px; height: 44px; }
.is-compact .db-space b, .is-compact .db-space.is-rich b { font-size: 34px; }
.is-compact .db-ready, .is-compact .db-won { font-size: 62px; }
@media (prefers-reduced-motion: no-preference) {
  .db-car { transition: left .14s linear, top .14s linear; }
  .db-car.is-driving { animation: db-bounce .15s ease-in-out infinite alternate; }
  .is-shaking svg { animation: db-shake .18s linear infinite alternate; }
  .is-shaking svg:last-child { animation-direction: alternate-reverse; }
  .db-won { animation: db-pop .4s cubic-bezier(.3, 1.7, .5, 1); }
  .is-won { animation: db-pop .4s cubic-bezier(.3, 1.7, .5, 1); }
}
@keyframes db-bounce { to { translate: 0 -5px; } }
@keyframes db-shake { from { transform: translate(-12px, 8px) rotate(-38deg); } to { transform: translate(12px, -16px) rotate(42deg); } }
@keyframes db-pop { from { transform: scale(.6); } }
</style>
