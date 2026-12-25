<!-- app/pages/back-room.vue -->
<!-- The back room: three machines from the 1970s, and nobody else. A click on one
     pulls its handle. -->
<script setup lang="ts">
import { computed, onMounted } from 'vue'
import { BALLY_DEFS } from '~/components/cabinet/bally/art'
import { GIANT, multiplier, ROOM_DEFS, threeLine } from '~/components/cabinet/bally/roomArt'
import BuffetMenu from '~/components/floor/BuffetMenu.vue'
import KenoBoard from '~/components/floor/KenoBoard.vue'
import NeonSign from '~/components/floor/NeonSign.vue'
import VisitTicket from '~/components/floor/VisitTicket.vue'
import NightBar from '~/components/night/NightBar.vue'
import { initMachineState } from '~/engine'
import type { DualProgressiveState, SingleProgressiveState } from '~/engine'
import { FLOOR } from '~/machines'
import { useSlotsStore } from '~/stores/slots'
import { useTrophyStore } from '~/stores/trophies'
import { unlockAudio } from '~/utils/audio'
import { carryPull } from '~/utils/firstPull'
import { formatCents } from '~/utils/format'

/** all eight taken in Las Vegas in May 1972: see public/photos/CREDITS.md */
const PHOTOS = ['strip', 'cowboy', 'nugget-tall', 'motel', 'nugget', 'swirl', 'casino', 'blur']
const store = useSlotsStore()

// The signs show the real jackpots: the ones you left behind, or the ones they start at.
const find = (id: string) => FLOOR.find(d => d.id === id)!
const meter = (id: string) => (store.machineStates[id] ?? initMachineState(find(id))).progressive
const machines = computed(() => {
  const three = meter('series-e-3line') as DualProgressiveState
  const mult = meter('series-e-multiplier') as SingleProgressiveState
  const drawn = {
    'series-e-3line': threeLine(three.upper, three.lower, three.live),
    'big-lulu': GIANT,
    'series-e-multiplier': multiplier(mult.value)
  }
  return Object.entries(drawn).map(([id, art]) => {
    const def = find(id)
    return { id, name: def.name, price: formatCents((store.settings.betsByMachine[id] ?? def.maxCoins) * def.denominationCents), ...art }
  })
})

/** One click, one spin: the machine opens with its reels already turning. */
function pull(id: string): void {
  unlockAudio()
  store.enterMachine(id)
  carryPull(id)
  void navigateTo('/game')
}
onMounted(() => {
  if (store.phase === 'floor' && store.peekSavedSession()) store.resume()
  useTrophyStore().earn('beads')
})
</script>

<template>
  <div class="room">
    <!-- eslint-disable vue/no-v-html -->
    <svg
      width="0"
      height="0"
      class="absolute"
      aria-hidden="true"
    ><defs v-html="BALLY_DEFS + ROOM_DEFS" /></svg>
    <div
      class="carpet"
      aria-hidden="true"
    />
    <div
      class="dark"
      aria-hidden="true"
    />
    <div
      class="smoke"
      aria-hidden="true"
    >
      <i /><i /><i />
    </div>

    <div class="inner">
      <NightBar />
      <VisitTicket />
      <h1 class="title">
        <span class="sr-only">The back room</span>
        <NeonSign words="THE BACK ROOM" />
      </h1>
      <p class="sub">
        Nobody's been in for years. Pull a handle.
      </p>
      <ul
        class="photos"
        aria-hidden="true"
      >
        <li
          v-for="(p, i) in PHOTOS"
          :key="p"
          :style="{ '--t': `${(i * 5) % 9 - 4}deg`, '--d': `${(i * 13) % 22}px` }"
        >
          <img
            :src="`/photos/vegas-${p}.webp`"
            alt=""
          >
        </li>
      </ul>

      <div class="stand">
        <div
          v-for="m in machines"
          :key="m.id"
          class="spot"
          :class="{ 'is-lulu': m.id === 'big-lulu' }"
        >
          <KenoBoard
            v-if="m.id === 'series-e-3line'"
            class="relic"
          />
          <BuffetMenu
            v-else-if="m.id === 'series-e-multiplier'"
            class="relic"
          />
          <button
            type="button"
            class="machine"
            :data-test="`pull-${m.id}`"
            @click="pull(m.id)"
          >
            <svg
              :viewBox="m.box"
              aria-hidden="true"
              v-html="m.body"
            />
            <span class="go">Pull<span class="sr-only"> the handle on {{ m.name }}</span>: {{ m.price }}</span>
          </button>
        </div>
      </div>
      <!-- eslint-enable vue/no-v-html -->
      <p class="out">
        <NuxtLink
          to="/"
          class="pill"
        >
          Back to the bright lights
        </NuxtLink>
      </p>
    </div>
  </div>
</template>

<style scoped>
.room { position: relative; min-height: 100%; overflow: clip; color: #f7e3b5; background: radial-gradient(ellipse 60% 46% at 50% 30%, #ffb45a40, #0000), repeating-linear-gradient(90deg, #4a2412 0 58px, #2c140a 58px 62px, #532b17 62px 116px, #2c140a 116px 120px); }
.carpet { position: absolute; left: -60%; right: -60%; bottom: -100px; height: 460px; transform: perspective(560px) rotateX(58deg); background: radial-gradient(circle at 50% 50%, #e07a22 0 17px, #6a1f12 17px 32px, #c4461c 32px 46px, #0000 46px) 0 0/112px 112px, radial-gradient(circle at 50% 50%, #d89a2a 0 13px, #4a1a10 13px 30px, #0000 30px) 56px 56px/112px 112px, #7a2614; }
.dark { position: absolute; inset: 0; background: radial-gradient(ellipse 75% 70% at 50% 52%, #0000 40%, #0b0402d9); }
.smoke i { position: absolute; width: 640px; height: 230px; border-radius: 50%; background: radial-gradient(ellipse, #ffe6c42e, #0000 68%); filter: blur(16px); translate: 20vw 0; }
.smoke i:nth-child(1) { top: 60px; }
.smoke i:nth-child(2) { top: 240px; animation-duration: 38s !important; animation-delay: -14s; }
.smoke i:nth-child(3) { top: 420px; animation-duration: 31s !important; animation-delay: -22s; }
.inner { position: relative; max-width: 1440px; margin: 0 auto; padding: 22px 16px 34px; }
.title { width: min(700px, 100%); margin: 8px auto 0; }
.sub { text-align: center; font-size: 17px; text-shadow: 0 1px 4px #000; }
.photos { display: flex; justify-content: center; gap: 14px; margin-top: 16px; }
.photos li { flex: 0 1 160px; rotate: var(--t); translate: 0 var(--d); }
.photos img { display: block; width: 100%; aspect-ratio: 4 / 3; object-fit: cover; border: 7px solid #ecdcb0; border-bottom-width: 18px; filter: sepia(.35); box-shadow: 0 8px 18px #000a; }
.stand { display: grid; grid-template-columns: minmax(0, 250px) minmax(0, 850px) minmax(0, 265px); justify-content: center; align-items: end; gap: 16px; margin-top: 44px; }
.spot { display: grid; gap: 34px; }
.machine { position: relative; display: block; width: 100%; padding-bottom: 62px; cursor: pointer; }
.machine svg { display: block; width: 100%; overflow: visible; filter: drop-shadow(0 22px 20px #000c); }
.go { position: absolute; left: 50%; bottom: 0; translate: -50% 0; width: max-content; padding: 7px 24px 8px; border-radius: 26px; background: #ffb24a; color: #2b130a; font: 700 18px/1.15 system-ui, sans-serif; }
.machine:hover .go { background: #ffd08a; }
.machine:focus-visible { outline: 4px solid #fff; outline-offset: 6px; border-radius: 12px; }
.out { margin-top: 40px; text-align: center; }
.pill { display: inline-block; padding: 10px 22px; border: 2px solid #a8683a; border-radius: 24px; background: #1c0c06e0; }
.pill:hover { border-color: #ffb24a; }
.pill:focus-visible { outline: 3px solid #fff; outline-offset: 3px; }
@media (max-width: 760px) {
  .photos { display: grid; grid-template-columns: repeat(4, 1fr); gap: 16px 8px; }
  .photos img { border-width: 4px; border-bottom-width: 11px; }
  .stand { grid-template-columns: repeat(2, minmax(0, 330px)); gap: 34px 14px; }
  .is-lulu { order: -1; grid-column: 1 / -1; }
  .spot { gap: 22px; }
  .go { padding-inline: 16px; }
}
@media (prefers-reduced-motion: no-preference) {
  .smoke i { translate: none; animation: drift 26s linear infinite; }
  .machine svg { transition: transform .3s cubic-bezier(.2, .8, .3, 1); }
  .machine:hover svg { transform: translateY(-5px); }
  .is-lulu :deep(.rm-bulb) { animation: chase 1.2s steps(1) infinite; }
  .is-lulu :deep(.rm-b1) { animation-delay: -.4s; }
  .is-lulu :deep(.rm-b2) { animation-delay: -.8s; }
}
@keyframes drift { from { transform: translateX(-660px); } to { transform: translateX(110vw); } }
@keyframes chase { 0% { fill: #fff3c4; } 34% { fill: #d98a2a; } }
</style>
