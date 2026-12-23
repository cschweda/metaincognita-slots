<!-- app/components/game/OperatorKey.vue -->
<!-- The parlor owner's key: Stock Rush's six odds settings. Usable only between
     games, so it closes itself the moment the machine gets busy. -->
<script setup lang="ts">
import { computed, watch } from 'vue'
import { usePachisloPress } from '~/composables/usePachisloPress'
import { exactRtp } from '~/engine'
import type { PachisloMachineDef } from '~/engine'
import { useSlotsStore } from '~/stores/slots'
import { formatPercent } from '~/utils/format'

const open = defineModel<boolean>('open', { required: true })
const store = useSlotsStore()
const { armed } = usePachisloPress()
const idle = computed(() => {
  const ps = store.currentState?.pachislo ?? null
  return !store.spinning && !armed.value && ps !== null && ps.bonus === null
})
watch(idle, (v) => {
  if (!v) open.value = false
})
const levels = computed(() => {
  const d = store.currentDef as PachisloMachineDef | null
  if (!open.value || d === null || d.family !== 'pachislo') return []
  return d.oddsLevels.map((_, i) => ({ level: i + 1, rtp: exactRtp(d, { oddsLevel: i + 1 }).rtpPerCoin }))
})
function setLevel(level: number): void {
  try {
    store.setOddsLevel(level)
  } catch {
    // the machine raced out of idle: change nothing
  }
  open.value = false
}
</script>

<template>
  <UModal
    v-model:open="open"
    title="Operator key: odds level"
    description="The parlor's owner can turn this key to make the machine tighter or looser. Players never see the setting."
  >
    <template #body>
      <div class="space-y-2">
        <p class="text-sm text-neutral-300">
          Six settings straight from the service manual, with what each pays back in the long run.
        </p>
        <button
          v-for="row in levels"
          :key="row.level"
          type="button"
          :data-test="`level-${row.level}`"
          :disabled="!idle"
          class="w-full flex items-center justify-between rounded-lg border px-3 py-2 font-mono text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400/70 disabled:opacity-50 disabled:cursor-not-allowed"
          :class="store.currentState?.pachislo?.oddsLevel === row.level
            ? 'border-amber-500 bg-amber-500/10 text-amber-300'
            : 'border-neutral-800 hover:border-neutral-600 text-neutral-300'"
          @click="setLevel(row.level)"
        >
          <span>Level {{ row.level }}</span>
          <span :class="row.rtp >= 1 ? 'text-emerald-400' : ''">{{ formatPercent(row.rtp, 4) }}</span>
        </button>
      </div>
    </template>
  </UModal>
</template>
