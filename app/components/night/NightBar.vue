<!-- app/components/night/NightBar.vue -->
<!-- Your night so far: the clock, the money in your pocket, and the way home. -->
<script setup lang="ts">
import { computed, ref } from 'vue'
import { goHome } from '~/composables/useNight'
import { useSlotsStore } from '~/stores/slots'
import { formatCents } from '~/utils/format'
import { NIGHT_MINUTES, nightClock } from '~/utils/nightOut'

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
</script>

<template>
  <section
    v-if="store.night"
    class="night"
    :class="{ 'is-over': over }"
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
        <b data-test="night-clock">{{ nightClock(minutes) }}</b> {{ left }} left.<span class="pace"> Each spin takes about a minute.</span>
      </template>
    </p>
    <p class="pocket">
      <span>In your pocket</span> <b data-test="night-cash">{{ formatCents(store.shownBankrollCents) }}</b>
    </p>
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
        data-test="night-call"
        @click="asking = true"
      >
        Call it a night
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
.when { flex: 1 1 150px; }
.when b, .pocket b { display: block; font: 21px/1.1 Bungee, sans-serif; color: #fff; }
.row { display: flex; gap: 8px; }
button { min-height: 44px; padding: 6px 18px; border: 2px solid #ffb24a; border-radius: 24px; font-weight: 700; cursor: pointer; }
button:hover { border-color: #fff; }
.go { background: #ffb24a; color: #2b130a; }
.go:disabled { opacity: .6; cursor: default; }
button:focus-visible { outline: 3px solid #fff; outline-offset: 3px; }
/* phones: one line, so Spin stays on the screen */
@media (max-width: 520px) {
  .night { gap: 6px 12px; padding: 5px 10px; font-size: 13px; }
  .clock, .pace { display: none; }
  .when { flex-basis: 84px; }
  .when b, .pocket b { font-size: 17px; }
  .row { margin-left: auto; }
  button { padding: 6px 13px; font-size: 14px; }
}
</style>
