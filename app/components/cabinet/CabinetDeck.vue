<!-- app/components/cabinet/CabinetDeck.vue -->
<!-- The button deck every full cabinet shares. Colors come from --deck-* and
     --spin-* variables, so each machine can dress it differently. -->
<script setup lang="ts">
import { computed } from 'vue'
import { useSpinControls } from '~/composables/useSpinControls'
import { autoRunning } from '~/composables/useAutoSpin'
import { useTour } from '~/composables/useTour'
import { nextSpinCost } from '~/engine'
import { useSlotsStore } from '~/stores/slots'
import { hasBonus } from '~/utils/bonusDemo'
import { unlockAudio } from '~/utils/audio'
import { formatCents, formatCredits } from '~/utils/format'

const props = withDefaults(defineProps<{
  compact: boolean
  message: string
  names?: string
  paid: string
  /** the next spin costs nothing */
  free: boolean
  spinLabel: string
  demoOpen: boolean
  /** show − / + around the bet */
  steps?: boolean
  betLabel?: string
  /** what the next game costs, when that isn't the bet on the meter */
  bet?: number
  /** machines that start their reels themselves: whether Spin works now; it emits `spin` */
  ready?: boolean | null
}>(), { names: '', steps: false, betLabel: 'Bet', bet: undefined, ready: null })
const emit = defineEmits<{ how: [], spin: [] }>()

const store = useSlotsStore()
const { canSpin, press, canStop } = useSpinControls()
const coin = computed(() => {
  const cents = store.currentDef?.denominationCents ?? 1
  return cents < 100 ? `${cents}¢` : formatCents(cents)
})
const canStart = computed(() => props.ready ?? canSpin.value)
function start(): void {
  if (props.ready === null) press()
  else emit('spin')
}
const { step: tourStep } = useTour()
/** Once yours has started there is nothing to demonstrate: play that one. */
const canShow = computed(() => {
  const d = store.currentDef
  return d !== null && store.phase === 'playing' && tourStep.value === null && hasBonus(d)
    && (store.demo !== null || (store.currentState !== null && nextSpinCost(d, store.currentState, store.currentBet) > 0))
})
function seeBonus(): void {
  if (store.demo !== null) return store.endDemo()
  unlockAudio()
  store.startDemo()
}
const locked = computed(() => store.demo !== null || store.spinning || props.free)
</script>

<template>
  <div
    class="deck"
    :class="{ 'is-compact': compact }"
  >
    <div
      v-if="store.demo"
      class="lcd"
    >
      <small>Demo</small>
      <b>FREE</b>
      <i>not your money</i>
    </div>
    <div
      v-else
      class="lcd"
    >
      <small>Credits<template v-if="!compact"> · {{ coin }} each</template></small>
      <b data-test="credits">{{ formatCredits(store.shownCreditBalance) }}</b>
      <i>{{ formatCents(store.shownBankrollCents) }}<template v-if="compact"> at {{ coin }}</template></i>
    </div>
    <div class="lcd lcd-bet">
      <button
        v-if="steps"
        type="button"
        aria-label="Decrease bet"
        data-test="bet-down"
        :disabled="locked || store.currentBet <= 1"
        @click="store.setBet(store.currentBet - 1)"
      >
        −
      </button>
      <div>
        <small>{{ betLabel }}</small>
        <b data-test="bet">{{ free ? 'FREE' : bet ?? store.currentBet }}</b>
      </div>
      <button
        v-if="steps"
        type="button"
        aria-label="Increase bet"
        data-test="bet-up"
        :disabled="locked || store.currentBet >= (store.currentDef?.maxCoins ?? 1)"
        @click="store.setBet(store.currentBet + 1)"
      >
        +
      </button>
    </div>
    <div class="say">
      <p data-test="message">
        {{ message }}
      </p>
      <p
        v-if="names"
        class="names"
      >
        {{ names }}
      </p>
      <button
        type="button"
        class="how"
        :aria-pressed="demoOpen"
        :disabled="store.spinning"
        data-test="how"
        @click="$emit('how')"
      >
        {{ demoOpen ? 'Got it' : 'How this pays' }}
      </button>
      <button
        v-if="canShow"
        type="button"
        class="how see-bonus"
        :disabled="store.demo === null && (store.spinning || autoRunning)"
        data-test="see-bonus"
        @click="seeBonus"
      >
        {{ store.demo === null ? 'See the bonus' : 'Stop the demo' }}
      </button>
    </div>
    <div class="lcd">
      <small>Paid</small>
      <b data-test="paid">{{ paid }}</b>
    </div>
    <button
      type="button"
      class="spin"
      :disabled="!canStart && !canStop"
      data-test="spin"
      @click="start"
    >
      {{ canStop ? 'STOP' : spinLabel }}
    </button>
  </div>
</template>

<style scoped>
.deck { height: 112px; display: flex; align-items: center; gap: 14px; padding: 0 24px; border: 3px solid var(--deck-edge, #ffcf5a); border-radius: 26px 26px 40px 40px; background: var(--deck-bg, linear-gradient(#5b2a9c, #2a0c58 55%, #15042f)); box-shadow: inset 0 3px 0 #fff6, 0 0 40px var(--deck-glow, #a13cff99); }
.lcd { min-width: 104px; padding: 7px 14px; border: 2px solid var(--lcd-edge, #b37bff); border-radius: 12px; background: #0b0220; box-shadow: inset 0 0 14px var(--lcd-glow, #a13cff88); white-space: nowrap; }
.lcd small { display: block; font-size: 11px; letter-spacing: 1px; text-transform: uppercase; color: #d9c4ff; }
.lcd b { display: block; font: 24px/1.15 Bungee, sans-serif; color: var(--lcd-num, #ffe45c); }
.lcd i { display: block; font: 12px/1.2 system-ui, sans-serif; color: #d9c4ff; }
.lcd-bet { display: flex; align-items: center; gap: 12px; }
.lcd-bet button { width: 32px; height: 32px; border: 2px solid var(--deck-edge, #ffcf5a); border-radius: 50%; background: #2a0c58; font: 700 20px/1 system-ui, sans-serif; }
.say { flex: 1; text-align: center; font-size: 16px; font-weight: 700; line-height: 1.25; text-wrap: balance; }
.names { font-size: 13px; font-weight: 600; color: #ffe45c; }
.how { margin-top: 4px; padding: 2px 14px; border: 1px solid var(--deck-edge, #ffcf5a); border-radius: 99px; background: #2a0c58; color: #ffe9b0; font-size: 13px; font-weight: 600; }
.how + .how { margin-left: 8px; }
.spin { flex: none; width: 124px; height: 124px; margin-top: -34px; border: 6px solid #fff0a0; border-radius: 50%; font: 25px/1 Bungee, sans-serif; color: #fff; text-shadow: 0 2px 0 #5a0012; background: radial-gradient(circle at 38% 8%, #ff9a7a, #cf1a25 28%, #90001a 80%); box-shadow: 0 8px 0 #5a0012, 0 0 34px #ff4a2f, inset 0 5px 10px #fff9; }
.spin:active:not(:disabled) { transform: translateY(6px); box-shadow: 0 2px 0 #5a0012; }
.spin:disabled { filter: saturate(.45) brightness(.8); }
.deck button { cursor: pointer; }
.deck button:disabled { cursor: default; }
.lcd-bet button:disabled { opacity: .4; }
.deck button:focus-visible { outline: 4px solid #fff; outline-offset: 3px; }

/* phones: readouts in a row, message beside a thumb-sized Spin */
.deck.is-compact { display: grid; grid-template-columns: 1fr auto 1fr; grid-template-rows: auto 1fr auto; gap: 8px; padding: 12px; border-radius: 22px; }
.is-compact .lcd { min-width: 0; padding: 6px 10px; }
.is-compact .lcd small, .is-compact .lcd i { font-size: 13px; letter-spacing: 0; }
.is-compact .lcd-bet { min-width: 118px; justify-content: space-between; gap: 8px; }
.is-compact .lcd-bet button { width: 38px; height: 38px; }
.is-compact .say { grid-column: 1 / 3; grid-row: 2 / 4; align-self: center; font-size: 19px; }
.is-compact .names, .is-compact .how { font-size: 16px; }
.is-compact .how { margin-top: 6px; padding: 7px 18px; }
.is-compact .spin { grid-column: 3; grid-row: 2 / 4; justify-self: center; align-self: center; margin: 0; width: var(--spin-size, 132px); height: var(--spin-size, 132px); }
</style>
