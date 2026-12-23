<!-- app/components/cabinet/OrbBoard.vue -->
<!-- The locked orbs of a hold & spin bonus, each over the very box it landed in.
     Sits on top of the reels, which keep turning in the open boxes. -->
<script setup lang="ts">
import { computed } from 'vue'
import type { LockedCell } from '~/engine'
import { formatCredits } from '~/utils/format'
import type { Board } from '~/utils/orbBoard'

const props = defineProps<{
  board: Board
  spinning: boolean
  art: { credit: string, mult: string }
  orbName: string
}>()
const boxes = computed(() => props.board.map((cell, i) => ({ i, cell, reel: Math.floor(i / 3), row: i % 3 })))
const textOf = (c: LockedCell): string => 'mult' in c ? `×${c.mult}` : formatCredits(c.credits)
const jackpot = (c: LockedCell): string | undefined => 'mult' in c ? undefined : c.label
const nameOf = (c: LockedCell): string => 'mult' in c
  ? `${props.orbName}: multiplies by ${c.mult}`
  : `${props.orbName}: ${jackpot(c) ? `${jackpot(c)} jackpot, ` : ''}${formatCredits(c.credits)} credits`
</script>

<template>
  <div
    class="ob"
    data-test="orb-board"
  >
    <template
      v-for="b in boxes"
      :key="b.i"
    >
      <div
        v-if="b.cell"
        class="ob-box is-locked"
        :class="{ 'is-jackpot': jackpot(b.cell), 'is-long': textOf(b.cell).length > 4 }"
        :style="{ gridColumn: b.reel + 1, gridRow: b.row + 1 }"
        role="img"
        :aria-label="nameOf(b.cell)"
        :data-box="`${b.reel}:${b.row}`"
      >
        <!-- constant art strings from the machine's art.ts -->
        <!-- eslint-disable vue/no-v-html -->
        <svg
          viewBox="0 0 100 100"
          aria-hidden="true"
          v-html="'mult' in b.cell ? art.mult : art.credit"
        />
        <!-- eslint-enable vue/no-v-html -->
        <span><small v-if="jackpot(b.cell)">{{ jackpot(b.cell) }}</small><b>{{ textOf(b.cell) }}</b></span>
      </div>
      <div
        v-else-if="!spinning"
        class="ob-box is-open"
        :style="{ gridColumn: b.reel + 1, gridRow: b.row + 1 }"
      />
    </template>
  </div>
</template>

<style scoped>
.ob { position: absolute; inset: 0; z-index: 4; display: grid; grid-template: repeat(3, 157px) / repeat(5, 1fr); column-gap: 7px; }
.ob-box { position: relative; display: grid; place-items: center; }
.is-open { background: #04061ccc; box-shadow: inset 0 0 0 2px #ffffff1f; }
.is-locked { background: var(--orb-cell, #0a1030); box-shadow: inset 0 0 0 4px var(--orb-edge, #7fe8ff), inset 0 0 26px var(--orb-glow, #2a9dff); }
.is-jackpot { box-shadow: inset 0 0 0 5px #ffd84a, inset 0 0 30px #ffb020; }
.ob-box svg { position: absolute; width: 150px; height: 150px; overflow: visible; }
.ob-box span { position: relative; text-align: center; color: #fff; font: 38px/1 Bungee, sans-serif; -webkit-text-stroke: 7px #0a0626; paint-order: stroke fill; }
.is-long span { font-size: 31px; }
.ob-box b { display: block; font-weight: 400; }
.ob-box small { display: block; font-size: 21px; color: #ffe27a; text-transform: uppercase; }
@media (prefers-reduced-motion: no-preference) {
  .is-locked { animation: ob-land .45s cubic-bezier(.3, 1.6, .5, 1); }
}
@keyframes ob-land { from { transform: scale(1.5); opacity: 0; } to { transform: none; opacity: 1; } }
</style>
