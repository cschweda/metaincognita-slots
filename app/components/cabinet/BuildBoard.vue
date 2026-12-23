<!-- app/components/cabinet/BuildBoard.vue -->
<!-- The street of the building bonus: 15 lots over the 15 boxes. Hammers swing over
     every lot that can still grow while a try is running. -->
<script setup lang="ts">
import { computed } from 'vue'
import type { VideoMachineDef } from '~/engine'
import type { Street } from '~/composables/useOrbBoard'
import { formatCredits } from '~/utils/format'

const props = defineProps<{
  street: Street
  def: VideoMachineDef
  spinning: boolean
  art: Record<string, string>
}>()
const lots = computed(() => props.street.levels.map((level, i) => {
  const cfg = props.def.buildBonus!
  const symbol = level === 0 ? cfg.emptySymbol : cfg.buildings[level - 1]!.symbol
  const prize = props.street.prizes?.[i] ?? 0
  const name = props.def.symbols[symbol]!.label
  return { i, level, symbol, prize, label: prize > 0 ? `${name}: ${formatCredits(prize)} credits` : name }
}))
</script>

<template>
  <div
    class="bb"
    data-test="build-board"
  >
    <div
      v-for="lot in lots"
      :key="lot.i"
      class="bb-lot"
      :class="[`is-${lot.level}`, { 'is-working': spinning && lot.level < 3, 'is-open': lot.prize > 0 }]"
      :style="{ gridColumn: Math.floor(lot.i / 3) + 1, gridRow: lot.i % 3 + 1 }"
      role="img"
      :aria-label="lot.label"
      :data-lot="lot.i"
    >
      <!-- constant art strings from the machine's art.ts -->
      <!-- eslint-disable vue/no-v-html -->
      <svg
        :key="lot.level"
        class="bb-building"
        viewBox="0 0 100 100"
        aria-hidden="true"
        v-html="art[lot.symbol]"
      />
      <svg
        v-if="spinning && lot.level < 3"
        class="bb-hammer"
        viewBox="0 0 100 100"
        aria-hidden="true"
        :style="{ animationDelay: `${-(lot.i * 7 % 11) * 40}ms` }"
        v-html="art[def.buildBonus!.symbol]"
      />
      <!-- eslint-enable vue/no-v-html -->
      <b v-if="lot.prize > 0">{{ formatCredits(lot.prize) }}</b>
    </div>
  </div>
</template>

<style scoped>
.bb { position: absolute; inset: 0; z-index: 4; display: grid; grid-template: repeat(3, 157px) / repeat(5, 1fr); column-gap: 7px; }
.bb-lot { position: relative; display: grid; place-items: center; overflow: hidden; background: linear-gradient(#6fcfff 0 62%, #5fe0a8 62%); box-shadow: inset 0 0 0 3px #ffffff99; }
.bb-lot.is-1 { background: linear-gradient(#ffd6f0 0 62%, #5fe0a8 62%); }
.bb-lot.is-2 { background: linear-gradient(#b48aff 0 62%, #5fe0a8 62%); }
.bb-lot.is-3 { background: linear-gradient(#ffcf3a, #ff8a3a 62%, #5fe0a8 62%); box-shadow: inset 0 0 0 5px #fff6b0, inset 0 0 26px #fff6b0; }
.bb-building { width: 138px; height: 138px; overflow: visible; }
.bb-hammer { position: absolute; width: 76px; height: 76px; right: 6px; top: 4px; overflow: visible; transform-origin: 50% 90%; }
.is-open .bb-building { opacity: .5; }
.bb-lot b { position: absolute; font: 400 40px/1 Bungee, sans-serif; color: #fff; -webkit-text-stroke: 8px #6a0040; paint-order: stroke fill; }
@media (prefers-reduced-motion: no-preference) {
  .bb-building { animation: bb-rise .5s cubic-bezier(.3, 1.6, .5, 1); }
  .bb-hammer { animation: bb-swing .44s ease-in-out infinite alternate; }
  .bb-lot b { animation: bb-rise .5s cubic-bezier(.3, 1.6, .5, 1); }
}
@keyframes bb-rise { from { transform: translateY(60px) scale(.3); } to { transform: none; } }
@keyframes bb-swing { from { transform: rotate(-34deg); } to { transform: rotate(26deg); } }
</style>
