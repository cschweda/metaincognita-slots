<!-- app/components/game/BonusDemo.vue -->
<!-- "See the bonus": plays the demonstration by itself, says plainly that it isn't yours,
     and ends with what it took to get there. -->
<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, ref, watch } from 'vue'
import { useTheater } from '~/composables/useTheater'
import { useSlotsStore } from '~/stores/slots'
import { formatCents } from '~/utils/format'

const FIRST_MS = 1200
const GAP_MS = 900
/** long enough for the bonus to be announced */
const PARTY_MS = 3000
const RECHECK_MS = 400

const store = useSlotsStore()
const theater = useTheater()
const bar = ref<HTMLElement | null>(null)
let timer: ReturnType<typeof setTimeout> | undefined

function next(): void {
  clearTimeout(timer)
  if (store.demo === null || store.demo.done || store.spinning) return
  if (document.hidden || document.querySelector('[role="dialog"][data-state="open"]') !== null) {
    timer = setTimeout(next, RECHECK_MS) // it waits for you
    return
  }
  store.spinOnce()
}
watch([() => store.demo !== null, () => store.spinning], ([on, spinning], [was]) => {
  clearTimeout(timer)
  if (!on || spinning) return
  const out = store.lastOutcome
  timer = setTimeout(next, was !== true ? FIRST_MS : out !== null && out.coinsIn > 0 ? PARTY_MS : GAP_MS)
})
// The button that started it goes with the old cabinet, so the keyboard needs a new place.
watch(() => store.demo !== null, async (on) => {
  await nextTick()
  if (on) bar.value?.focus({ preventScroll: true })
  else document.querySelector<HTMLElement>('.see-bonus')?.focus({ preventScroll: true })
})
onBeforeUnmount(() => {
  clearTimeout(timer)
  store.endDemo()
})

const over = computed(() => store.demo !== null && store.demo.done && !store.spinning)
watch(over, (now) => {
  if (now) theater.exit() // the full screen shows the machine only
})
function close(open: boolean): void {
  if (!open) store.endDemo()
}
const how = computed(() => store.demo?.spins === 1
  ? 'We didn\'t rig it. This time the very first spin started it, which is rare luck.'
  : `We didn't rig it. The machine played ${store.demo?.spins.toLocaleString('en-US')} spins where you couldn't see, and we showed you the last one.`)
const net = computed(() => store.demo === null ? 0 : store.demo.backCents + store.demo.bonusCents - store.demo.spentCents)
</script>

<template>
  <div
    v-if="store.demo"
    ref="bar"
    class="demo"
    tabindex="-1"
    role="status"
    data-test="demo-bar"
  >
    <b>Demonstration</b>
    <span>This is not your money. Nothing here is won, lost or counted.</span>
  </div>
  <UModal
    :open="over"
    title="That was the bonus"
    description="What it took to get there"
    :ui="{ content: 'max-w-md' }"
    @update:open="close"
  >
    <template #body>
      <div
        v-if="store.demo"
        class="sum"
      >
        <p>
          {{ how }}
        </p>
        <dl>
          <div><dt>{{ store.demo.spins === 1 ? 'That bet' : `Those ${store.demo.spins.toLocaleString('en-US')} bets` }} cost</dt><dd>{{ formatCents(store.demo.spentCents) }}</dd></div>
          <div v-if="store.demo.spins > 1">
            <dt>The spins before it paid</dt><dd>{{ formatCents(store.demo.backCents) }}</dd>
          </div>
          <div><dt>{{ store.demo.spins === 1 ? 'That spin' : 'The last spin' }} and its bonus paid</dt><dd>{{ formatCents(store.demo.bonusCents) }}</dd></div>
          <div class="net">
            <dt>{{ net > 0 ? 'Ahead by' : net < 0 ? 'Behind by' : 'Even' }}</dt><dd>{{ formatCents(Math.abs(net)) }}</dd>
          </div>
        </dl>
        <p>
          That was one try. Another could start much sooner or much later, and pay more or less.
        </p>
        <button
          type="button"
          data-test="demo-back"
          @click="close(false)"
        >
          Back to my game
        </button>
      </div>
    </template>
  </UModal>
</template>

<style scoped>
.demo { width: fit-content; max-width: 100%; margin-inline: auto; display: flex; flex-wrap: wrap; align-items: center; justify-content: center; gap: 2px 12px; padding: 7px 18px; border: 2px solid #ffe27a; border-radius: 14px; background: #12062e; color: #fff; font-size: 15px; line-height: 1.35; text-align: center; }
.demo:focus { outline: none; }
.demo b { color: #ffe27a; }
.sum { display: grid; gap: 14px; font-size: 16px; line-height: 1.5; }
dl > div { display: flex; justify-content: space-between; gap: 16px; padding: 6px 0; border-bottom: 1px solid #ffffff26; }
dd { font-weight: 700; font-variant-numeric: tabular-nums; }
.net { border: 0; font-size: 19px; }
button { min-height: 48px; padding: 8px 24px; border-radius: 24px; background: #ffe27a; color: #2a1500; font-weight: 700; cursor: pointer; }
button:hover { background: #fff3b8; }
button:focus-visible { outline: 3px solid #fff; outline-offset: 3px; }
</style>
