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
    { label: props.def?.family === 'pachislo' ? 'Per paid game, on average' : 'Per spin', value: `${formatCentsExact(m.perSpinCostCents)} in · ${formatCentsExact(m.perSpinLossCents)} kept by the house`, gloss: 'Bet size, and the house edge\'s expected toll on each spin' },
    { label: 'If every spin plays', value: `${formatCents(m.capCoinInCents)} wagered · expect to lose ${formatCents(m.capExpectedLossCents)}`, gloss: 'Coin-in and expected loss over the full spin cap, before variance has its say' },
    end >= 0
      ? { label: 'Expected end (model)', value: formatCents(end), gloss: 'Starting bankroll minus the expected loss, if no bust cuts the session short' }
      : { label: 'Expectation busts you first', value: m.expectationBustSpins === null ? '—' : `~${spins(m.expectationBustSpins)}`, gloss: 'At pure expectation the bankroll hits $0 before the spin cap' },
    { label: 'Typical swing from luck', value: `±${formatCents(m.sessionSigmaCents)}`, gloss: 'One standard deviation of a session\'s ending bankroll — how loudly variance talks over the edge' },
    { label: 'Edge outgrows luck after', value: m.n0Spins === null ? 'never (no edge)' : `~${spins(m.n0Spins)}`, gloss: 'Spins until the expected loss exceeds one standard deviation of luck — before this, variance dominates' }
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
        The math, before you spin{{ def === null ? '' : `: ${def.name}` }}
      </h2>
      <span class="text-[10px] uppercase tracking-widest text-amber-400/80 border border-amber-500/30 rounded px-1.5 py-0.5">model</span>
    </div>
    <p
      v-if="model === null"
      class="text-xs text-neutral-400"
    >
      Computing this machine's exact math…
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
        <div class="text-[10px] uppercase tracking-widest text-neutral-400">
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
      Your run on {{ reconcile.machine }}: a session bet
      <span class="font-mono text-neutral-200">{{ reconcile.bet }}</span> on average (going bust
      ends the betting early). At a {{ reconcile.edge }} edge that should leave
      <span class="font-mono text-amber-300">{{ reconcile.expected }}</span>. The measured average
      was <span class="font-mono text-neutral-200">{{ reconcile.measured }}</span>,
      {{ reconcile.gap }}. With {{ reconcile.sessions }} sessions, luck alone usually moves it by up
      to {{ reconcile.luck }} either way{{ reconcile.beyond }}
    </p>
    <p
      v-if="def !== null && def.family === 'pachislo'"
      class="text-xs text-neutral-400"
    >
      Volatility figure is the attribution model at the default operator setting. A stock machine
      also holds won bonuses back: a session that ends with flags still in stock walks away from
      them, so short sessions measure well below the long-run RTP (roughly 84% over 400 games
      against 91.5%). That gap is abandoned stock, not luck.
    </p>
  </section>
</template>
