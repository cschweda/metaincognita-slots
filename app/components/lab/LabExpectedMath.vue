<!-- app/components/lab/LabExpectedMath.vue -->
<script setup lang="ts">
// Presentation-only (guidelines §2.5 "see the math instantly"): the page owns
// the exact report + labExpectedMath; this renders the MODEL numbers and, after
// a run, reconciles them against the MEASURED mean without hand-waving.
import { computed } from 'vue'
import type { MachineDef } from '~/engine'
import type { SimLabResult } from '~/engine/sessions'
import type { LabExpectedMathModel } from '~/utils/labMath'
import { FLOOR } from '~/machines'
import { formatCents, formatCentsExact, formatPercent } from '~/utils/format'

const props = defineProps<{
  def: MachineDef | null
  model: LabExpectedMathModel | null
  result: SimLabResult | null
}>()

const spins = (n: number): string => `${Math.round(n).toLocaleString('en-US')} spins`

const cells = computed(() => {
  const m = props.model
  if (m === null) return []
  const end = m.capExpectedEndCents
  return [
    { label: props.def?.family === 'pachislo' ? 'Per paid game, on average' : 'Per spin', value: `${formatCentsExact(m.perSpinCostCents)} in · ${formatCentsExact(m.perSpinLossCents)} kept by the house`, gloss: 'What a spin costs, and the casino\'s slice of it' },
    { label: 'If you play every spin', value: `${formatCents(m.capCoinInCents)} bet · about ${formatCents(m.capExpectedLossCents)} lost`, gloss: 'Everything you would bet over all your spins, and the casino\'s slice of it' },
    end >= 0
      ? { label: 'You\'d leave with, on average', value: formatCents(end), gloss: 'The money you brought, minus the casino\'s slice, if you never run out' }
      : { label: 'The money runs out first, on average', value: m.expectationBustSpins === null ? '—' : `~${spins(m.expectationBustSpins)}`, gloss: 'The casino\'s slice alone uses up your money before the spins are done' },
    { label: 'Luck usually moves that by', value: `±${formatCents(m.sessionSigmaCents)}`, gloss: 'One standard deviation: about two visits in three end within this much of the average' },
    { label: 'The casino\'s slice outweighs luck after', value: m.n0Spins === null ? 'never: this one pays back more than it takes' : `~${spins(m.n0Spins)}`, gloss: 'Before this many spins, luck usually matters more. After it, the slice does.' }
  ]
})

// What the edge predicts for the money these sessions REALLY bet, against what
// they ended with. Built only from the run itself: the form above may have moved
// on to another machine since.
const reconcile = computed(() => {
  const r = props.result
  if (r === null) return null
  const machine = FLOOR.find(m => m.id === r.machineId)
  const cents = (credits: number): number => Math.round(credits * (machine?.denominationCents ?? 1))
  const expected = r.startCredits - r.houseEdge * r.avgCoinIn
  const gap = cents(r.meanEnd) - cents(expected)
  return {
    machine: machine?.name ?? r.machineId,
    beyond: machine?.family === 'pachislo' ? '. Any shortfall beyond that is prizes left waiting in the machine.' : '.',
    sessions: r.sessions.toLocaleString('en-US'),
    bet: formatCentsExact(cents(r.avgCoinIn)),
    edge: formatPercent(r.houseEdge, 2),
    expected: formatCentsExact(cents(expected)),
    measured: formatCentsExact(cents(r.meanEnd)),
    gap: gap === 0 ? 'the same' : `${formatCentsExact(Math.abs(gap))} ${gap > 0 ? 'higher' : 'lower'}`,
    luck: formatCentsExact(cents(2 * r.meanEndSe))
  }
})
</script>

<template>
  <section class="rounded-xl bg-neutral-900/70 border border-neutral-800 p-4 space-y-3">
    <div class="flex items-baseline gap-2">
      <h2 class="text-sm font-bold text-neutral-100">
        What the math expects{{ def === null ? '' : ` on ${def.name}` }}
      </h2>
    </div>
    <p
      v-if="model === null"
      class="text-xs text-neutral-400"
    >
      Working it out…
    </p>
    <div
      v-else
      class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3"
    >
      <div
        v-for="c in cells"
        :key="c.label"
        data-test="lab-model"
        :title="c.gloss"
        class="space-y-0.5"
      >
        <div class="text-xs text-neutral-400">
          {{ c.label }}
        </div>
        <div class="text-sm font-mono text-neutral-200">
          {{ c.value }}
        </div>
      </div>
    </div>
    <p
      v-if="reconcile !== null"
      data-test="lab-reconcile"
      class="text-xs text-neutral-400"
    >
      Your run on {{ reconcile.machine }}: each person bet
      <span class="font-mono text-neutral-200">{{ reconcile.bet }}</span> on average (running out of money ends the betting early). The machine keeps {{ reconcile.edge }} of every bet, so they should have left with
      <span class="font-mono text-amber-300">{{ reconcile.expected }}</span>. Really, they left with <span class="font-mono text-neutral-200">{{ reconcile.measured }}</span>,
      {{ reconcile.gap }}. With {{ reconcile.sessions }} people, luck alone usually moves it by up
      to {{ reconcile.luck }} either way{{ reconcile.beyond }}
    </p>
    <p
      v-if="def !== null && def.family === 'pachislo'"
      class="text-xs text-neutral-400"
    >
      Stock Rush can hold a bonus back until you land it. People who leave first walk away from it,
      so short visits get back less than the long run does: about 84% over 400 games, against
      91.5%. That gap is prizes left behind, not bad luck.
    </p>
  </section>
</template>
