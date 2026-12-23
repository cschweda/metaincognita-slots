<!-- app/components/game/StatsModal.vue -->
<!-- Every spin on this machine: what won, what lost, and how much. -->
<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { freeSpinLog } from '~/composables/useCascade'
import { HISTORY_LIMIT, useSlotsStore } from '~/stores/slots'
import type { SpinRecord } from '~/stores/slots'
import { entryLabel, gameKindLabel } from '~/utils/entryLabel'
import { formatCents, formatSignedCents } from '~/utils/format'
import { isFreePlay } from '~/utils/freePlay'
import { joinLabels, netOf, resultOf, spinStats } from '~/utils/spinStats'

defineProps<{ open: boolean }>()
const emit = defineEmits<{ 'update:open': [value: boolean] }>()

const store = useSlotsStore()
const def = computed(() => store.currentDef)
const freePlay = computed(() => def.value !== null && isFreePlay(def.value))

// A spin is booked the moment you press Spin. Its row waits for the reels to
// stop, or opening Stats mid-spin would give the result away.
const landedBefore = ref(store.nextRecordId)
watch([() => store.spinning, () => store.nextRecordId], () => {
  if (!store.spinning) landedBefore.value = store.nextRecordId
})

const rows = computed<SpinRecord[]>(() => freePlay.value
  ? freeSpinLog.value
  : store.history.filter(r => r.machineId === store.currentMachineId && r.id < landedBefore.value))
const stats = computed(() => spinStats(rows.value))

/** Older spins drop off the list; the session's own totals still count them. */
const trimmed = computed(() => freePlay.value
  ? rows.value.length >= HISTORY_LIMIT
  : store.history.length >= HISTORY_LIMIT)

const FILTERS = [['all', 'All'], ['won', 'Won'], ['lost', 'Lost']] as const
const filter = ref<(typeof FILTERS)[number][0]>('all')
const shown = computed(() => rows.value
  .map((r, i) => ({ r, n: i + 1, result: resultOf(r) }))
  .filter(x => filter.value === 'all' || x.result === filter.value)
  .reverse())

const TONE = { won: 'text-emerald-400', lost: 'text-red-400', even: 'text-neutral-300' } as const
const toneOf = (cents: number): string => TONE[cents > 0 ? 'won' : cents < 0 ? 'lost' : 'even']
const money = (cents: number): string => cents === 0 ? '$0' : formatSignedCents(cents)
const plural = (n: number, word: string): string => `${n.toLocaleString('en-US')} ${word}${n === 1 ? '' : 's'}`

function whatHit(r: SpinRecord): string {
  if (r.entryIds.length > 0) return joinLabels(r.entryIds.map(id => entryLabel(def.value, id)))
  return r.payoutCents > 0 ? 'Win' : 'No win'
}
const isBonus = (r: SpinRecord): boolean => r.gameKind !== 'base' && r.gameKind !== 'normal'
</script>

<template>
  <UModal
    :open="open"
    :title="`Stats: ${def?.name ?? ''}`"
    :description="freePlay
      ? 'Every spin since you walked up: what won, what lost, and how much. Spins here are free, so these are the dollars you would have won or lost.'
      : 'Every spin on this machine this session: what won, what lost, and how much.'"
    :ui="{ content: 'max-w-2xl' }"
    @update:open="emit('update:open', $event)"
  >
    <template #body>
      <p
        v-if="rows.length === 0"
        class="py-6 text-center text-sm text-neutral-300"
        data-test="stats-empty"
      >
        No spins yet. Play one, and it shows up here.
      </p>
      <div
        v-else
        class="space-y-4"
        data-test="stats"
      >
        <dl class="grid grid-cols-3 gap-2 text-center">
          <div class="rounded-lg border border-neutral-800 bg-neutral-900 px-2 py-3">
            <dt class="text-xs text-neutral-300">
              Won
            </dt>
            <dd
              class="font-mono text-lg font-bold text-emerald-400"
              data-test="stats-won"
            >
              {{ money(stats.wonCents) }}
            </dd>
            <dd class="text-xs text-neutral-400">
              {{ plural(stats.won, 'spin') }}
            </dd>
          </div>
          <div class="rounded-lg border border-neutral-800 bg-neutral-900 px-2 py-3">
            <dt class="text-xs text-neutral-300">
              Lost
            </dt>
            <dd
              class="font-mono text-lg font-bold text-red-400"
              data-test="stats-lost"
            >
              {{ money(-stats.lostCents) }}
            </dd>
            <dd class="text-xs text-neutral-400">
              {{ plural(stats.lost, 'spin') }}
            </dd>
          </div>
          <div class="rounded-lg border border-neutral-800 bg-neutral-900 px-2 py-3">
            <dt class="text-xs text-neutral-300">
              Overall
            </dt>
            <dd
              class="font-mono text-lg font-bold"
              :class="toneOf(stats.netCents)"
              data-test="stats-net"
            >
              {{ money(stats.netCents) }}
            </dd>
            <dd class="text-xs text-neutral-400">
              {{ plural(stats.spins, 'spin') }}
            </dd>
          </div>
        </dl>

        <div class="space-y-1 text-sm text-neutral-300">
          <p>
            Bet {{ formatCents(stats.betCents) }}, paid back {{ formatCents(stats.paidCents) }}.
            <template v-if="stats.even > 0">
              {{ plural(stats.even, 'spin') }} came out even.
            </template>
            <template v-if="stats.freeSpins > 0">
              {{ plural(stats.freeSpins, 'spin') }} cost nothing.
            </template>
          </p>
          <p
            v-if="stats.shortPays > 0"
            class="text-amber-300"
            data-test="stats-short"
          >
            {{ stats.shortPays.toLocaleString('en-US') }} of the lost spins did pay something, but less than the bet.
          </p>
          <p
            v-if="trimmed"
            data-test="stats-trimmed"
          >
            Only your last {{ HISTORY_LIMIT.toLocaleString('en-US') }} spins{{ freePlay ? '' : ', across all machines,' }} are kept, so older ones aren't counted here.
          </p>
        </div>

        <div
          class="flex gap-2"
          role="group"
          aria-label="Show"
        >
          <UButton
            v-for="[id, label] in FILTERS"
            :key="id"
            size="xs"
            :color="filter === id ? 'primary' : 'neutral'"
            :variant="filter === id ? 'solid' : 'outline'"
            :aria-pressed="filter === id"
            :data-test="`stats-filter-${id}`"
            @click="filter = id"
          >
            {{ label }}
          </UButton>
        </div>

        <p
          v-if="shown.length === 0"
          class="text-sm text-neutral-300"
        >
          No {{ filter }} spins yet.
        </p>
        <table
          v-else
          class="w-full text-sm"
        >
          <caption class="sr-only">
            Spins on this machine, newest first
          </caption>
          <thead>
            <tr class="text-left text-xs text-neutral-300">
              <th
                scope="col"
                class="py-1.5 pr-2 font-medium"
              >
                Spin
              </th>
              <th
                scope="col"
                class="py-1.5 pr-2 font-medium"
              >
                What hit
              </th>
              <th
                scope="col"
                class="py-1.5 pr-2 text-right font-medium"
              >
                Bet
              </th>
              <th
                scope="col"
                class="py-1.5 pr-2 text-right font-medium"
              >
                Paid
              </th>
              <th
                scope="col"
                class="py-1.5 text-right font-medium"
              >
                Result
              </th>
            </tr>
          </thead>
          <tbody class="divide-y divide-neutral-800">
            <tr
              v-for="{ r, n, result } in shown"
              :key="r.id"
              class="align-top"
              data-test="stats-row"
            >
              <td class="py-1.5 pr-2 font-mono text-neutral-400">
                {{ n }}
              </td>
              <td class="py-1.5 pr-2 text-neutral-200">
                {{ whatHit(r) }}
                <span
                  v-if="isBonus(r)"
                  class="block text-xs text-neutral-400"
                >{{ gameKindLabel(r.gameKind) }}</span>
              </td>
              <td class="py-1.5 pr-2 text-right font-mono text-neutral-300">
                {{ r.coinsInCents === 0 ? 'Free' : formatCents(r.coinsInCents) }}
              </td>
              <td class="py-1.5 pr-2 text-right font-mono text-neutral-300">
                {{ formatCents(r.payoutCents) }}
              </td>
              <td
                class="py-1.5 text-right font-mono font-semibold"
                :class="TONE[result]"
              >
                {{ money(netOf(r)) }}
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </template>
  </UModal>
</template>
