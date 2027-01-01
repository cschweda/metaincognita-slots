<!-- app/components/floor/FloorWelcome.vue -->
<!-- Lulu's offer to newcomers, a night out, and the way to the passport. -->
<script setup lang="ts">
import { BALLY_DEFS, LULU } from '~/components/cabinet/bally/art'
import { artUri } from '~/components/cabinet/svg'
import { useTour } from '~/composables/useTour'
import { FLOOR } from '~/machines'
import { useSlotsStore } from '~/stores/slots'
import { useTrophyStore } from '~/stores/trophies'
import { TROPHIES } from '~/utils/trophies'

const portrait = artUri(BALLY_DEFS, LULU)
const { offered, start, dismiss } = useTour()
const trophies = useTrophyStore()
const store = useSlotsStore()
</script>

<template>
  <div class="welcome">
    <div
      v-if="offered"
      class="offer"
      data-test="tour-offer"
    >
      <img
        :src="portrait"
        alt=""
      >
      <p><b>New to slots?</b> Lulu will show you around. It takes about two minutes.</p>
      <div class="row">
        <button
          type="button"
          class="go"
          data-test="tour-start"
          @click="start"
        >
          Start here
        </button>
        <button
          type="button"
          @click="dismiss"
        >
          No thanks
        </button>
      </div>
    </div>
    <div class="doors">
      <NuxtLink
        v-if="store.night === null"
        to="/night"
        class="pass"
        data-test="night-door"
      >
        <span>Have a night out with $200</span>
      </NuxtLink>
      <NuxtLink
        to="/trophies"
        class="pass"
        data-test="passport-link"
      >
        <AppTrophyCup tier="gold" />
        <span>Passport: {{ trophies.stamps.length }} of {{ FLOOR.length }} machines, {{ trophies.earned.length }} of {{ TROPHIES.length }} trophies</span>
      </NuxtLink>
    </div>
  </div>
</template>

<style scoped>
.welcome { display: flex; flex-direction: column; align-items: center; gap: 14px; }
.offer { display: flex; align-items: center; gap: 10px 18px; max-width: 760px; padding: 8px 24px 8px 10px; border: 4px solid #ff3a9a; border-radius: 28px; background: #fffaf0; color: #2a0a30; box-shadow: 0 0 34px #ff3a9a99; }
.offer img { width: 96px; margin: -26px 0 0; }
.offer p { flex: 1 1 200px; font-size: 17px; line-height: 1.35; }
.row { display: flex; flex-wrap: wrap; gap: 4px 8px; }
button { min-height: 44px; padding: 6px 14px; border-radius: 24px; font-weight: 600; cursor: pointer; color: #5a3a60; }
.go { padding: 8px 24px; background: #a0186a; color: #fff; font-size: 17px; }
button:focus-visible { outline: 3px solid #1f4fa8; outline-offset: 2px; }
.doors { display: flex; flex-wrap: wrap; justify-content: center; gap: 8px 12px; }
.pass { display: flex; align-items: center; gap: 12px; min-height: 44px; padding: 6px 22px 6px 16px; border: 3px solid #ffd24a; border-radius: 28px; background: #12062eee; color: #fff; font-size: 15px; font-weight: 600; }
.pass:hover { background: #2a0a48; }
.pass:focus-visible { outline: 3px solid #29e0ff; outline-offset: 3px; }
.pass svg { flex: none; width: 28px; }
@media (max-width: 640px) {
  .offer { display: grid; grid-template-columns: 76px minmax(0, 1fr); padding: 10px 14px 10px 6px; }
  .offer img { width: 82px; margin: 0; }
  .row { grid-column: 1 / -1; justify-content: center; }
}
</style>
