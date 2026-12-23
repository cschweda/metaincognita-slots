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
  rows?: number
}>()
const rows = computed(() => props.rows ?? 3)
const boxes = computed(() => props.board.map((cell, i) => ({ i, cell, reel: Math.floor(i / rows.value), row: i % rows.value })))
const textOf = (c: LockedCell): string => 'mult' in c ? `×${c.mult}` : formatCredits(c.credits)
const jackpot = (c: LockedCell): string | undefined => 'mult' in c ? undefined : c.label
const nameOf = (c: LockedCell): string => 'mult' in c
  ? `${props.orbName}: multiplies by ${c.mult}`
  : `${props.orbName}: ${jackpot(c) ? `${jackpot(c)} jackpot, ` : ''}${formatCredits(c.credits)} credits`
</script>

<template>
  <div
    class="ob"
    :class="{ 'is-tall': rows > 3 }"
    :style="{ gridTemplateRows: `repeat(${rows}, ${471 / rows}px)` }"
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
        v-else-if="!spinning || rows > 3"
        class="ob-box is-open"
        :class="{ 'is-rolling': spinning }"
        :style="{ gridColumn: b.reel + 1, gridRow: b.row + 1 }"
      />
    </template>
  </div>
</template>

<style scoped>
.ob { position: absolute; inset: 0; z-index: 4; display: grid; grid-template-columns: repeat(5, 1fr); column-gap: 7px; }
.ob-box { position: relative; display: grid; place-items: center; }
.is-open { background: #04061ccc; box-shadow: inset 0 0 0 2px #ffffff1f; }
.is-locked { background: var(--orb-cell, #0a1030); box-shadow: inset 0 0 0 4px var(--orb-edge, #7fe8ff), inset 0 0 26px var(--orb-glow, #2a9dff); }
.is-jackpot { box-shadow: inset 0 0 0 5px #ffd84a, inset 0 0 30px #ffb020; }
.ob-box svg { position: absolute; width: 150px; height: 150px; overflow: visible; }
.ob-box span { position: relative; text-align: center; color: #fff; font: 38px/1 Bungee, sans-serif; -webkit-text-stroke: 7px #0a0626; paint-order: stroke fill; }
.is-long span { font-size: 31px; }
.ob-box b { display: block; font-weight: 400; }
.ob-box small { display: block; font-size: 21px; color: #ffe27a; text-transform: uppercase; }
/* a taller board hides the three-row reels, so its open boxes show they are in play */
.is-tall .is-open { background: #10062a; }
.is-tall .ob-box svg { width: 112px; height: 112px; }
.is-tall .ob-box span { font-size: 30px; }
@media (prefers-reduced-motion: no-preference) {
  .is-tall .is-rolling { background: radial-gradient(ellipse 34px 46px at 50% 50%, var(--orb-glow, #2a9dff) 60%, #ffd84a 64% 84%, #0000 90%) 0 0 / 100% 118px #10062a; animation: ob-roll .22s linear infinite; }
  .is-locked { animation: ob-land .45s cubic-bezier(.3, 1.6, .5, 1); }
}
@keyframes ob-roll { to { background-position-y: 118px; } }
@keyframes ob-land { from { transform: scale(1.5); opacity: 0; } to { transform: none; opacity: 1; } }
</style>
