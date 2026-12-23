<!-- app/components/cabinet/GiantReel.vue -->
<!-- The three middle reels turning as one. The boxes underneath hold the same
     symbol nine times, and that is what a screen reader hears. -->
<script setup lang="ts">
import { onMounted, onUnmounted, ref, watch } from 'vue'

const props = defineProps<{
  symbol: string
  /** what goes by while it turns */
  others: string[]
  spinning: boolean
  hit: boolean
  art: Record<string, string>
}>()
const SIZE = 471
const TURNS = 6
/** when the fourth reel stops, so the giant lands with the reels it covers */
const LANDS_MS = 1760

const strip = ref([props.symbol])
const offset = ref(0)
const moving = ref(false)
let frame = 0
function turn(): void {
  cancelAnimationFrame(frame)
  if (!props.spinning) {
    strip.value = [props.symbol]
    offset.value = 0
    moving.value = false
    return
  }
  strip.value = [props.symbol, ...Array.from({ length: TURNS }, () => props.others[Math.floor(Math.random() * props.others.length)]!)]
  offset.value = -TURNS * SIZE
  moving.value = false
  // two frames, so the browser has drawn the start before the move
  frame = requestAnimationFrame(() => {
    frame = requestAnimationFrame(() => {
      moving.value = true
      offset.value = 0
    })
  })
}
watch(() => props.spinning, turn)
onMounted(turn)
onUnmounted(() => cancelAnimationFrame(frame))
</script>

<template>
  <div
    class="gr"
    :class="{ 'is-hit': hit }"
    aria-hidden="true"
    data-test="giant"
    :data-symbol="symbol"
  >
    <div
      :style="{
        transform: `translateY(${offset}px)`,
        transition: moving ? `transform ${LANDS_MS}ms cubic-bezier(.2, .75, .25, 1.02)` : 'none'
      }"
    >
      <!-- constant art strings from the machine's art.ts -->
      <!-- eslint-disable vue/no-v-html -->
      <svg
        v-for="(s, i) in strip"
        :key="i"
        viewBox="-6 -4 112 112"
        v-html="art[s] ?? ''"
      />
      <!-- eslint-enable vue/no-v-html -->
    </div>
  </div>
</template>

<style scoped>
.gr { position: absolute; left: 175.4px; top: 0; z-index: 3; width: 519.2px; height: 471px; overflow: hidden; background: radial-gradient(circle, #8ae8ff, #2a6ac0 60%, #12286a); box-shadow: inset 0 0 0 8px #ffffff, inset 0 0 46px #ffffffaa; }
.gr svg { display: block; width: 471px; height: 471px; margin: 0 auto; }
.is-hit { box-shadow: inset 0 0 0 10px #ffe45c, inset 0 0 60px #fff6b0; }
@media (prefers-reduced-motion: no-preference) {
  .is-hit svg { animation: gr-pop .8s ease-in-out infinite alternate; }
}
@keyframes gr-pop { from { transform: scale(.95) rotate(-1.5deg); } to { transform: scale(1.05) rotate(1.5deg); } }
</style>
