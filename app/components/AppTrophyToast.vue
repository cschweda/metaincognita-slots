<!-- app/components/AppTrophyToast.vue -->
<!-- Watches the play, stamps the passport, and pops each trophy up once the reels stop. -->
<script setup lang="ts">
import { computed, onBeforeUnmount, ref, watch } from 'vue'
import { freeSpinLog } from '~/composables/useCascade'
import { useSlotsStore } from '~/stores/slots'
import { useTrophyStore } from '~/stores/trophies'
import { sfxTrophy } from '~/utils/audio'
import { TROPHIES } from '~/utils/trophies'

const SHOW_MS = 4500
const store = useSlotsStore()
const trophies = useTrophyStore()

// A spin is booked the moment you press Spin, so credit waits for the reels to stop.
let credited = 0
watch([() => store.spinning, () => store.nextRecordId], () => {
  if (store.spinning) return
  if (store.nextRecordId <= credited) credited = 0 // a new session counts from 1 again
  const fresh = store.history.filter(r => r.id > credited)
  credited = store.nextRecordId - 1
  // machines played before there were trophies, or whose spins have dropped off the record
  for (const [id, t] of Object.entries(store.perMachine)) if (t.cycles > 0) trophies.stamp(id)
  for (const r of fresh) trophies.stamp(r.machineId)
  if (fresh.some(r => r.payoutCents > 0 && r.payoutCents < r.coinsInCents)) trophies.earn('short-pay')
}, { immediate: true })
watch(freeSpinLog, (log) => {
  const last = log[log.length - 1]
  if (last === undefined) return
  trophies.stamp(last.machineId)
  if (last.payoutCents > 0 && last.payoutCents < last.coinsInCents) trophies.earn('short-pay')
})

const showing = ref<string[]>([])
let timer: ReturnType<typeof setTimeout> | null = null
function next(): void {
  if (timer !== null || store.spinning || trophies.waiting.length === 0) return
  showing.value = trophies.waiting.splice(0)
  sfxTrophy()
  timer = setTimeout(() => {
    timer = null
    showing.value = []
    next()
  }, SHOW_MS)
}
watch([() => trophies.waiting.length, () => store.spinning], next, { immediate: true })
onBeforeUnmount(() => {
  if (timer !== null) clearTimeout(timer)
})

const RANK = ['platinum', 'gold', 'silver', 'bronze'] as const
const won = computed(() => TROPHIES.filter(t => showing.value.includes(t.id)))
const best = computed(() => RANK.find(r => won.value.some(t => t.tier === r)) ?? 'bronze')
const heading = computed(() => won.value.length === 1
  ? `${best.value[0]!.toUpperCase()}${best.value.slice(1)} trophy unlocked`
  : `${won.value.length} trophies unlocked`)
</script>

<template>
  <div
    class="holder"
    role="status"
  >
    <Transition name="pop">
      <div
        v-if="won.length > 0"
        class="toast"
        data-test="trophy-toast"
      >
        <AppTrophyCup
          :tier="best"
          class="cup"
        />
        <div>
          <span>{{ heading }}</span>
          <b>{{ won.map(t => t.name).join(', ') }}</b>
        </div>
      </div>
    </Transition>
  </div>
</template>

<style scoped>
/* never in the way: a tap goes straight through to the machine */
.holder { position: fixed; z-index: 100; top: 44px; left: 0; right: 0; display: flex; justify-content: center; padding: 0 12px; pointer-events: none; }
.toast { display: grid; grid-template-columns: 46px minmax(0, 1fr); gap: 14px; align-items: center; max-width: 460px; padding: 9px 26px 9px 18px; border: 4px solid #ffd24a; border-radius: 40px; background: #12062e; color: #fff; box-shadow: 0 0 40px #ffd23f99; }
.cup { width: 46px; }
.toast span { display: block; font-size: 14px; color: #ffe27a; }
.toast b { display: block; font: 17px/1.15 Bungee, sans-serif; }
.pop-enter-active { transition: transform .45s cubic-bezier(.2, 1.5, .4, 1), opacity .2s; }
.pop-leave-active { transition: transform .3s ease-in, opacity .3s; }
.pop-enter-from, .pop-leave-to { transform: translateY(-120%); opacity: 0; }
@media (prefers-reduced-motion: reduce) {
  .pop-enter-active, .pop-leave-active { transition: opacity .2s; }
  .pop-enter-from, .pop-leave-to { transform: none; }
}
</style>
