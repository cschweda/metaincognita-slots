<!-- app/components/night/NightInvite.vue -->
<!-- An envelope of money and four hours to spend it. -->
<script setup lang="ts">
import { ref } from 'vue'
import NightGoals from '~/components/night/NightGoals.vue'
import { walkIn } from '~/composables/useNight'
import { useSlotsStore } from '~/stores/slots'
import { formatCents } from '~/utils/format'
import { DEFAULT_GOAL } from '~/utils/nightGoal'
import type { Goal } from '~/utils/nightGoal'

const store = useSlotsStore()
const goal = ref<Goal | null>(DEFAULT_GOAL)
</script>

<template>
  <section
    class="invite"
    aria-labelledby="invite-h"
    data-test="night-invite"
  >
    <div>
      <h2 id="invite-h">
        It's 8 o'clock. You have $200.
      </h2>
      <p>
        Have a night out. Wander wherever you like until midnight. When the money's gone, it's gone: there's no cash machine. At the end you get a postcard of your night.
      </p>
      <NightGoals v-model="goal" />
      <p v-if="store.phase === 'playing' && store.bankrollCents > 0">
        Your usual {{ formatCents(store.bankrollCents) }} waits for you, untouched.
      </p>
      <button
        type="button"
        data-test="walk-in"
        @click="walkIn(goal)"
      >
        Walk in with $200
      </button>
    </div>
    <div
      class="env"
      aria-hidden="true"
    >
      <span class="bill"><i>100</i><i>100</i></span>
      <span class="bill"><i>100</i><i>100</i></span>
      <span class="flap">Tonight's<br>money</span>
    </div>
  </section>
</template>

<style scoped>
.invite { display: grid; grid-template-columns: 1.7fr 1fr; gap: 20px 36px; align-items: center; padding: 26px 34px; border: 4px solid #ffb24a; border-radius: 26px; background: linear-gradient(#1b0b2e, #3b1230 60%, #5a1c22); color: #f7e3b5; box-shadow: 0 0 34px #ff8a2a66; }
h2 { font: clamp(28px, 4.2vw, 44px)/1.08 var(--font-sign); }
p { max-width: 48ch; margin-top: 10px; font-size: 17px; line-height: 1.5; }
button { min-height: 48px; margin-top: 18px; padding: 8px 34px; border-radius: 26px; background: #ffb24a; color: #2b130a; font-size: 19px; font-weight: 700; cursor: pointer; }
button:hover { background: #ffd08a; }
button:focus-visible { outline: 3px solid #fff; outline-offset: 3px; }
.env { position: relative; width: 100%; max-width: 360px; height: 220px; margin: auto; }
.bill { position: absolute; left: 12%; top: 14px; width: 76%; height: 118px; display: flex; justify-content: space-between; padding: 10px 13px; border: 3px solid #35603d; border-radius: 8px; background: #cfe0bb; color: #24492c; font: 700 27px/1 Georgia, serif; rotate: -7deg; }
.bill + .bill { top: 26px; rotate: 4deg; }
.bill i { font-style: normal; }
.flap { position: absolute; inset: 84px 0 0; display: grid; place-items: center; border-radius: 8px; background: linear-gradient(170deg, #f7e3b5, #dcbd80); color: #5a2414; font: 28px/1.2 var(--font-sign); text-align: center; box-shadow: 0 16px 40px #0009; }
@media (max-width: 760px) { .invite { grid-template-columns: 1fr; padding: 20px; } .env { height: 180px; } }
</style>
