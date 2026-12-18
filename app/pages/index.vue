<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { useSlotsStore } from '~/stores/slots'
import { FEATURED_ID, FLOOR } from '~/machines'
import { formatCents } from '~/utils/format'
import { isFreePlay } from '~/utils/freePlay'

const store = useSlotsStore()

onMounted(() => {
  // direct navigation after reload: bring the session back silently
  if (store.phase === 'floor' && store.peekSavedSession()) store.resume()
})

const confirmingEnd = ref(false)
function endSession() {
  confirmingEnd.value = false
  store.resetSession()
}

const FAMILY_ORDER = ['wheel', 'cascade', 'video', 'stepper', 'bally-em', 'pachislo'] as const
const FAMILY_HEADING: Record<string, string> = {
  'wheel': 'Wheel bonus (1996 lineage)',
  'cascade': 'Cascade (tumble)',
  'video': 'Video slots',
  'stepper': 'Telnaes steppers (1984)',
  'bally-em': 'Vintage Bally Series E (1979)',
  'pachislo': 'Pachislo skill-stop'
}

// The revolving Featured headliner (curated in machines/index.ts). The grid
// lists everything EXCEPT the current headliner — a resting former headliner
// (e.g. Temple) rejoins the grid under its family group.
//
// BOTH render whether or not a session is open: the whole floor is a showroom
// you can walk cold. The bankroll is dialed on the way INTO a betting cabinet
// (store.enterMachine), not at the door — so nothing hides behind the gate.
const featured = computed(() => FLOOR.find(def => def.id === FEATURED_ID) ?? null)
const groups = computed(() => FAMILY_ORDER.map(family => ({
  family,
  heading: FAMILY_HEADING[family]!,
  machines: FLOOR.filter(def => def.family === family && def.id !== FEATURED_ID)
})).filter(group => group.machines.length > 0))

// The walk-up machine — named in the free-play pointer so the copy can't drift
// from whichever machine is actually free.
const freePlayTrainer = computed(() => FLOOR.find(isFreePlay) ?? null)
</script>

<template>
  <div class="floor-page min-h-screen">
    <div class="px-4 py-8 max-w-[1100px] mx-auto space-y-8">
      <div class="text-center space-y-2">
        <h1 class="floor-title text-5xl font-bold tracking-tight">
          SLOTS SIMULATOR
        </h1>
        <p class="text-neutral-400 text-sm">
          Eleven machines — ten you bet, one you can't lose. Every number computed, never asserted — flip the X-ray on and see the guts.
        </p>
      </div>

      <!-- Cold floor (no session): the storage notice + the walk-up bankroll card.
           The MACHINES below are not gated — a betting cabinet opens the session
           on entry at the bankroll dialed here (store.enterMachine), and the
           free-play trainer needs no bankroll at all. -->
      <template v-if="store.phase === 'floor'">
        <div
          v-if="store.storageNotice"
          data-test="storage-notice"
          role="status"
          class="flex items-start justify-between gap-3 rounded-xl border border-amber-500/40 bg-amber-500/10 px-4 py-3 text-sm text-amber-200 text-left"
        >
          <p class="leading-relaxed">
            Your saved session came from an older version of this app and couldn't
            be restored — the floor starts fresh. (The bankroll was never real
            money, so nothing of value was lost.)
          </p>
          <UButton
            color="neutral"
            variant="ghost"
            size="xs"
            icon="i-lucide-x"
            aria-label="Dismiss notice"
            @click="store.dismissStorageNotice()"
          />
        </div>
      </template>

      <!-- Seated player: the running session bar -->
      <div
        v-else
        class="flex items-center justify-between rounded-xl bg-neutral-900/70 border border-neutral-800 px-4 py-2.5"
      >
        <div class="text-sm">
          <span class="text-neutral-400">Bankroll </span>
          <span class="text-emerald-400 font-mono">{{ formatCents(store.bankrollCents) }}</span>
          <span class="text-neutral-400 font-mono text-xs ml-3">{{ store.stats.spins.toLocaleString() }} games this session</span>
        </div>
        <div class="flex items-center gap-3">
          <UButton
            :color="store.settings.xray ? 'primary' : 'neutral'"
            :variant="store.settings.xray ? 'solid' : 'outline'"
            :aria-pressed="store.settings.xray"
            size="xs"
            icon="i-lucide-scan-line"
            @click="store.setXray(!store.settings.xray)"
          >
            X-ray {{ store.settings.xray ? 'on' : 'off' }}
          </UButton>
          <!-- Ending destroys the bankroll and history: always confirm first
               (guidelines §5). Inline, same place, no modal to hunt for. -->
          <UButton
            v-if="!confirmingEnd"
            data-test="end-session"
            color="neutral"
            variant="ghost"
            size="xs"
            icon="i-lucide-rotate-ccw"
            @click="confirmingEnd = true"
          >
            End session
          </UButton>
          <span
            v-else
            class="flex items-center gap-1.5 text-xs text-neutral-300"
            role="group"
            aria-label="Confirm ending the session"
          >
            <span>End and clear this session?</span>
            <UButton
              data-test="end-session-confirm"
              color="error"
              variant="soft"
              size="xs"
              @click="endSession"
            >
              End it
            </UButton>
            <UButton
              data-test="end-session-cancel"
              color="neutral"
              variant="ghost"
              size="xs"
              @click="confirmingEnd = false"
            >
              Keep playing
            </UButton>
          </span>
        </div>
      </div>

      <!-- The headliner fronts the floor in both states -->
      <FloorFeaturedMachine
        v-if="featured"
        :def="featured"
      />

      <template v-if="store.phase === 'floor' && freePlayTrainer">
        <p class="text-center text-sm text-neutral-400">
          {{ freePlayTrainer.name }} is <span class="text-amber-300">free play</span> — walk up, no bankroll needed.
          New to slots? Start with the
          <NuxtLink
            to="/learn"
            class="text-sky-300 underline underline-offset-2 hover:text-sky-200"
          >/learn explainers</NuxtLink>.
        </p>
        <FloorBankrollSetup />
      </template>

      <h2 class="floor-title text-2xl font-bold tracking-widest pt-2">
        CHOOSE YOUR MACHINE
      </h2>
      <p
        v-if="store.phase === 'floor'"
        class="text-center text-sm text-neutral-400 -mt-4"
      >
        Every machine is open. Walking into a betting cabinet starts your session at the bankroll set above.
      </p>

      <section
        v-for="group in groups"
        :key="group.family"
        class="space-y-3"
      >
        <h3 class="text-xs uppercase tracking-widest text-neutral-400">
          {{ group.heading }}
        </h3>
        <div class="floor-grid">
          <FloorMachineCard
            v-for="def in group.machines"
            :key="def.id"
            :def="def"
          />
        </div>
      </section>
    </div>
  </div>
</template>

<style scoped>
/* ── Vegas-kitsch floor backdrop + neon header ── */
.floor-page {
  background:
    radial-gradient(900px 500px at 15% -10%, rgba(255, 124, 74, .12), transparent 60%),
    radial-gradient(900px 500px at 85% -10%, rgba(56, 232, 255, .12), transparent 60%),
    linear-gradient(180deg, #0a0f1c, #05070d);
}

.floor-grid {
  display: grid;
  grid-template-columns: 1fr;
  gap: 16px;
}
@media (min-width: 640px) { .floor-grid { grid-template-columns: repeat(2, 1fr); } }
@media (min-width: 980px) { .floor-grid { grid-template-columns: repeat(3, 1fr); } }

.floor-title {
  font-family: 'Bungee', sans-serif;
  text-align: center;
  letter-spacing: 2px;
  background: linear-gradient(180deg, #fff6c8, #ffd24a 45%, #b8860b);
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
  filter: drop-shadow(0 0 16px rgba(255, 210, 74, .5));
  animation: floor-glow 2.4s ease-in-out infinite alternate;
}
@keyframes floor-glow {
  from { filter: drop-shadow(0 0 8px rgba(255, 210, 74, .35)); }
  to   { filter: drop-shadow(0 0 22px rgba(255, 210, 74, .8)); }
}
@media (prefers-reduced-motion: reduce) {
  .floor-title { animation: none; }
}
</style>
