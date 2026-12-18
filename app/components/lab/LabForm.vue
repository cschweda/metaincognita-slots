<!-- app/components/lab/LabForm.vue -->
<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { FLOOR } from '~/machines'
import type { SimRunParams } from '~/composables/useSimWorker'
import { requiredBet } from '~/utils/floorIntel'

defineProps<{ running: boolean }>()
const emit = defineEmits<{ run: [SimRunParams], change: [SimRunParams] }>()

const machineId = ref(FLOOR[0]!.id)
const def = computed(() => FLOOR.find(m => m.id === machineId.value)!)
const bankrollDollars = ref(50)
const bet = ref(def.value.maxCoins)
const spinCap = ref(500)
const sessions = ref(10_000)

// Machines that take exactly one bet (fixed-bet video, pachislo, the flat-bet
// cascade) lock the field to it; the engine rejects anything else.
const lockedBet = computed(() => requiredBet(def.value))
function legalBet(raw: number): number {
  if (lockedBet.value !== null) return lockedBet.value
  const n = Number.isFinite(raw) ? Math.floor(raw) : 1
  return Math.min(Math.max(1, n), def.value.maxCoins)
}

// A new machine starts at its headline bet: the required one, else max coins.
watch(machineId, () => {
  bet.value = lockedBet.value ?? def.value.maxCoins
})

// Bounds keep a typo from allocating gigabytes in the worker.
const MAX_SPIN_CAP = 1_000_000
const MAX_SESSIONS = 1_000_000
const clampInt = (raw: number, max: number): number =>
  Math.min(Math.max(1, Number.isFinite(raw) ? Math.floor(raw) : 1), max)

const warn = computed(() => sessions.value > 50_000)

function currentParams(): SimRunParams {
  const startCredits = Math.max(1, Math.round((bankrollDollars.value * 100) / def.value.denominationCents))
  return {
    machineId: machineId.value,
    startCredits,
    bet: legalBet(bet.value),
    spinCap: clampInt(spinCap.value, MAX_SPIN_CAP),
    progressiveMode: 'static',
    sessions: clampInt(sessions.value, MAX_SESSIONS),
    seed: 1
  }
}

function emitRun(): void {
  emit('run', currentParams())
}

// The live math panel updates as the form is edited, before any run.
watch([machineId, bankrollDollars, bet, spinCap, sessions], () => {
  emit('change', currentParams())
}, { immediate: true })
</script>

<template>
  <div class="rounded-xl bg-neutral-900/70 border border-neutral-800 p-4 grid grid-cols-2 sm:grid-cols-5 gap-3 items-end">
    <label
      for="lab-machine"
      class="text-xs text-neutral-400 col-span-2 sm:col-span-1"
    >
      Machine
      <select
        id="lab-machine"
        v-model="machineId"
        data-test="machine"
        name="machine"
        class="mt-1 block w-full bg-neutral-900 border border-neutral-700 rounded px-2 py-1 text-sm text-neutral-200"
      >
        <option
          v-for="m in FLOOR"
          :key="m.id"
          :value="m.id"
        >
          {{ m.name }}
        </option>
      </select>
    </label>
    <label
      for="lab-bankroll"
      class="text-xs text-neutral-400"
    >
      Bankroll ($)
      <input
        id="lab-bankroll"
        v-model.number="bankrollDollars"
        data-test="bankroll"
        name="bankroll"
        type="number"
        min="1"
        class="mt-1 block w-full bg-neutral-900 border border-neutral-700 rounded px-2 py-1 text-sm font-mono text-neutral-200"
      >
    </label>
    <label
      for="lab-bet"
      class="text-xs text-neutral-400"
    >
      Bet (coins){{ lockedBet !== null ? ' · fixed' : '' }}
      <input
        id="lab-bet"
        v-model.number="bet"
        data-test="bet"
        name="bet"
        type="number"
        min="1"
        :max="def.maxCoins"
        :disabled="lockedBet !== null"
        :title="lockedBet !== null ? `This machine only takes its full ${lockedBet}-coin bet` : undefined"
        class="mt-1 block w-full bg-neutral-900 border border-neutral-700 rounded px-2 py-1 text-sm font-mono text-neutral-200 disabled:opacity-60 disabled:cursor-not-allowed"
      >
    </label>
    <label
      for="lab-cap"
      class="text-xs text-neutral-400"
    >
      Spin cap
      <input
        id="lab-cap"
        v-model.number="spinCap"
        data-test="cap"
        name="spin-cap"
        type="number"
        min="1"
        :max="MAX_SPIN_CAP"
        class="mt-1 block w-full bg-neutral-900 border border-neutral-700 rounded px-2 py-1 text-sm font-mono text-neutral-200"
      >
    </label>
    <label
      for="lab-sessions"
      class="text-xs text-neutral-400"
    >
      Sessions
      <input
        id="lab-sessions"
        v-model.number="sessions"
        data-test="sessions"
        name="sessions"
        type="number"
        min="1"
        :max="MAX_SESSIONS"
        class="mt-1 block w-full bg-neutral-900 border border-neutral-700 rounded px-2 py-1 text-sm font-mono text-neutral-200"
      >
    </label>
    <div class="col-span-2 sm:col-span-5 flex items-center gap-3">
      <UButton
        data-test="run"
        :disabled="running"
        @click="emitRun"
      >
        Run simulation
      </UButton>
      <span
        v-if="warn"
        class="text-xs text-amber-400"
      >Large run — this may take a while.</span>
    </div>
  </div>
</template>
