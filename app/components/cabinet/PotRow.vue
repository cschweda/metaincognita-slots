<!-- app/components/cabinet/PotRow.vue -->
<!-- The collection pots over the reels. They swell as coins drop in, exactly as
     the real machines' do. That is only a picture: the odds never change. -->
<script setup lang="ts">
import type { PotEffect } from '~/engine'
import { POT_TEXT } from '~/utils/potBonus'

defineProps<{
  effects: PotEffect[]
  levels: Record<PotEffect, number>
  boiled: readonly PotEffect[]
  art: (effect: PotEffect, level: number) => string
}>()
</script>

<template>
  <ul class="pr">
    <li
      v-for="e in effects"
      :key="e"
      :class="{ 'is-boiling': boiled.includes(e) }"
      :data-pot="e"
      :data-level="levels[e]"
    >
      <!-- constant art strings from the machine's art.ts -->
      <!-- eslint-disable vue/no-v-html -->
      <svg
        viewBox="0 -10 160 134"
        aria-hidden="true"
        v-html="art(e, boiled.includes(e) ? 5 : levels[e])"
      />
      <!-- eslint-enable vue/no-v-html -->
      <b>{{ POT_TEXT[e].sign }}</b>
      <span
        v-if="boiled.includes(e)"
        class="sr-only"
      >boiled over</span>
    </li>
  </ul>
</template>

<style scoped>
.pr { display: flex; justify-content: center; gap: 90px; }
.pr li { position: relative; width: 140px; height: 114px; text-align: center; }
.pr svg { width: 140px; height: 116px; overflow: visible; }
.pr b { position: absolute; left: -30px; right: -30px; bottom: 3px; font: 400 16px/1 Bungee, sans-serif; color: #fff; -webkit-text-stroke: 5px #1c0840; paint-order: stroke fill; }
.is-boiling svg { filter: drop-shadow(0 0 16px #fff6b0); }
@media (prefers-reduced-motion: no-preference) {
  .is-boiling svg { animation: pr-boil .4s ease-in-out infinite alternate; }
}
@keyframes pr-boil { from { transform: translateY(1px) rotate(-3deg); } to { transform: translateY(-7px) rotate(3deg); } }
</style>
