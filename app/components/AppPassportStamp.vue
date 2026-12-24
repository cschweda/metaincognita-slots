<!-- A passport stamp you can click: it lifts off the page, turns over, and slams back down. -->
<script setup lang="ts">
import { ref } from 'vue'
import { reducedMotion, sfxClick, sfxStamp, sfxWhirr } from '~/utils/audio'

const props = defineProps<{ name: string, era: string, stamped: boolean, art?: string }>()
/** When it hits the page, in seconds. Matches the keyframes below. */
const LANDS = 2.64
const moving = ref(false)
function flip(): void {
  if (moving.value) return
  moving.value = true
  if (!props.stamped) return sfxClick()
  if (reducedMotion()) return sfxStamp()
  sfxWhirr()
  sfxStamp(LANDS)
}
</script>

<template>
  <button
    type="button"
    class="stamp"
    :class="{ 'is-moving': moving, 'is-inked': stamped }"
    :aria-label="stamped ? `Flip the ${name} stamp: ${era} machine` : `Not yet stamped: flip the empty ${name} stamp`"
    data-test="stamp-flip"
    @click="flip"
  >
    <span
      class="disc"
      @animationend.self="moving = false"
      @animationcancel.self="moving = false"
    >
      <span class="face">
        <img
          v-if="stamped && art"
          :src="art"
          alt=""
        >
      </span>
      <span class="face back">{{ stamped ? era : 'Not yet stamped' }}</span>
    </span>
    <template v-if="moving && stamped">
      <i class="ring" />
      <i
        v-for="n in 10"
        :key="n"
        class="drop"
        :style="{ '--turn': `${n * 36 + (n % 3) * 9}deg`, '--far': `${-58 - (n % 4) * 9}px` }"
      />
    </template>
  </button>
</template>

<style scoped>
.stamp { display: block; width: 84px; height: 84px; cursor: pointer; }
/* the name under it is part of the button */
.stamp::after { content: ''; position: absolute; inset: -4px; border-radius: 14px; }
.stamp:focus-visible { outline: none; }
.stamp:focus-visible::after { outline: 3px solid #2c2140; }
.is-moving { position: relative; z-index: 2; }
.disc { position: relative; display: block; width: 100%; height: 100%; transform: rotate(var(--tilt)); transform-style: preserve-3d; }
.face { position: absolute; inset: 0; display: grid; place-items: center; border: 2px dashed #6b5c74; border-radius: 50%; backface-visibility: hidden; }
.is-inked .face { border: 5px double var(--ink); }
.is-moving .face { background: #f3e6c4; }
.back { transform: rotateY(180deg); color: #5d4f66; font: 12px/1.1 Bungee, sans-serif; text-transform: uppercase; }
.is-inked .back { color: #f3e6c4; }
.is-inked.is-moving .back { background: var(--ink); }
.face img { width: 60px; height: 60px; }
.ring, .drop { position: absolute; top: 50%; left: 50%; border-radius: 50%; opacity: 0; }
.ring { width: 84px; height: 84px; margin: -42px; border: 5px solid var(--ink); }
.drop { width: 9px; height: 9px; margin: -4.5px; background: var(--ink); }
.is-moving .disc { animation: turn-over 2s step-end; }
@keyframes turn-over { 0%, 99% { transform: rotate(var(--tilt)) rotateY(180deg); } 100% { transform: rotate(var(--tilt)); } }
@media (prefers-reduced-motion: no-preference) {
  .disc { transition: transform .2s; }
  .stamp:hover:not(.is-moving) .disc { transform: rotate(var(--tilt)) scale(1.08); }
  .is-moving .disc { animation: lift-and-slam 3s; }
  .ring { animation: ring .36s 2.64s ease-out; }
  .drop { animation: splash .36s 2.64s ease-out; }
}
@keyframes lift-and-slam {
  0% { transform: rotate(var(--tilt)) perspective(500px) scale(1) rotateY(0deg); animation-timing-function: cubic-bezier(.3, 0, .2, 1); }
  36%, 56% { transform: rotate(0deg) perspective(500px) scale(1.6) rotateY(540deg); animation-timing-function: cubic-bezier(.5, 0, .3, 1); }
  80% { transform: rotate(var(--tilt)) perspective(500px) scale(1.7) rotateY(0deg); animation-timing-function: ease-in; }
  88% { transform: rotate(var(--tilt)) perspective(500px) scale(.88) rotateY(0deg); }
  94% { transform: rotate(var(--tilt)) perspective(500px) scale(1.05) rotateY(0deg); }
  100% { transform: rotate(var(--tilt)) perspective(500px) scale(1) rotateY(0deg); }
}
@keyframes ring { 0% { transform: scale(.9); opacity: .9; } 100% { transform: scale(1.6); opacity: 0; } }
@keyframes splash {
  0% { transform: rotate(var(--turn)) translateY(-38px); opacity: 1; }
  100% { transform: rotate(var(--turn)) translateY(var(--far)) scale(.4); opacity: 0; }
}
</style>
