<!-- app/components/lab/LabStatCards.vue -->
<script setup lang="ts">
import { computed } from 'vue'
import type { SimLabResult } from '~/engine/sessions'
import { FLOOR } from '~/machines'
import { formatCents, formatCentsExact, formatPercent } from '~/utils/format'

const props = defineProps<{ result: SimLabResult, stale?: boolean }>()
const machine = computed(() => FLOOR.find(m => m.id === props.result.machineId))
const denom = computed(() => machine.value?.denominationCents ?? 1)
const toCents = (credits: number): number => Math.round(credits * denom.value)

const setup = computed(() => {
  const r = props.result
  const n = (x: number): string => x.toLocaleString('en-US')
  return `${n(r.sessions)} ${r.sessions === 1 ? 'person' : 'people'}, each starting with ${formatCents(toCents(r.startCredits))}, `
    + `betting ${n(r.bet)} ${r.bet === 1 ? 'coin' : 'coins'} (${formatCentsExact(toCents(r.bet))}) a spin, for up to ${n(r.spinCap)} spins`
})

// How many spins really happened, and why that is short of the cap.
const played = computed(() => {
  const r = props.result
  const n = (x: number): string => Math.round(x).toLocaleString('en-US')
  const total = `${n(r.avgSpins * r.sessions)} spins played in all.`
  if (r.riskOfRuin === 0) return `${total} Everyone played every spin.`
  return `${total} ${formatPercent(r.riskOfRuin)} of them ran out of money early, so the average person got ${n(r.avgSpins)} of their ${n(r.spinCap)} spins. More money or a smaller bet lasts longer.`
})

const cards = computed(() => [
  { label: 'Ran out of money', value: formatPercent(props.result.riskOfRuin), tone: 'rose', gloss: 'The share of people who couldn\'t pay for another spin. Casinos call it the risk of ruin.' },
  { label: 'Left with more', value: formatPercent(props.result.pctAhead), tone: 'emerald', gloss: 'The share of people who walked away with more than they brought' },
  { label: 'The person in the middle left with', value: formatCents(toCents(props.result.medianEnd)), tone: 'neutral', gloss: 'Half the people left with less than this, and half with more. This is the median.' },
  { label: 'The average person left with', value: formatCents(toCents(props.result.meanEnd)), tone: 'neutral', gloss: 'Everyone\'s money at the end, shared out equally. This is the mean.' },
  { label: 'Spins played, on average', value: `${Math.round(props.result.avgSpins).toLocaleString('en-US')} spins`, tone: 'neutral', gloss: 'Paid spins before people ran out of money or reached their limit' },
  { label: 'Worst losing stretch, on average', value: formatCents(toCents(props.result.avgMaxDrawdown)), tone: 'amber', gloss: 'How far people fell from their best moment. Casinos call it the maximum drawdown.' },
  { label: 'What came back to them', value: formatPercent(props.result.empiricalRtp, 2), tone: 'neutral', gloss: 'The share of all the money bet that this crowd got back' },
  { label: 'What the machine should keep', value: formatPercent(props.result.houseEdge, 2), tone: 'amber', gloss: 'The share of every bet it keeps in the long run: the house edge' }
])
const toneClass: Record<string, string> = {
  rose: 'text-rose-400', emerald: 'text-emerald-400', amber: 'text-amber-400', neutral: 'text-neutral-200'
}
</script>

<template>
  <div class="space-y-2">
    <div data-test="lab-setup">
      <h2 class="text-lg font-bold text-neutral-100">
        Results for {{ machine?.name ?? result.machineId }}
      </h2>
      <p class="text-xs text-neutral-400">
        {{ setup }}
      </p>
      <p
        data-test="lab-played"
        class="mt-1 text-sm text-neutral-200"
      >
        {{ played }}
      </p>
      <p
        v-if="stale"
        data-test="lab-stale"
        class="mt-1 text-sm text-amber-400"
      >
        You've changed the settings since this run. Press Send them in for the new ones.
      </p>
    </div>
    <div class="grid grid-cols-2 sm:grid-cols-4 gap-3">
      <div
        v-for="c in cards"
        :key="c.label"
        data-test="lab-stat"
        :title="c.gloss"
        class="rounded-xl bg-neutral-900/70 border border-neutral-800 px-3 py-2"
      >
        <div class="text-xs text-neutral-400">
          {{ c.label }}
        </div>
        <div
          class="text-lg font-mono"
          :class="toneClass[c.tone]"
        >
          {{ c.value }}
        </div>
      </div>
    </div>
    <p class="text-xs text-neutral-400">
      Point at any number to see what it means, or read the
      <NuxtLink
        to="/learn/glossary"
        class="text-amber-400/80 hover:text-amber-300 underline underline-offset-2"
      >list of words</NuxtLink>.
    </p>
  </div>
</template>
