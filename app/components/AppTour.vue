<!-- app/components/AppTour.vue -->
<!-- Lulu, showing a first-time visitor round. She sits at the bottom of the screen and
     points at the real machine; her button does the step, and so does the machine's own. -->
<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { BALLY_DEFS, LULU } from '~/components/cabinet/bally/art'
import { artUri } from '~/components/cabinet/svg'
import { useSpinControls } from '~/composables/useSpinControls'
import { TOUR_MACHINE, TOUR_STEPS, useTour } from '~/composables/useTour'
import type { TourStep } from '~/composables/useTour'
import { ticket } from '~/composables/useVisit'
import { useSlotsStore } from '~/stores/slots'
import { formatCents } from '~/utils/format'

const MORE = 4
const portrait = artUri(BALLY_DEFS, LULU)
const store = useSlotsStore()
const route = useRoute()
const { step, xrayOpen, skip, stop, finish } = useTour()
const { canSpin, costCredits, spin } = useSpinControls()

const bet = computed(() => formatCents(costCredits.value * (store.currentDef?.denominationCents ?? 0)))
const spun = ref(0)
const WORDS = computed<Record<TourStep, { title: string, text: string, go: string }>>(() => ({
  intro: { title: 'Hi, I\'m Lulu', text: 'This is a slot machine. You bet, the reels spin, and matching pictures pay. The money is pretend, so relax.', go: 'Show me' },
  spin: { title: 'Give it a spin', text: `Press Spin. It costs ${bet.value}. Watch your money, not the reels.`, go: 'Spin' },
  more: { title: 'Now four more', text: 'Most spins pay nothing. That\'s normal. The machine was built that way.', go: `Spin ${Math.min(spun.value + 1, MORE)} of ${MORE}` },
  xray: { title: 'Look inside', text: 'The X-ray shows how that spin was decided, and the true odds. A real casino never shows you this. Close it when you\'re done.', go: 'Open the X-ray' },
  leave: { title: 'Time to walk away', text: 'Leave a machine and it prints a ticket that says how you really did. Let\'s see yours.', go: 'Get my ticket' },
  ticket: { title: ticket.value === null ? 'That\'s the tour' : 'That\'s your ticket', text: 'Now go and pick a machine. I\'m the great big one in the vintage corner!', go: 'Finish the tour' }
}))
const say = computed(() => step.value === null ? null : WORDS.value[step.value])
const number = computed(() => step.value === null ? 0 : TOUR_STEPS.indexOf(step.value) + 1)
const spinStep = computed(() => step.value === 'spin' || step.value === 'more')

async function go(): Promise<void> {
  switch (step.value) {
    case 'intro':
      step.value = 'spin'
      break
    case 'spin':
    case 'more':
      if (canSpin.value) spin()
      else if (!store.spinning) step.value = 'xray' // out of money: the look inside is still free
      break
    case 'xray':
      xrayOpen.value = true
      break
    case 'leave':
      await navigateTo('/')
      break
    case 'ticket':
      finish()
  }
}

// The machine's own Spin button and X-ray button count just the same.
watch(() => store.spinning, (now) => {
  if (now) return
  if (step.value === 'spin') {
    spun.value = 0
    step.value = 'more'
  } else if (step.value === 'more' && ++spun.value >= MORE) step.value = 'xray'
})
watch(xrayOpen, (open) => {
  if (!open && step.value === 'xray') step.value = 'leave'
})
watch([() => route.path, () => store.currentMachineId], ([path, machine]) => {
  if (step.value === null) return
  if (path === '/' && (step.value === 'leave' || step.value === 'ticket')) step.value = 'ticket'
  else if (path !== '/game' || machine !== TOUR_MACHINE) stop()
})

// lights the part of the machine Lulu is talking about
watch(step, (s) => {
  if (s === null) delete document.body.dataset.tour
  else document.body.dataset.tour = s
}, { immediate: true })

// Lulu must never stand in front of the button she is pointing at.
const card = ref<HTMLElement | null>(null)
async function makeRoom(): Promise<void> {
  await nextTick()
  const main = document.querySelector('main')
  if (step.value === 'xray') main?.scrollTo({ top: 0 }) // that button is above the machine
  const button = spinStep.value ? main?.querySelector('.deck .spin') : null
  if (!button || card.value === null) return
  const hidden = button.getBoundingClientRect().bottom + 18 - card.value.getBoundingClientRect().top
  if (hidden > 0) main!.scrollBy({ top: hidden })
}
watch(step, makeRoom, { flush: 'post' })
onMounted(async () => {
  await nextTick()
  card.value?.focus({ preventScroll: true })
})
onBeforeUnmount(() => {
  delete document.body.dataset.tour
})
</script>

<template>
  <div
    v-if="say"
    ref="card"
    class="tour"
    role="region"
    aria-label="Lulu's tour"
    tabindex="-1"
    data-test="tour"
  >
    <img
      :src="portrait"
      alt=""
      class="lulu"
    >
    <div class="bubble">
      <div aria-live="polite">
        <h2>{{ say.title }}</h2>
        <p>{{ say.text }}</p>
      </div>
      <div class="row">
        <button
          type="button"
          class="go"
          data-test="tour-go"
          :disabled="spinStep && store.spinning"
          @click="go"
        >
          {{ say.go }}
        </button>
        <button
          v-if="step !== 'ticket'"
          type="button"
          data-test="tour-skip"
          @click="skip"
        >
          Skip the tour
        </button>
        <small>{{ number }} of {{ TOUR_STEPS.length }}</small>
      </div>
    </div>
  </div>
</template>

<style scoped>
.tour { position: fixed; z-index: 40; bottom: 46px; left: 50%; translate: -50% 0; width: min(680px, calc(100vw - 20px)); display: grid; grid-template-columns: 112px minmax(0, 1fr); align-items: end; gap: 6px; outline: none; pointer-events: none; }
.lulu { width: 112px; filter: drop-shadow(0 6px 10px #000a); }
.bubble { padding: 14px 18px 12px; border: 4px solid #ffd24a; border-radius: 22px 22px 22px 4px; background: #fffaf0; color: #2a0a30; box-shadow: 0 10px 40px #000c; pointer-events: auto; }
h2 { font: 19px/1.1 Bungee, sans-serif; color: #a0186a; }
.bubble p { margin: 5px 0 10px; font-size: 16px; line-height: 1.4; }
.row { display: flex; flex-wrap: wrap; align-items: center; gap: 4px 8px; }
button { min-height: 44px; padding: 6px 12px; border-radius: 24px; font-size: 15px; font-weight: 600; color: #5a3a60; cursor: pointer; }
.go { padding: 6px 22px; background: #a0186a; color: #fff; font-size: 16px; }
.go:disabled { opacity: .6; cursor: default; }
button:focus-visible { outline: 3px solid #1f4fa8; outline-offset: 2px; }
small { margin-left: auto; font-size: 13px; color: #5a3a60; }
@media (max-width: 560px) {
  .tour { grid-template-columns: 64px minmax(0, 1fr); gap: 2px; }
  .lulu { width: 74px; }
  .bubble { padding: 11px 13px 7px; }
  .bubble p { font-size: 15px; margin-bottom: 5px; }
  .go { padding: 6px 16px; }
}
</style>

<style>
body[data-tour='spin'] .deck .spin, body[data-tour='more'] .deck .spin, body[data-tour='spin'] .deck .lcd:first-child, body[data-tour='xray'] .tour-xray { outline: 5px solid #29e0ff; outline-offset: 4px; }
</style>
