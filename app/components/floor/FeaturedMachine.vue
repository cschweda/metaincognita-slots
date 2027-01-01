<!-- app/components/floor/FeaturedMachine.vue -->
<!-- Big, gaudy "Featured machine" card for the floor. DATA-DRIVEN: the def
     comes from utils/featured.ts, which changes it on every load and every new
     session; the words come from featuredCopy.ts, the scene from floorArt.ts. -->
<script setup lang="ts">
import { computed } from 'vue'
import { useSlotsStore } from '~/stores/slots'
import { FEATURED_COPY } from './featuredCopy'
import { FLOOR_ART } from './floorArt'
import MachineScreen from './MachineScreen.vue'
import type { MachineDef } from '~/engine'

const props = defineProps<{ def: MachineDef }>()
const store = useSlotsStore()

const copy = computed(() => FEATURED_COPY[props.def.id] ?? {
  title: props.def.name.toUpperCase(),
  tagline: '',
  facts: [],
  playLabel: `Play ${props.def.name}`,
  meta: ''
})

const art = computed(() => FLOOR_ART[props.def.id]!)

function play() {
  // The headliner fronts a cold floor too, so entering it may have to open the
  // session first (free play walks up without one).
  store.enterMachine(props.def.id)
  navigateTo('/game')
}
</script>

<template>
  <!-- No aria-label: the accessible name IS the visible content (eyebrow +
       title + tag), which keeps WCAG 2.5.3 label-in-name exact. -->
  <button
    class="feat"
    :style="{ '--trim': art.trim, '--glow': art.glow, '--logo': art.logo }"
    @click="play"
  >
    <MachineScreen
      :art="art"
      class="feat-screen"
    />
    <span class="feat-say">
      <span class="feat-eyebrow">★ Featured machine</span>
      <!-- real spaces (not &nbsp;) so the visible text matches the accessible name -->
      <span class="feat-title">{{ copy.title }}</span>
      <span class="feat-tag">{{ copy.tagline }}</span>
      <span class="feat-facts">
        <span
          v-for="(f, i) in copy.facts"
          :key="i"
        >{{ f }}</span>
      </span>
      <span class="feat-play">{{ copy.playLabel }}</span>
      <span class="feat-meta">{{ copy.meta }}</span>
    </span>
  </button>
</template>

<style scoped>
.feat { display: grid; grid-template-columns: 1.1fr 1fr; width: 100%; padding: 12px; gap: 12px; color: #fff; border-radius: 34px; background: linear-gradient(115deg, #fff, var(--trim) 12%, #7c3aed 34%, #29c8f0 52%, var(--trim) 74%, #fff 90%, var(--trim)); box-shadow: 0 0 70px var(--glow), 0 34px 50px -18px var(--glow); transition: transform .16s, box-shadow .2s; }
.feat:hover { box-shadow: 0 0 110px var(--glow), 0 34px 50px -18px var(--glow); }
.feat:focus-visible { outline: 4px solid #fff; outline-offset: 4px; }
.feat-screen { min-height: 270px; border-radius: 24px; box-shadow: 0 0 0 4px #14062a; }
.feat-say { display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 9px; padding: 16px 20px; text-align: center; border-radius: 24px; background: radial-gradient(circle at 50% 0, #6a1a78, #1c0836 70%); box-shadow: 0 0 0 4px #14062a; }
.feat-eyebrow { padding: 6px 18px; border-radius: 99px; background: linear-gradient(#fff6c8, #ffd24a 60%, #f0a81a); color: #2a1500; font: 14px/1.2 Bungee, sans-serif; letter-spacing: 1px; text-transform: uppercase; }
.feat-title { font: 44px/.98 Bungee, sans-serif; background: var(--logo); -webkit-background-clip: text; background-clip: text; color: transparent; filter: drop-shadow(0 3px 0 #0009) drop-shadow(0 0 18px var(--glow)); }
.feat-tag { max-width: 42ch; font-size: 16px; font-weight: 600; line-height: 1.45; text-wrap: balance; }
.feat-facts { display: grid; gap: 5px; font-size: 13px; line-height: 1.4; color: #f0e2ff; }
.feat-play { padding: 15px 30px 13px; border: 4px solid #fff3a8; border-radius: 99px; font: 22px/1 Bungee, sans-serif; text-transform: uppercase; background: radial-gradient(circle at 40% 0, #f0385a, #c00a30 60%, #86001e); box-shadow: 0 6px 0 #4a0010, 0 0 30px #ff2a5a; }
.feat-meta { font-size: 12px; color: #e6daf8; }
@media (max-width: 860px) {
  .feat { grid-template-columns: 1fr; padding: 9px; gap: 9px; border-radius: 28px; }
  .feat-screen { min-height: 0; aspect-ratio: 16 / 10; }
  .feat-say { padding: 18px 14px; }
  .feat-title { font-size: 32px; }
  .feat-facts { display: none; } /* the machine tells you itself; here it would push the others off the screen */
  .feat-play { font-size: 18px; padding: 13px 22px 12px; }
}
@media (prefers-reduced-motion: no-preference) {
  .feat:hover { transform: translateY(-4px); }
  .feat:hover :deep(.ms-hero) { scale: 1.08; }
  .feat-play { animation: feat-pulse 1.5s ease-in-out infinite alternate; }
}
@keyframes feat-pulse { to { box-shadow: 0 6px 0 #4a0010, 0 0 54px #ff5a8a; } }
</style>
