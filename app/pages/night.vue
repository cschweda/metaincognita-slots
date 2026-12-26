<!-- app/pages/night.vue -->
<!-- The end of a night out: one postcard. Without one, the invitation to a night. -->
<script setup lang="ts">
import { computed } from 'vue'
import NightBar from '~/components/night/NightBar.vue'
import NightInvite from '~/components/night/NightInvite.vue'
import NightPostcard from '~/components/night/NightPostcard.vue'
import { walkIn } from '~/composables/useNight'
import { useSlotsStore } from '~/stores/slots'
import { useTrophyStore } from '~/stores/trophies'

const route = useRoute()
const store = useSlotsStore()
const trophies = useTrophyStore()
if (store.phase === 'floor' && store.peekSavedSession()) store.resume()
const card = computed(() => trophies.postcards.find(p => String(p.id) === route.query.card) ?? null)
</script>

<template>
  <div class="page">
    <NightPostcard
      v-if="card"
      :key="card.id"
      :card="card"
    />
    <template v-else>
      <h1 class="sr-only">
        A night out
      </h1>
      <NightInvite v-if="store.night === null" />
      <NightBar v-else />
    </template>
    <div class="row">
      <button
        v-if="card && store.night === null"
        type="button"
        data-test="again"
        @click="walkIn(card.goalCents)"
      >
        Have another night
      </button>
      <NuxtLink to="/">
        {{ store.night === null ? 'Back to the floor' : 'Back to your night' }}
      </NuxtLink>
      <NuxtLink
        v-if="card"
        to="/trophies#postcards-h"
      >
        All your postcards
      </NuxtLink>
    </div>
  </div>
</template>

<style scoped>
.page { min-height: 100%; padding: 30px 14px 48px; overflow-x: clip; background: linear-gradient(#1b0b2e, #3b1230 60%, #5a1c22); }
.row { display: flex; flex-wrap: wrap; justify-content: center; gap: 12px; margin-top: 28px; }
.row > * { display: inline-grid; place-items: center; min-height: 48px; padding: 8px 26px; border: 2px solid #ffb24a; border-radius: 26px; color: #f7e3b5; font-size: 17px; font-weight: 700; cursor: pointer; }
.row button { background: #ffb24a; color: #2b130a; }
.row > *:hover { border-color: #fff; }
.row > *:focus-visible { outline: 3px solid #fff; outline-offset: 3px; }
</style>
