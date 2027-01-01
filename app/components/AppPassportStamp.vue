<!-- A passport stamp. Point at it and it turns over; click it and you're at that machine. -->
<script setup lang="ts">
import { sfxClick, sfxStamp, unlockAudio } from '~/utils/audio'

const props = defineProps<{ name: string, era: string, stamped: boolean, art?: string }>()
function thump(): void {
  unlockAudio()
  if (props.stamped) sfxStamp()
  else sfxClick()
}
</script>

<template>
  <button
    type="button"
    class="stamp"
    :class="{ 'is-inked': stamped }"
    :aria-label="`${name}: ${stamped ? `stamped, ${era}. Go to the machine` : 'not stamped yet. Play me'}`"
    data-test="stamp-go"
    @click="thump"
  >
    <span class="disc">
      <span class="face">
        <img
          v-if="stamped && art"
          :src="art"
          alt=""
        >
      </span>
      <span class="face back">{{ stamped ? era : 'Play me' }}</span>
    </span>
  </button>
</template>

<style scoped>
.stamp { display: block; width: 84px; height: 84px; cursor: pointer; }
/* the name under it is part of the button */
.stamp::after { content: ''; position: absolute; inset: -4px; border-radius: 14px; }
.stamp:focus-visible { outline: none; }
.stamp:focus-visible::after { outline: 3px solid #2c2140; }
.disc { position: relative; display: block; width: 100%; height: 100%; transform: rotate(var(--tilt)); transform-style: preserve-3d; }
.face { position: absolute; inset: 0; display: grid; place-items: center; border: 2px dashed #6b5c74; border-radius: 50%; backface-visibility: hidden; }
.is-inked .face { border: 5px double var(--ink); }
.back { transform: rotateY(180deg); background: #2c2140; color: #f3e6c4; font: 12px/1.1 Bungee, sans-serif; text-transform: uppercase; }
.is-inked .back { background: var(--ink); }
.face img { width: 60px; height: 60px; }
.stamp:focus-visible .disc { transform: perspective(500px) rotateY(180deg); }
/* a phone keeps "hover" after a tap, so only for a real pointer */
@media (hover: hover) {
  .stamp:hover .disc { transform: perspective(500px) scale(1.08) rotateY(180deg); }
}
@media (prefers-reduced-motion: no-preference) {
  .disc { transition: transform .45s cubic-bezier(.3, 0, .2, 1); }
}
</style>
