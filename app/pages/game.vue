<script setup lang="ts">
import { computed, onMounted, onUnmounted, watch } from 'vue'
import { useSlotsStore } from '~/stores/slots'
import { useBlackjackReel } from '~/composables/useBlackjackReel'
import { useLockReel } from '~/composables/useLockReel'
import { useMachineCall } from '~/composables/useMachineCall'
import { useTheater } from '~/composables/useTheater'
import { useTour } from '~/composables/useTour'
import { beginVisit, endVisit } from '~/composables/useVisit'
import { unlockAudio } from '~/utils/audio'
import { isFreePlay } from '~/utils/freePlay'
import AppBroke from '~/components/AppBroke.vue'
import NightBar from '~/components/night/NightBar.vue'
import { cabinetFor } from '~/components/cabinet/registry'

const store = useSlotsStore()
const route = useRoute()
const { phase, canStop, canCash, stop, cashOut, playAgain } = useBlackjackReel()
const lock = useLockReel()
const theater = useTheater()
const { step: tourStep } = useTour()
useMachineCall()
/** Machines with their own full cabinet; everything else uses the standard shell. */
const cabinet = computed(() => cabinetFor(store.currentMachineId))

function onKeydown(e: KeyboardEvent) {
  if (e.code === 'Escape' && theater.active.value) {
    theater.exit()
    return
  }
  if (e.code === 'Backquote' && theater.active.value) {
    e.preventDefault()
    if (!e.repeat) theater.peekPress()
    return
  }
  const isSpace = e.code === 'Space'
  const isEnter = e.code === 'Enter'
  if (!isSpace && !isEnter) return
  const target = e.target as HTMLElement | null
  // Leave native activation alone: Enter on a focused link must follow it.
  if (target !== null && (['INPUT', 'BUTTON', 'TEXTAREA', 'SELECT', 'A', 'SUMMARY'].includes(target.tagName) || target.isContentEditable)) return
  // Never spin (and debit) behind an open dialog such as the PAR sheet.
  if (typeof document !== 'undefined' && document.querySelector('[role="dialog"][data-state="open"]') !== null) return
  if (e.repeat) { // held down: no more spins, and no scrolling the machine away either
    if (isSpace) e.preventDefault()
    return
  }
  if (store.currentDef?.family === 'pachislo') return // pachislo spins via its own controls
  if (store.currentDef?.family === 'cascade') return // cascade spins via its own cabinet
  if (store.currentDef?.family === 'blackjack-reel') {
    e.preventDefault()
    if (phase.value === 'resolved') playAgain()
    else if (isEnter && canCash.value) cashOut()
    else if (canStop.value) stop()
    return
  }
  if (store.currentDef?.family === 'lock-reel') {
    e.preventDefault()
    if (lock.phase.value === 'resolved') lock.playAgain()
    else if (lock.canStop.value) lock.stop()
    return
  }
  if (!isSpace) return
  e.preventDefault()
  unlockAudio() // keyboard spin is a gesture too
  store.spinOnce()
}

function onKeyup(e: KeyboardEvent) {
  if (e.code === 'Backquote' && theater.active.value) theater.peekRelease()
}

onMounted(() => {
  if (store.phase === 'floor' && store.peekSavedSession()) store.resume()
  const wanted = typeof route.query.m === 'string' ? route.query.m : null
  // A link that names a machine wins over the one you were last at; each machine
  // keeps its own state, so nothing in progress there is lost.
  if (wanted !== null && wanted !== store.currentMachineId) {
    try {
      store.enterMachine(wanted) // opens a session for someone who came straight from a link
    } catch {
      if (store.currentMachineId === null) {
        navigateTo('/')
        return
      }
    }
  }
  // Free play is a walk-up machine: playable without a started session. Betting
  // machines need one. Only /game with no machine and no session gets this far.
  const def = store.currentDef
  const freePlay = def !== null && isFreePlay(def)
  if (!freePlay && (store.phase !== 'playing' || store.currentMachineId === null)) navigateTo('/')
  beginVisit()
  window.addEventListener('keydown', onKeydown)
  window.addEventListener('keyup', onKeyup)
})

// a link to another machine changes it without leaving the page
watch(() => store.currentMachineId, beginVisit)

onUnmounted(() => {
  store.revealDone() // never leave the session locked
  void endVisit(tourStep.value === null ? undefined : 1) // the tour always prints one
  window.removeEventListener('keydown', onKeydown)
  window.removeEventListener('keyup', onKeyup)
  theater.exit() // leaving /game must never strand the browser in fullscreen
})
</script>

<template>
  <div
    v-if="store.currentDef && cabinet && store.currentDef.family === 'cascade'"
    class="own-cab"
    :style="{ background: cabinet.backdrop }"
  >
    <!-- ── Temple of Gold: free play, so no bankroll, bet or session panels ── -->
    <div class="own-cab-bar">
      <NightBar />
      <GameCabinetToolbar />
    </div>
    <GameTheaterStage :narrow="false">
      <component
        :is="cabinet.component"
        :key="store.currentMachineId ?? ''"
      />
    </GameTheaterStage>
    <GameSoundSwitches class="own-cab-sound" />
    <div class="own-cab-free">
      <GameCascadeXray />
      <GameGuessPayback class="mt-3" />
    </div>
  </div>

  <div
    v-else-if="store.currentDef && store.currentDef.family === 'lock-reel'"
    class="cab-page cab-page--sl"
  >
    <!-- ── Stop & Lock 777 (lock-reel): the "big daddy" cash-collect cabinet ── -->
    <div class="cab-page-grid">
      <div class="cab-page-main">
        <LazyGameReelLockReel :key="store.currentMachineId ?? ''" />
      </div>
      <aside class="cab-page-side">
        <GameSoundSwitches />
        <GameCabinetToolbar />
        <GameSessionSidebar />
      </aside>
    </div>
  </div>

  <div
    v-else-if="store.currentDef && store.currentDef.family === 'blackjack-reel'"
    class="cab-page cab-page--l21"
  >
    <!-- ── Flameout 21 (blackjack-reel): dedicated demo-faithful crash page ── -->
    <LazyGameChromeFlameoutChrome side="left" />
    <LazyGameChromeFlameoutChrome side="right" />
    <div class="cab-page-grid">
      <div class="cab-page-main">
        <LazyGameReelBlackjackReel :key="store.currentMachineId ?? ''" />
      </div>
      <aside class="cab-page-side">
        <GameSoundSwitches />
        <GameCabinetToolbar />
        <GameSessionSidebar />
      </aside>
    </div>
  </div>

  <div
    v-else-if="store.currentDef && cabinet"
    class="own-cab"
    :class="{ 'is-night': store.night !== null }"
    :style="{ background: cabinet.backdrop }"
  >
    <!-- ── Machines with a cabinet of their own (see components/cabinet) ── -->
    <div
      v-if="store.night !== null"
      class="own-cab-bar"
    >
      <NightBar />
    </div>
    <AppBroke class="own-cab-broke" />
    <div class="own-cab-bar own-cab-tools">
      <GameCabinetToolbar v-show="store.demo === null" />
      <GameBonusDemo />
    </div>
    <GameTheaterStage :narrow="false">
      <!-- a demonstration gets a cabinet of its own, so yours comes back as you left it -->
      <component
        :is="cabinet.component"
        :key="`${store.currentMachineId}${store.demo === null ? '' : ' demo'}`"
      />
    </GameTheaterStage>
    <GameSoundSwitches class="own-cab-sound" />
    <div class="own-cab-panels">
      <div class="own-cab-main">
        <GameAutoSpin :key="store.currentMachineId ?? ''" />
        <div class="own-cab-solid">
          <GameResultBar />
        </div>
        <GameGuessPayback :key="store.currentMachineId ?? ''" />
      </div>
      <GameSessionSidebar />
    </div>
  </div>

  <div
    v-else-if="store.currentDef"
    class="px-4 py-4 max-w-[1100px] mx-auto space-y-3"
  >
    <!-- ── All other machines: the standard simulator shell ── -->
    <GameMachineMarquee />
    <div class="flex flex-wrap items-center justify-between gap-2">
      <GameSoundSwitches />
      <GameCabinetToolbar />
    </div>

    <GameCreditPanel />

    <div class="grid grid-cols-1 lg:grid-cols-[1fr_320px] gap-3">
      <GameTheaterStage :narrow="store.currentDef?.family === 'stepper' || store.currentDef?.family === 'bally-em' || store.currentDef?.family === 'pachislo'">
        <div class="space-y-3">
          <GameMachineChrome>
            <GameReelVideo
              v-if="store.currentDef?.family === 'video'"
              :key="store.currentMachineId ?? ''"
            />
            <GameReelStepper
              v-else-if="store.currentDef?.family === 'stepper'"
              :key="store.currentMachineId ?? ''"
            />
            <GameReelBally
              v-else-if="store.currentDef?.family === 'bally-em'"
              :key="store.currentMachineId ?? ''"
            />
            <GameReelPachislo
              v-else-if="store.currentDef?.family === 'pachislo'"
              :key="store.currentMachineId ?? ''"
            />
          </GameMachineChrome>
          <GameResultBar />
          <GameBetControls>
            <template
              v-if="store.currentDef?.family === 'pachislo'"
              #pachislo-controls
            >
              <GamePachisloControls />
            </template>
          </GameBetControls>
        </div>
      </GameTheaterStage>
      <aside class="space-y-3">
        <GameSessionSidebar />
      </aside>
    </div>
  </div>
</template>

<style scoped>
/* One full-bleed cabinet shell for the two parked bespoke pages — each modifier
   sets only its backdrop and sidebar width. */
.cab-page {
  position: relative;
  min-height: 100%;
  padding: 24px 14px 40px;
  background: var(--cab-bg);
}
.cab-page-grid {
  max-width: 1100px;
  margin: 0 auto;
  display: grid;
  grid-template-columns: 1fr;
  gap: 16px;
  align-items: start;
}
@media (min-width: 1024px) {
  .cab-page-grid { grid-template-columns: minmax(0, 1fr) var(--cab-side, 300px); }
}
.cab-page-main { min-width: 0; }
.cab-page-side {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

/* The cabinet's scene is wider than the cabinet: it bleeds under the bar and panels. */
.own-cab { position: relative; min-height: 100%; padding-bottom: 32px; overflow: hidden; }
.own-cab-bar, .own-cab-panels { position: relative; z-index: 1; max-width: 1280px; margin: 0 auto; }
.own-cab-sound { position: relative; z-index: 1; justify-content: center; padding: 14px 14px 0; }
@media (min-width: 1200px) { /* beside the logo, where the scene has room */
  .own-cab-sound { position: absolute; left: 14px; top: 10px; flex-direction: column; align-items: flex-start; padding: 0; }
  .is-night > .own-cab-sound { top: 90px; } /* below the night's clock */
  .own-cab-broke ~ .own-cab-sound { position: relative; left: auto; top: auto; flex-direction: row; padding: 14px 14px 0; } /* under the machine instead */
}
.own-cab-free { position: relative; z-index: 1; max-width: 1050px; margin: 0 auto; padding: 14px 14px 0; }
.own-cab-bar { padding: 8px 14px; }
.own-cab-broke { position: relative; z-index: 1; max-width: 1252px; margin: 10px auto 0; }
.own-cab-bar + .own-cab-tools { padding-top: 0; }
/* a night on a phone: the tools wait below the machine, so Spin stays on the screen */
@media (max-width: 520px) {
  .is-night { display: flex; flex-direction: column; }
  .is-night > * { flex: none; width: 100%; }
  .is-night > .own-cab-tools { order: 1; padding-top: 14px; }
  .is-night > .own-cab-sound { order: 2; }
  .is-night > .own-cab-panels { order: 3; }
}
.own-cab-main { display: grid; grid-template-columns: minmax(0, 1fr); gap: 12px; }
.own-cab-solid { border-radius: .75rem; background: #0a0a0a; }
.own-cab-panels { padding: 20px 14px 0; display: grid; grid-template-columns: minmax(0, 1fr); gap: 12px; align-items: start; }
@media (min-width: 1024px) {
  .own-cab-panels { grid-template-columns: minmax(0, 1fr) 320px; }
}

/* Stop & Lock 777 — steel-room backdrop */
.cab-page--sl { --cab-bg: radial-gradient(120% 90% at 50% 0%, #3a4250 0%, #20252e 42%, #0c0f15 100%); }
/* Flameout 21 — the demo's green-felt backdrop */
.cab-page--l21 { --cab-bg: radial-gradient(120% 90% at 50% 0%, #15725a 0%, #0c4a37 38%, #04221a 100%); }
</style>
