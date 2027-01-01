<!-- app/components/AppBroke.vue -->
<!-- The usual money is gone: what it cost, said plainly, and a way to begin again. -->
<script setup lang="ts">
import { computed } from 'vue'
import { useSlotsStore } from '~/stores/slots'
import { formatCents } from '~/utils/format'
import { CHEAPEST_CENTS, midBonus } from '~/utils/nightOut'

const store = useSlotsStore()
const broke = computed(() => {
  if (store.phase !== 'playing' || store.night !== null || (store.spinning && store.demo === null) || store.bankrollCents >= CHEAPEST_CENTS) return false
  const def = store.currentDef
  const at = def === null ? undefined : store.machineStates[def.id] // yours, not a demonstration's
  return def === null || at === undefined || !midBonus(def, at, store.currentBet) // free games still to come
})
const cost = computed(() => store.stats.totalInCents - store.stats.totalOutCents)
</script>

<template>
  <section
    v-if="broke"
    class="broke"
    aria-labelledby="broke-h"
    data-test="broke"
  >
    <div>
      <h2 id="broke-h">
        That's all your money
      </h2>
      <p v-if="cost > 0">
        You bet {{ formatCents(store.stats.totalInCents) }} in all and got {{ formatCents(store.stats.totalOutCents) }} back. The {{ formatCents(cost) }} in between went to the house. Play long enough and this is how it ends for nearly everyone.
      </p>
      <p>
        It was only pretend, so you can start again with fresh money. Your postcards, passport and trophies stay.
      </p>
    </div>
    <AppStartOver big />
  </section>
</template>

<style scoped>
.broke { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 14px 28px; padding: 18px 24px; border: 3px solid #ffb24a; border-radius: 20px; background: #2b0f1ef2; color: #f7e3b5; font-size: 16px; line-height: 1.5; }
.broke > div { flex: 1 1 320px; }
h2 { font: 24px/1.15 Bungee, sans-serif; color: #fff; }
p { max-width: 62ch; margin-top: 6px; }
</style>
