<!-- app/components/cabinet/CabinetReel.vue -->
<!-- One reel drawn with a machine's own art. The cabinet styles the backdrop. -->
<script setup lang="ts">
const props = defineProps<{
  reel: number
  strip: string[]
  cellPx: number
  offsetY: number
  blur: number
  durationMs: number
  /** the others have landed, and this one can still win something big */
  hot?: boolean
  /** winning cells as `${reel}:${row}`, only once every reel has landed */
  hits: Set<string>
  art: Record<string, string>
  labelFor: (sym: string) => string
}>()
const isHit = (row: number): boolean => props.hits.has(`${props.reel}:${row}`)
</script>

<template>
  <div
    class="cr"
    :class="{ 'is-hot': hot }"
  >
    <div
      :style="{
        transform: `translateY(${offsetY}px)`,
        filter: blur > 0 ? `blur(${blur}px)` : 'none',
        transition: durationMs > 0 ? `transform ${durationMs}ms cubic-bezier(.2,.75,.25,1.03), filter ${durationMs * 0.5}ms ease-out` : 'none'
      }"
    >
      <div
        v-for="(cell, idx) in strip"
        :key="idx"
        class="cr-cell"
        :class="{ 'is-hit': isHit(idx), 'is-dim': hits.size > 0 && !isHit(idx) }"
        :style="{ height: `${cellPx}px` }"
        role="img"
        :aria-label="labelFor(cell)"
      >
        <!-- constant art strings from the machine's art.ts -->
        <!-- eslint-disable vue/no-v-html -->
        <svg
          viewBox="0 0 100 100"
          :width="cellPx"
          :height="cellPx"
          aria-hidden="true"
          v-html="art[cell] ?? ''"
        />
        <!-- eslint-enable vue/no-v-html -->
      </div>
    </div>
  </div>
</template>

<style scoped>
.cr { position: relative; flex: 1; overflow: hidden; }
.is-hot::after { content: ''; position: absolute; inset: 0; z-index: 3; pointer-events: none; box-shadow: inset 0 0 0 5px #ffd23f, inset 0 0 34px #ffb300cc; }
.cr-cell { display: grid; place-items: center; position: relative; transition: filter .2s; border-bottom: 2px solid rgba(255, 255, 255, .18); }
.cr-cell svg { overflow: visible; }
.is-dim { filter: brightness(.38) saturate(.6); }
.is-hit { z-index: 2; }
.is-hit svg { filter: drop-shadow(0 0 12px #fff59a); }
@media (prefers-reduced-motion: no-preference) {
  .is-hot::after { animation: cr-hot .5s ease-in-out infinite alternate; }
  .is-hit svg { animation: cr-pop .7s ease-in-out infinite alternate; }
}
@keyframes cr-hot { from { opacity: .55; } }
@keyframes cr-pop { from { transform: scale(.96) rotate(-2deg); } to { transform: scale(1.12) rotate(2deg); } }
</style>
