<!-- A trophy you can click: it turns one way to show its back, stops, then turns the other way home. -->
<script setup lang="ts">
import { ref } from 'vue'
import { sfxTrophy, sfxWhirr } from '~/utils/audio'
import type { Tier } from '~/utils/trophies'

const props = defineProps<{ tier: Tier, name: string, earned: boolean }>()
const spinning = ref(false)
function spin(): void {
  if (spinning.value) return
  spinning.value = true
  sfxWhirr()
  if (props.earned) sfxTrophy()
}
</script>

<template>
  <button
    type="button"
    class="spin"
    :class="{ 'is-spinning': spinning, 'is-earned': earned }"
    :aria-label="`Spin the ${name} trophy`"
    data-test="trophy-spin"
    @click="spin"
  >
    <span
      class="cup"
      @animationend.self="spinning = false"
      @animationcancel.self="spinning = false"
    >
      <!-- slices between front and back, so it has an edge as it turns -->
      <template v-if="spinning">
        <AppTrophyCup
          v-for="n in 5"
          :key="n"
          :tier="tier"
          class="slice"
          :style="{ transform: `translateZ(${n - 3}px)` }"
        />
      </template>
      <AppTrophyCup
        :tier="tier"
        class="front"
      />
      <AppTrophyCup
        :tier="tier"
        :back="earned ? '777' : '?'"
        class="back"
      />
    </span>
    <template v-if="spinning && earned">
      <i
        v-for="n in 8"
        :key="n"
        class="spark"
        :style="{ '--turn': `${n * 45}deg`, '--wait': `${(n % 4) * 0.12}s` }"
      />
    </template>
  </button>
</template>

<style scoped>
.spin { display: block; width: 50px; cursor: pointer; }
/* the whole card is the button */
.spin::after { content: ''; position: absolute; inset: 0; border-radius: 16px; }
.spin:focus-visible { outline: none; }
.spin:focus-visible::after { outline: 3px solid #fff; outline-offset: 3px; }
.spin:not(.is-earned) { opacity: .35; }
.spin.is-spinning:not(.is-earned) { opacity: .7; }
.is-spinning { position: relative; z-index: 2; }
.is-spinning::after { content: none; }
.cup { position: relative; display: block; transform-style: preserve-3d; }
.cup > * { display: block; width: 100%; }
.slice, .back { position: absolute; inset: 0; }
.slice { filter: brightness(.55); }
.front, .back { backface-visibility: hidden; }
.front { transform: translateZ(3px); }
.back { transform: rotateY(180deg) translateZ(3px); }
.spark { position: absolute; top: 50%; left: 50%; width: 7px; height: 7px; margin: -3.5px; background: #ffe27a; clip-path: polygon(50% 0, 62% 38%, 100% 50%, 62% 62%, 50% 100%, 38% 62%, 0 50%, 38% 38%); opacity: 0; }
.is-spinning .cup { animation: peek 2.4s step-end; }
@keyframes peek { 0%, 99% { transform: perspective(340px) rotateY(180deg); } 100% { transform: none; } }
@media (prefers-reduced-motion: no-preference) {
  .cup { transition: transform .25s; }
  .spin:hover:not(.is-spinning) .cup { transform: perspective(340px) rotateY(-28deg) scale(1.08); }
  .is-spinning .cup { animation: there-and-back 3.2s; }
  .spark { animation: spark .9s var(--wait) ease-out 2; }
}
@keyframes there-and-back {
  0% { transform: perspective(340px) scale(1) rotateY(0deg); animation-timing-function: cubic-bezier(.3, 0, .2, 1); }
  42%, 58% { transform: perspective(340px) scale(2.2) rotateY(540deg); animation-timing-function: cubic-bezier(.5, 0, .3, 1); }
  100% { transform: perspective(340px) scale(1) rotateY(0deg); }
}
@keyframes spark {
  0% { transform: rotate(var(--turn)) translateY(-30px) scale(0); opacity: 1; }
  100% { transform: rotate(var(--turn)) translateY(-84px) scale(2.4); opacity: 0; }
}
</style>
