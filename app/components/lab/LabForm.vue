<!-- app/components/lab/LabForm.vue -->
<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import type { MachineDef } from '~/engine'
import { FLOOR } from '~/machines'
import type { SimRunParams } from '~/composables/useSimWorker'
import { cryptoSeed } from '~/engine/rng'
import { requiredBet } from '~/utils/floorIntel'
import { MAX_SESSIONS, MAX_SPIN_CAP, clampInt, headlineBet, loadLabConfig, saveLabConfig } from '~/utils/labConfig'

defineProps<{ running: boolean }>()
const emit = defineEmits<{
  /** the second one is the machine to compare with, when there is one */
  run: [SimRunParams, SimRunParams | null]
  change: [SimRunParams, SimRunParams | null]
}>()

const saved = loadLabConfig()
const machineId = ref(saved.machineId)
const def = computed(() => FLOOR.find(m => m.id === machineId.value)!)
const bankrollDollars = ref(saved.bankrollDollars)
const bet = ref(saved.bet)
const spinCap = ref(saved.spinCap)
const sessions = ref(saved.sessions)
const compareId = ref(saved.compareId)
const compareBet = ref(saved.compareBet)
const rival = computed(() => FLOOR.find(m => m.id === compareId.value) ?? null)

// Machines that take exactly one bet (fixed-bet video, pachislo, the flat-bet
// cascade) lock the field to it; the engine rejects anything else.
const lockedBet = computed(() => requiredBet(def.value))
const rivalLockedBet = computed(() => rival.value === null ? null : requiredBet(rival.value))
function legalBet(machine: MachineDef, raw: number): number {
  return requiredBet(machine) ?? clampInt(raw, machine.maxCoins)
}

// A new machine starts at its headline bet: the required one, else max coins.
watch(machineId, () => {
  bet.value = headlineBet(def.value)
  if (compareId.value === machineId.value) compareId.value = '' // nothing to compare it with
})
watch(compareId, () => {
  if (rival.value !== null) compareBet.value = headlineBet(rival.value)
})

const warn = computed(() => sessions.value > 50_000)

const cap = computed(() => clampInt(spinCap.value, MAX_SPIN_CAP))
const runs = computed(() => clampInt(sessions.value, MAX_SESSIONS))
const whole = (n: number): string => n.toLocaleString('en-US')

function paramsFor(machine: MachineDef, coins: number): SimRunParams {
  const startCredits = Math.max(1, Math.round((bankrollDollars.value * 100) / machine.denominationCents))
  return {
    machineId: machine.id,
    startCredits,
    bet: legalBet(machine, coins),
    spinCap: cap.value,
    progressiveMode: 'static',
    sessions: runs.value,
    seed: 1
  }
}
const firstParams = (): SimRunParams => paramsFor(def.value, bet.value)
const secondParams = (): SimRunParams | null => rival.value === null ? null : paramsFor(rival.value, compareBet.value)

function emitRun(): void {
  // fresh luck every time: the same settings are a new experiment, not a replay
  const second = secondParams()
  emit('run', { ...firstParams(), seed: cryptoSeed() }, second && { ...second, seed: cryptoSeed() })
}

// The live math panel updates as the form is edited, before any run.
watch([machineId, bankrollDollars, bet, spinCap, sessions, compareId, compareBet], () => {
  emit('change', firstParams(), secondParams())
  saveLabConfig({
    machineId: machineId.value,
    bankrollDollars: bankrollDollars.value,
    bet: legalBet(def.value, bet.value),
    spinCap: cap.value,
    sessions: runs.value,
    compareId: compareId.value,
    compareBet: rival.value === null ? 1 : legalBet(rival.value, compareBet.value)
  })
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
      Spin cap per session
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
    <label
      for="lab-compare"
      class="text-xs text-neutral-400"
      :class="rival === null ? 'col-span-2' : ''"
    >
      Compare with
      <select
        id="lab-compare"
        v-model="compareId"
        data-test="compare"
        name="compare"
        class="mt-1 block w-full bg-neutral-900 border border-neutral-700 rounded px-2 py-1 text-sm text-neutral-200"
      >
        <option value="">
          No second machine
        </option>
        <option
          v-for="m in FLOOR.filter(x => x.id !== machineId)"
          :key="m.id"
          :value="m.id"
        >
          {{ m.name }}
        </option>
      </select>
    </label>
    <label
      v-if="rival !== null"
      for="lab-compare-bet"
      class="text-xs text-neutral-400"
    >
      Its bet (coins){{ rivalLockedBet !== null ? ' · fixed' : '' }}
      <input
        id="lab-compare-bet"
        v-model.number="compareBet"
        data-test="compare-bet"
        name="compare-bet"
        type="number"
        min="1"
        :max="rival.maxCoins"
        :disabled="rivalLockedBet !== null"
        :title="rivalLockedBet !== null ? `This machine only takes its full ${rivalLockedBet}-coin bet` : undefined"
        class="mt-1 block w-full bg-neutral-900 border border-neutral-700 rounded px-2 py-1 text-sm font-mono text-neutral-200 disabled:opacity-60 disabled:cursor-not-allowed"
      >
    </label>
    <p
      data-test="lab-cap-help"
      class="col-span-2 sm:col-span-5 text-xs text-neutral-400"
    >
      A session is one visitor with their own bankroll. They stop when the money runs out or at
      the spin cap, whichever comes first. This run:
      {{ whole(runs) }} {{ runs === 1 ? 'session' : 'sessions' }} × up to {{ whole(cap) }}
      {{ cap === 1 ? 'spin' : 'spins' }} = at most {{ whole(runs * cap) }} spins{{ rival === null ? '.' : ' on each machine, with the same bankroll on both.' }}
    </p>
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
