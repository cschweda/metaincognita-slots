<!-- app/components/lab/LabForm.vue -->
<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import type { MachineDef } from '~/engine'
import { FLOOR } from '~/machines'
import type { SimRunParams } from '~/composables/useSimWorker'
import { cryptoSeed } from '~/engine/rng'
import { requiredBet } from '~/utils/floorIntel'
import { MAX_SESSIONS, MAX_SPIN_CAP, clampInt, headlineBet, loadLabConfig, saveLabConfig } from '~/utils/labConfig'

defineProps<{ running: boolean, /** too many spins to play without asking */ big?: boolean }>()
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

const cap = computed(() => clampInt(spinCap.value, MAX_SPIN_CAP))
const runs = computed(() => clampInt(sessions.value, MAX_SESSIONS))
/** room for the number being typed */
const wide = (n: unknown): { width: string } => ({ width: `${Math.max(2, String(n).length) + 3.2}ch` })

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
  <div class="ask">
    <p>
      Send <input
        id="lab-sessions"
        v-model.number="sessions"
        data-test="sessions"
        name="sessions"
        type="number"
        min="1"
        :max="MAX_SESSIONS"
        :style="wide(sessions)"
        aria-label="How many people"
      >
      {{ runs === 1 ? 'person' : 'people' }} to <select
        id="lab-machine"
        v-model="machineId"
        data-test="machine"
        name="machine"
        aria-label="Machine"
      >
        <option
          v-for="m in FLOOR"
          :key="m.id"
          :value="m.id"
        >
          {{ m.name }}
        </option>
      </select>
      with <span class="money">$<input
        id="lab-bankroll"
        v-model.number="bankrollDollars"
        data-test="bankroll"
        name="bankroll"
        type="number"
        min="1"
        :style="wide(bankrollDollars)"
        aria-label="Dollars each"
      ></span> each
      for up to <input
        id="lab-cap"
        v-model.number="spinCap"
        data-test="cap"
        name="spin-cap"
        type="number"
        min="1"
        :max="MAX_SPIN_CAP"
        :style="wide(spinCap)"
        aria-label="Most spins each"
      > spins{{ lockedBet === null ? ', betting' : '.' }}
      <template v-if="lockedBet === null">
        <input
          id="lab-bet"
          v-model.number="bet"
          data-test="bet"
          name="bet"
          type="number"
          min="1"
          :max="def.maxCoins"
          :style="wide(bet)"
          aria-label="Coins a spin"
        > {{ bet === 1 ? 'coin' : 'coins' }} a spin.
      </template>
      Beside them, <select
        id="lab-compare"
        v-model="compareId"
        data-test="compare"
        name="compare"
        aria-label="Second machine"
      >
        <option value="">
          nobody else
        </option><option
          v-for="m in FLOOR.filter(x => x.id !== machineId)"
          :key="m.id"
          :value="m.id"
        >
          {{ m.name }}
        </option>
      </select>{{ rival !== null && rivalLockedBet === null ? ', betting' : '.' }}
      <template v-if="rival !== null && rivalLockedBet === null">
        <input
          id="lab-compare-bet"
          v-model.number="compareBet"
          data-test="compare-bet"
          name="compare-bet"
          type="number"
          min="1"
          :max="rival.maxCoins"
          :style="wide(compareBet)"
          aria-label="Coins a spin on the second machine"
        > {{ compareBet === 1 ? 'coin' : 'coins' }} a spin.
      </template>
    </p>
    <button
      type="button"
      data-test="run"
      :disabled="running"
      @click="emitRun"
    >
      {{ big ? 'Send them in' : 'Send different people' }}
    </button>
    <span
      v-if="big"
      data-test="lab-big"
    >That’s a lot of spins, so it may take a while.</span>
  </div>
</template>

<style scoped>
.ask { display: flex; flex-wrap: wrap; align-items: center; gap: 14px 18px; }
p { flex-basis: 100%; font: 400 clamp(21px, 2.7vw, 30px)/56px var(--font-sign); }
input, select { min-height: 44px; max-width: 100%; padding: 0 14px; border-radius: 22px; background: #ffc93c; color: #2a1500; font: 700 17px/1 system-ui, sans-serif; vertical-align: middle; text-align: center; }
input { appearance: textfield; }
input::-webkit-inner-spin-button { display: none; }
select { appearance: none; padding-right: 36px; text-align: left; background: #ffc93c url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 12 8'%3E%3Cpath d='M1 1l5 5 5-5' fill='none' stroke='%232a1500' stroke-width='2'/%3E%3C/svg%3E") right 14px center/12px no-repeat; }
.money { white-space: nowrap; }
button { min-height: 46px; padding: 0 24px; border-radius: 23px; background: #f9ecd2; color: #0d3b37; font-weight: 700; font-size: 16px; cursor: pointer; }
button:disabled { opacity: .6; cursor: default; }
:focus-visible { outline: 3px solid #fff; outline-offset: 2px; }
</style>
