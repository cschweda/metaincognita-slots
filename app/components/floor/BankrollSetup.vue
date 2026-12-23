<script setup lang="ts">
import { ref } from 'vue'
import { useSlotsStore } from '~/stores/slots'
import { formatCents } from '~/utils/format'

const store = useSlotsStore()
const hasSave = ref(false)
store.peekSavedSession() // boot-time gate: raises the storage-version notice
hasSave.value = store.hasResumableSession()

// The dialed-but-uncommitted bankroll lives in the store, not here: walking
// straight into a betting machine from the grid below opens the session at this
// same amount (store.enterMachine), so the slider can't be private to this card.
function start() {
  store.startSession(store.pendingBankrollCents)
}
function resume() {
  if (!store.resume()) hasSave.value = false
}
</script>

<template>
  <div class="cashier">
    <h2 class="cashier-title">
      Walk onto the floor
    </h2>
    <UFormField
      label="Bankroll"
      class="flex-1 min-w-[240px]"
      help="Play money. It stays play money."
    >
      <div class="flex items-center gap-4">
        <USlider
          v-model="store.pendingBankrollCents"
          :min="10_000"
          :max="1_000_000"
          :step="10_000"
          color="primary"
          class="flex-1"
        />
        <span class="text-emerald-400 font-mono text-lg min-w-[6rem] text-right">{{ formatCents(store.pendingBankrollCents) }}</span>
      </div>
    </UFormField>
    <div class="flex flex-wrap items-center gap-3">
      <UButton
        color="primary"
        size="lg"
        icon="i-lucide-coins"
        @click="start"
      >
        Start session
      </UButton>
      <UButton
        v-if="hasSave"
        color="neutral"
        variant="outline"
        size="lg"
        icon="i-lucide-history"
        @click="resume"
      >
        Resume saved session
      </UButton>
    </div>
  </div>
</template>

<style scoped>
.cashier { display: flex; flex-wrap: wrap; align-items: center; gap: 16px 28px; padding: 18px 26px; border: 4px solid #ffd24a; border-radius: 24px; background: linear-gradient(#0c4a3a, #04241e); box-shadow: 0 0 34px #1fe0a066; }
.cashier-title { font: 22px/1.1 Bungee, sans-serif; color: #ffe27a; max-width: 9em; }
</style>
