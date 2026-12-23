<!-- app/components/cabinet/classic/StopReel.vue -->
<!-- A reel the player stops by hand. It follows a running position while it
     turns, and slides the last few stops when the machine slips it. -->
<script setup lang="ts">
import { computed } from 'vue'
import { artUri, range } from '~/components/cabinet/svg'
import { CLASSIC_DEFS } from './art'

const props = defineProps<{
  reel: number
  strip: string[]
  /** position of the top row, in stops; may be a fraction, and up to 4 past the end */
  stand: number
  turning: boolean
  cellPx: number
  art: Record<string, string>
  hits: Set<string>
  /** what the three rows show, for screen readers */
  labels: string[]
  demo: { row: number, symbol: string } | null
}>()
/** One lap, plus the rows and slip that can hang past its end. */
const cells = computed(() => range(props.strip.length + 7).map(i => props.strip[i % props.strip.length]!))
const images = computed(() => Object.fromEntries(Object.entries(props.art).map(([id, body]) =>
  [id, artUri(CLASSIC_DEFS, `<g transform="translate(50 50) scale(.86) translate(-50 -50)">${body}</g>`).replace('viewBox="-8 -8 116 116"', 'viewBox="-20 -8 140 116"').replace('width="400"', 'width="483"')])))
const top = computed(() => Math.round(props.stand))
const at = (i: number): string => `${props.reel}:${i - top.value}`
const symbolAt = (s: string, i: number): string => props.demo !== null && i - top.value === props.demo.row ? props.demo.symbol : s
</script>

<template>
  <div class="st">
    <ul class="sr-only">
      <li
        v-for="(l, row) in turning ? [] : labels"
        :key="row"
      >
        {{ l }}
      </li>
    </ul>
    <div
      class="st-strip"
      :class="{ 'is-turning': turning, 'has-hits': !turning && hits.size > 0 }"
      :style="{ transform: `translateY(${-stand * cellPx}px)` }"
      aria-hidden="true"
    >
      <div
        v-for="(s, i) in cells"
        :key="i"
        :class="{ 'is-hit': !turning && hits.has(at(i)) }"
        :style="{ height: `${cellPx}px` }"
      >
        <img
          :src="images[symbolAt(s, i)]"
          alt=""
        >
      </div>
    </div>
  </div>
</template>

<style scoped>
.st-strip > div { position: relative; }
.st-strip img { position: absolute; left: 50%; top: 0; height: 100%; width: auto; max-width: none; transform: translateX(-50%); }
.st-strip.is-turning { filter: blur(1.5px); }
.has-hits > div:not(.is-hit) { opacity: .4; }
.has-hits .is-hit { filter: drop-shadow(0 0 9px var(--logo-glow)); }
@media (prefers-reduced-motion: no-preference) {
  /* the slip, after the last button */
  .st-strip:not(.is-turning) { transition: transform .26s cubic-bezier(.2, .8, .3, 1.1); }
}
</style>
