<!-- app/components/night/NightBar.vue -->
<!-- Your night so far: the clock, the money in your pocket, and the way home. -->
<script setup lang="ts">
import { computed, ref } from 'vue'
import { useCountUp } from '~/composables/useCountUp'
import { goHome } from '~/composables/useNight'
import { useSlotsStore } from '~/stores/slots'
import { formatCents } from '~/utils/format'
import { NIGHT_MINUTES, nightClock, PURSE_CENTS } from '~/utils/nightOut'

const store = useSlotsStore()
const minutes = computed(() => Math.min(NIGHT_MINUTES, store.night?.minutes ?? 0))
/** never before the reels have stopped, or the bar would give the spin away */
const over = computed(() => store.nightClosed && !store.spinning)
const left = computed(() => {
  const m = NIGHT_MINUTES - minutes.value
  const h = Math.floor(m / 60)
  return [h > 0 ? `${h} hour${h === 1 ? '' : 's'}` : '', m % 60 > 0 ? `${m % 60} min` : ''].filter(Boolean).join(' ')
})
const asking = ref(false)

/** $200 before you walk in, so it doesn't roll up from your usual bankroll */
const cash = computed(() => store.night === null ? PURSE_CENTS : store.shownBankrollCents)
const rolling = useCountUp(() => cash.value)
const net = computed(() => cash.value - PURSE_CENTS)
const goal = computed(() => store.night?.goalCents ?? null)
/** the bar runs from nothing to the goal; the mark is the $200 you came with */
const share = (cents: number): string => `${Math.min(100, Math.max(0, cents / (goal.value ?? PURSE_CENTS) * 100))}%`
</script>

<template>
  <section
    v-if="store.night"
    class="night"
    :class="{ 'is-over': over, 'is-made': store.goalMade, 'is-asking': asking && !over }"
    aria-label="Your night out"
    data-test="night-bar"
  >
    <svg
      class="clock"
      viewBox="0 0 100 100"
      aria-hidden="true"
    >
      <circle
        cx="50"
        cy="50"
        r="45"
        fill="#f7e3b5"
        stroke="#ff6a3a"
        stroke-width="8"
      />
      <path
        d="M50 50V28"
        stroke="#3a1a10"
        stroke-width="8"
        stroke-linecap="round"
        :transform="`rotate(${240 + minutes / 2} 50 50)`"
      />
      <path
        d="M50 50V17"
        stroke="#b8431f"
        stroke-width="5"
        stroke-linecap="round"
        :transform="`rotate(${minutes * 6} 50 50)`"
      />
    </svg>
    <p
      role="status"
      class="when"
    >
      <template v-if="over">
        <b>{{ minutes >= NIGHT_MINUTES ? 'Midnight' : 'That\'s all your money' }}</b> Time to go home.
      </template>
      <template v-else-if="minutes >= NIGHT_MINUTES">
        <b>Midnight</b> This one's your last.
      </template>
      <template v-else>
        <b data-test="night-clock">{{ nightClock(minutes) }}</b> <span class="left">{{ left }} left.</span><span class="pace"> Each spin takes about a minute.</span>
      </template>
    </p>
    <div class="pocket">
      <p>
        <span class="sr-only">In your pocket: </span><b data-test="night-cash">{{ formatCents(rolling) }}</b>
      </p>
      <p
        class="net"
        :class="{ 'is-up': net > 0, 'is-down': net < 0 }"
        data-test="night-net"
      >
        {{ net > 0 ? `Up ${formatCents(net)}` : net < 0 ? `Down ${formatCents(-net)}` : 'Even' }}
        <span
          v-if="goal !== null"
          data-test="night-goal"
        >{{ store.goalMade ? 'You made it!' : `Goal ${formatCents(goal)}` }}</span>
      </p>
      <div
        v-if="goal !== null"
        class="track"
        aria-hidden="true"
      >
        <i :style="{ width: share(cash) }" /><em :style="{ left: share(PURSE_CENTS) }" />
      </div>
    </div>
    <div class="row">
      <template v-if="over">
        <button
          type="button"
          class="go"
          data-test="night-home"
          @click="goHome"
        >
          {{ store.night.spins > 0 ? 'Get your postcard' : 'Go home' }}
        </button>
      </template>
      <button
        v-else-if="!asking"
        type="button"
        :class="{ go: store.goalMade }"
        data-test="night-call"
        @click="asking = true"
      >
        {{ store.goalMade ? 'Take it home' : 'Call it a night' }}
      </button>
      <template v-else>
        <button
          type="button"
          class="go"
          data-test="night-home"
          :disabled="store.spinning"
          @click="goHome"
        >
          Go home now
        </button>
        <button
          type="button"
          @click="asking = false"
        >
          Stay
        </button>
      </template>
    </div>
  </section>
</template>

<style scoped>
.night { position: relative; z-index: 2; display: flex; flex-wrap: wrap; align-items: center; gap: 6px 16px; padding: 7px 14px; border: 3px solid #ffb24a; border-radius: 18px; background: #1a0a1ef2; color: #f7e3b5; font-size: 15px; line-height: 1.3; }
.is-over { background: #5a1c22; }
.clock { width: 46px; }
.is-made { border-color: #ffe27a; background: #14432f; }
.when { flex: 1 1 150px; }
.when b { display: block; font: 21px/1.1 Bungee, sans-serif; color: #fff; }
.pocket { display: grid; grid-template-columns: auto minmax(130px, 1fr); align-items: center; column-gap: 14px; flex: 1 1 300px; }
.pocket b { grid-row: span 2; font: 38px/1 Bungee, sans-serif; color: #ffe27a; font-variant-numeric: tabular-nums; }
.pocket > p:first-child { grid-row: span 2; }
.net { display: flex; justify-content: space-between; gap: 10px; font-weight: 700; white-space: nowrap; }
.net.is-up { color: #7ff0b4; }
.net.is-down { color: #ffb0a8; }
.net span { color: #fff; }
.track { position: relative; height: 8px; border-radius: 4px; background: #ffffff33; }
.track i { display: block; height: 100%; border-radius: 4px; background: #ffb24a; }
.is-made .track i { background: #7ff0b4; }
.track em { position: absolute; top: -3px; width: 3px; height: 14px; margin-left: -1px; background: #fff; }
.row { display: flex; gap: 8px; }
button { min-height: 44px; padding: 6px 18px; border: 2px solid #ffb24a; border-radius: 24px; font-weight: 700; cursor: pointer; }
button:hover { border-color: #fff; }
.go { background: #ffb24a; color: #2b130a; }
.go:disabled { opacity: .6; cursor: default; }
button:focus-visible { outline: 3px solid #fff; outline-offset: 3px; }
/* phones: the time over the money, the button beside both, so Spin stays on the screen */
@media (max-width: 520px) {
  .night { display: grid; grid-template-columns: minmax(0, 1fr) auto; gap: 0 10px; padding: 4px 10px; font-size: 13px; }
  .clock, .pace { display: none; }
  .when b { display: inline; font-size: 14px; }
  .pocket { grid-template-columns: auto minmax(0, 1fr); column-gap: 9px; }
  .pocket b { font-size: 22px; }
  .net { flex-direction: column; gap: 0; font-size: 12px; line-height: 1.2; }
  .track { height: 5px; }
  .track em { top: -2px; height: 9px; }
  .net { overflow: hidden; }
  .row { grid-area: 1 / 2 / 3 / 3; }
  .is-asking .net, .is-asking .track, .is-asking .left { display: none; }
  button { max-width: 92px; padding: 4px 11px; font-size: 14px; line-height: 1.15; }
}
@media (max-width: 360px) {
  .left { display: none; }
  .pocket { column-gap: 7px; }
  .pocket b { font-size: 18px; }
  .row { gap: 5px; }
  button { max-width: 76px; padding-inline: 8px; font-size: 13px; }
}
</style>
