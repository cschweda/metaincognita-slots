<!-- app/components/cabinet/classic/StepperCabinet.vue -->
<!-- Diamond Doubler and Sevens Ablaze: three reels, one line, and the 1990s
     trick of picking from hidden stops, said out loud. Display only: the store
     and engine decide everything. -->
<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import CabinetDeck from '~/components/cabinet/CabinetDeck.vue'
import CabinetReel from '~/components/cabinet/CabinetReel.vue'
import { useHeldOutcome } from '~/composables/useHeldOutcome'
import { usePayDemo } from '~/composables/usePayDemo'
import { useReelSpin } from '~/composables/useReelSpin'
import { useReelSymbols } from '~/composables/useReelSymbols'
import { useSpinControls } from '~/composables/useSpinControls'
import type { StepperMachineDef } from '~/engine'
import { useSlotsStore } from '~/stores/slots'
import { cabinetMessage } from '~/utils/cabinetMessage'
import { formatCredits } from '~/utils/format'
import { howItPays } from '~/utils/howItPays'
import { summariseWins } from '~/utils/winLines'
import ClassicShell from './ClassicShell.vue'
import { CLASSIC_THEMES } from './theme'

const CELL = 130
const REELS = 3
const store = useSlotsStore()
const def = computed(() => store.currentDef as StepperMachineDef | null)
const theme = CLASSIC_THEMES[store.currentMachineId ?? ''] ?? CLASSIC_THEMES['diamond-doubler']!
const { labelFor } = useReelSymbols(def)
const { canSpin, stuck } = useSpinControls()
const { strips, offsetY, blur, durationMs, revealed, hot } = useReelSpin({
  reelCount: () => REELS,
  visibleRows: 3,
  grid: () => {
    const out = store.lastOutcome
    if (out !== null && out.machineId === def.value?.id) return out.grid
    return def.value?.physicalStrips.map(s => [s.at(-1)!, s[0]!, s[1]!]) ?? []
  },
  filler: () => Object.keys(def.value?.symbols ?? {}),
  stride: CELL,
  direction: 'down'
})
const held = useHeldOutcome()
const wins = computed(() =>
  def.value !== null && !store.spinning && revealed.value >= REELS ? summariseWins(def.value, held.value) : [])

const { step: demoStep, toggle: toggleDemo } = usePayDemo(() => theme.demo.length)
const how = computed(() => demoStep.value === null || def.value === null ? null : howItPays(def.value)?.sentence ?? null)
const shownStrips = computed(() => {
  const line = demoStep.value === null ? null : theme.demo[demoStep.value]!
  return line === null ? strips.value : strips.value.map((s, r) => s.map((was, row) => row === 1 ? line[r]! : was))
})
const hits = computed(() => {
  if (demoStep.value !== null) {
    const line = theme.demo[demoStep.value]!
    return new Set(line.flatMap((s, r) => line.includes('BL') && s !== 'CH' ? [] : [`${r}:1`]))
  }
  return new Set(wins.value.flatMap(w => w.cells.map(c => `${c.reel}:${c.row}`)))
})

const message = computed(() => {
  if (store.spinning) return 'Good luck…'
  if (demoStep.value !== null) return 'Just an example, not a spin'
  let text = held.value === null ? '' : cabinetMessage(held.value)
  if (held.value !== null && held.value.progressiveEvents.length > 0) text = `The jackpot! ${text}`
  if (!canSpin.value) return `${text} ${stuck.value}`.trim()
  return text || 'Press SPIN or the space bar'
})
const winNames = computed(() =>
  demoStep.value === null ? wins.value.map(w => `${w.count} ${w.count === 1 ? w.symbolName : w.pluralName}`).join(' · ') : '')
const paid = computed(() => store.spinning ? '…' : formatCredits(held.value?.totalPayout ?? 0))

/** The jackpot waits for the reels, or its reset would give a win away. */
const jackpot = ref<number | null>(null)
watch(() => [store.spinning, store.currentState?.progressive] as const, ([spinning, prog]) => {
  if (!spinning || jackpot.value === null) jackpot.value = prog?.kind === 'percent' ? Math.floor(prog.value) : null
}, { immediate: true, deep: true })

const top = computed(() => {
  const d = def.value
  const entry = d?.paytable.find(e => e.id === d.topAwardEntryId)
  if (!d || entry === undefined) return { name: '', pay: 0, odds: 0, hidden: 0, stops: 0 }
  const symbol = entry.kind === 'allSame' ? entry.symbol : d.wildSymbol!
  const chance = d.virtualMaps.reduce((p, map, r) => p * map.filter(i => d.physicalStrips[r]![i] === symbol).length / map.length, 1)
  return { name: d.symbols[symbol]!.label, pay: entry.pay, odds: Math.round(1 / chance), hidden: d.virtualMaps[0]!.length, stops: d.physicalStrips[0]!.length }
})
const atMax = computed(() => store.currentBet === def.value?.maxCoins)
</script>

<template>
  <ClassicShell
    v-if="def"
    :name="def.name"
    :theme="theme"
    :spinning="store.spinning"
    :result="held"
    :compact-height="800"
    :how="how"
  >
    <template #signs>
      <template v-if="jackpot !== null">
        <div
          class="cl-sign"
          :class="{ 'is-lit': !atMax }"
        >
          <small>3 {{ top.name }}s, 1 coin</small>
          <b>{{ formatCredits(top.pay) }}</b>
        </div>
        <div
          class="cl-sign"
          :class="{ 'is-lit': atMax }"
          data-test="jackpot"
        >
          <small>Jackpot, {{ atMax ? `on with ${def.maxCoins} coins` : `needs ${def.maxCoins} coins` }}</small>
          <b>{{ formatCredits(jackpot) }}</b>
        </div>
      </template>
      <template v-else>
        <div
          v-for="n in 2"
          :key="n"
          class="cl-sign"
          :class="{ 'is-lit': held !== null && !store.spinning && held.wins.some(w => w.wildCount === n) }"
        >
          <small>{{ n === 1 ? 'One diamond' : 'Two diamonds' }}</small>
          <b>× {{ def.wildMultiplier ** n }}</b>
        </div>
        <div
          class="cl-sign"
          :class="{ 'is-lit': !store.spinning && held?.wins.some(w => w.entryId === def?.topAwardEntryId) }"
          data-test="top-award"
        >
          <small>Three diamonds</small>
          <b>{{ formatCredits(top.pay * store.currentBet) }}</b>
        </div>
      </template>
    </template>

    <template #reels>
      <CabinetReel
        v-for="(strip, r) in shownStrips"
        :key="r"
        class="cl-reel"
        :reel="r"
        :strip="strip"
        :cell-px="CELL"
        :offset-y="offsetY[r] ?? 0"
        :blur="blur[r] ?? 0"
        :duration-ms="durationMs[r] ?? 0"
        :hot="hot === r"
        :hits="hits"
        :art="theme.symbols"
        :label-for="labelFor"
      />
      <i
        class="cl-line"
        :style="{ top: '50%' }"
        aria-hidden="true"
      />
    </template>

    <template #default="{ compact }">
      <CabinetDeck
        class="cl-deck"
        :compact="compact"
        :message="message"
        :names="winNames"
        :paid="paid"
        :free="false"
        spin-label="SPIN"
        :demo-open="demoStep !== null"
        steps
        bet-label="Coins"
        @how="toggleDemo"
      />
      <p
        class="cl-truth"
        data-test="truth"
      >
        Each reel shows {{ top.stops }} stops, but the machine really picks from {{ top.hidden }} hidden ones. {{ jackpot === null ? 'Three diamonds' : `Three ${top.name}s` }}: 1 in {{ formatCredits(top.odds) }}.
      </p>
    </template>
  </ClassicShell>
</template>
