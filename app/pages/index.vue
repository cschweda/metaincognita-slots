<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { useSlotsStore } from '~/stores/slots'
import { FEATURED_ID, FLOOR } from '~/machines'
import { formatCents } from '~/utils/format'
import { isFreePlay } from '~/utils/freePlay'
import CasinoRoom from '~/components/floor/CasinoRoom.vue'
import { FLOOR_ART, type Era } from '~/components/floor/floorArt'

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

// The floor is laid out by look, the way a casino mixes them: big bright
// screens first, polished classics next, the old-timers in their own corner.
const ZONES: { era: Era, heading: string, about: string }[] = [
  { era: 'modern', heading: 'The bright lights', about: 'Today\'s video slots: big screens, big characters, bonus rounds.' },
  { era: 'classic', heading: 'Classics with a shine', about: 'Spinning reels, sevens and bars, from the 1980s on.' },
  { era: 'vintage', heading: 'The vintage corner', about: '1979 machines, faded and scratched.' }
]

// The revolving Featured headliner (curated in machines/index.ts). The grid
// lists everything EXCEPT the current headliner — a resting former headliner
// (e.g. Temple) rejoins the grid in its zone.
//
// BOTH render whether or not a session is open: the whole floor is a showroom
// you can walk cold. The bankroll is dialed on the way INTO a betting cabinet
// (store.enterMachine), not at the door — so nothing hides behind the gate.
const featured = computed(() => FLOOR.find(def => def.id === FEATURED_ID) ?? null)
const zones = computed(() => ZONES.map(zone => ({
  ...zone,
  machines: FLOOR.filter(def => def.id !== FEATURED_ID && (FLOOR_ART[def.id]?.era ?? 'classic') === zone.era)
})).filter(zone => zone.machines.length > 0))

// The walk-up machine — named in the free-play pointer so the copy can't drift
// from whichever machine is actually free.
const freePlayTrainer = computed(() => FLOOR.find(isFreePlay) ?? null)
</script>

<template>
  <div class="floor-page">
    <CasinoRoom />
    <div class="relative px-4 py-8 max-w-[1240px] mx-auto space-y-8">
      <div class="sign">
        <h1 class="sign-title">
          SLOTS SIMULATOR
        </h1>
        <p>
          Fourteen machines — thirteen you bet, one you can't lose. Every number computed, never asserted — flip the X-ray on and see the guts.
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
        class="session"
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
        <p class="floor-note">
          {{ freePlayTrainer.name }} is <span class="text-amber-300">free play</span> — walk up, no bankroll needed.
          New to slots? Start with the
          <NuxtLink
            to="/learn"
            class="text-sky-300 underline underline-offset-2 hover:text-sky-200"
          >/learn explainers</NuxtLink>.
        </p>
        <FloorBankrollSetup />
      </template>

      <h2 class="neon text-center">
        Choose your machine
      </h2>
      <p
        v-if="store.phase === 'floor'"
        class="floor-note"
      >
        Every machine is open. Walking into a betting cabinet starts your session at the bankroll set above.
      </p>

      <section
        v-for="zone in zones"
        :key="zone.era"
        class="zone"
        :class="`is-${zone.era}`"
      >
        <div class="zone-sign">
          <h3>{{ zone.heading }}</h3>
          <p>{{ zone.about }}</p>
        </div>
        <div class="floor-grid">
          <FloorMachineCard
            v-for="def in zone.machines"
            :key="def.id"
            :def="def"
          />
        </div>
      </section>
    </div>
  </div>
</template>

<style scoped>
.floor-page { position: relative; min-height: 100%; background: #1a0838; }
.sign { width: fit-content; max-width: 100%; margin-inline: auto; padding: 22px 38px 18px; text-align: center; color: #fff; border: 7px dotted #ffe9a0; border-radius: 30px; background: radial-gradient(circle at 50% 0, #a0186a, #2a0a48 75%); box-shadow: 0 0 0 7px #ff3a9a, 0 0 70px #ff3a9a; }
.sign-title { font: clamp(34px, 6.4vw, 76px)/1 Bungee, sans-serif; background: linear-gradient(#fffde0, #ffd23f 42%, #ff9a3a 60%, #fff0a0 78%, #ff8ac8); -webkit-background-clip: text; background-clip: text; color: transparent; filter: drop-shadow(0 4px 0 #4a0030) drop-shadow(0 0 20px #ff5a9a); }
.sign p { max-width: 62ch; margin: 10px auto 0; font-size: 15px; font-weight: 600; line-height: 1.45; text-wrap: balance; }
.session { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 10px; padding: 12px 20px; border: 3px solid #ffd24a; border-radius: 20px; background: #12062eee; box-shadow: 0 0 26px #ffd23f55; }
.floor-note { width: fit-content; max-width: 100%; margin-inline: auto; padding: 9px 20px; border-radius: 20px; background: #12062ee6; color: #f0e6ff; font-size: 14px; text-align: center; }
.neon { font: clamp(26px, 4vw, 44px)/1.1 Bungee, sans-serif; color: #fff; text-transform: uppercase; text-shadow: 0 0 6px #ff5ab4, 0 0 18px #ff3a9a, 0 0 42px #ff3a9a, 0 3px 0 #4a0030; }
.zone { padding-top: 10px; }
.zone-sign { width: fit-content; max-width: 100%; margin: 0 auto 26px; padding: 11px 30px 10px; text-align: center; color: #fff; border: 4px solid var(--tube); border-radius: 18px; background: #12062eee; box-shadow: 0 0 24px var(--tube), inset 0 0 18px color-mix(in srgb, var(--tube) 60%, transparent); }
.zone-sign h3 { font: 25px/1.1 Bungee, sans-serif; text-transform: uppercase; text-shadow: 0 0 14px var(--tube); }
.zone-sign p { margin-top: 4px; font-size: 14px; }
.is-modern { --tube: #29e0ff; }
.is-classic { --tube: #ff7a2a; }
.is-vintage { --tube: #a8895a; }
.is-vintage .zone-sign { background: #2a1c12; box-shadow: none; }
.is-vintage .zone-sign h3 { color: #ecdcb0; text-shadow: none; }
.floor-grid { display: flex; flex-wrap: wrap; justify-content: center; gap: 34px 28px; }
.floor-grid > * { flex: 0 1 370px; }
@media (max-width: 640px) {
  .sign { padding: 16px 14px 14px; border-width: 5px; }
  .floor-grid > * { flex-basis: 100%; }
}
@media (prefers-reduced-motion: no-preference) {
  .sign { animation: sign-chase 1.1s steps(2, jump-none) infinite alternate; }
}
@keyframes sign-chase { from { border-color: #ffe9a0; } to { border-color: #8af0ff; } }
</style>
