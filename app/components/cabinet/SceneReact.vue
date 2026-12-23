<!-- app/components/cabinet/SceneReact.vue -->
<!-- How the room answers the reels: beams sweep while they turn, then it lights
     up if you came out ahead, or goes dim if you didn't. A "win" smaller than
     the bet dims it too: the picture tells the truth while the sound parties. -->
<script setup lang="ts">
import { ref, watch } from 'vue'
import type { SpinOutcome } from '~/engine'

const props = defineProps<{
  spinning: boolean
  /** the outcome on show; null while the reels turn */
  result: Pick<SpinOutcome, 'coinsIn' | 'totalPayout'> | null
}>()
const mood = ref<'up' | 'down' | null>(null)
watch(() => props.spinning, (spinning) => {
  const out = props.result
  if (spinning || out === null) mood.value = null
  else if (out.totalPayout > out.coinsIn) mood.value = 'up'
  else mood.value = out.totalPayout < out.coinsIn ? 'down' : null
}, { flush: 'post' })
</script>

<template>
  <div
    class="sr"
    :class="{ 'is-spinning': spinning, 'is-up': mood === 'up', 'is-down': mood === 'down' }"
    aria-hidden="true"
    data-test="scene-react"
  >
    <i class="sr-beams" />
    <i class="sr-up" />
    <i class="sr-down" />
  </div>
</template>

<style scoped>
.sr { position: absolute; inset: -200px -700px; overflow: hidden; pointer-events: none; }
.sr i { position: absolute; inset: 0; opacity: 0; }
.sr .sr-beams { inset: auto; left: 50%; top: 46%; width: 2700px; height: 2700px; margin: -1350px; border-radius: 50%; background: repeating-conic-gradient(var(--react, var(--logo-glow, #ffd23f)) 0 8deg, #0000 14deg 24deg, #fff8 30deg, #0000 36deg 45deg); mask: radial-gradient(#000 20%, #0000 70%); -webkit-mask: radial-gradient(#000 20%, #0000 70%); transition: opacity .5s; }
.is-spinning .sr-beams { opacity: .42; }
.sr-up { background: radial-gradient(circle at 50% 46%, #fff2a8, var(--react, var(--logo-glow, #ffd23f)) 30%, #0000 68%); }
.sr-down { background: #05020f; }
.is-up .sr-up { opacity: .3; }
.is-down .sr-down { opacity: 0; }
@media (prefers-reduced-motion: no-preference) {
  .sr-beams { animation: sr-turn 14s linear infinite paused; }
  .is-spinning .sr-beams { animation-play-state: running; }
  .is-up .sr-up { animation: sr-up 2.6s ease-out both; }
  .is-down .sr-down { animation: sr-down 1.6s ease-out both; }
}
@keyframes sr-turn { to { transform: rotate(360deg); } }
@keyframes sr-up { 0% { opacity: 0; } 12% { opacity: .85; } 100% { opacity: 0; } }
@keyframes sr-down { 0% { opacity: 0; } 25% { opacity: .55; } 100% { opacity: 0; } }
</style>
