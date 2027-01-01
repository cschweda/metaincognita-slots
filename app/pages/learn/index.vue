<!-- app/pages/learn/index.vue -->
<script setup lang="ts">
import { FLOOR_ART } from '~/components/floor/floorArt'
import CrowdPicture from '~/components/lab/CrowdPicture.vue'
import { useTrophyStore } from '~/stores/trophies'
import { SHELVES } from '~/utils/pamphlets'

const trophies = useTrophyStore()
</script>

<template>
  <div class="rack">
    <div class="wide">
      <header>
        <h1>Take one. They're free.</h1>
        <p>What casinos never print on a brochure. Each one takes a few minutes, and answers the question on its cover.</p>
      </header>
      <section
        v-for="(s, i) in SHELVES"
        :key="s.name"
      >
        <h2>{{ s.name }}</h2>
        <div class="row">
          <NuxtLink
            v-for="p in s.pamphlets"
            :key="p.to"
            :to="p.to"
            class="leaflet"
            data-test="pamphlet"
            :style="{ background: p.paper, color: p.ink }"
          >
            <b>{{ p.question }}</b>
            <img
              :src="FLOOR_ART[p.art]!.hero"
              alt=""
            >
            <span
              v-if="trophies.lessons.includes(p.to)"
              class="read"
              data-test="lesson-done"
            >Read</span>
          </NuxtLink>
          <NuxtLink
            v-if="i === 0"
            to="/sim-lab"
            class="poster"
          >
            <b>Watch 1,000 people play</b>
            <CrowdPicture
              :parts="[42, 6, 12]"
              :per-row="10"
              aria-hidden="true"
            />
            <span>Open the count room</span>
          </NuxtLink>
        </div>
        <div class="lip" />
      </section>
    </div>
  </div>
</template>

<style scoped>
.rack { min-height: 100%; padding: 30px max(4vw, 14px) 60px; background: repeating-linear-gradient(90deg, #4a2816 0 3px, #6b3c20 3px 74px, #5f341b 74px 150px); color: #f9ecd2; }
.wide { max-width: 1180px; margin: auto; }
header { display: flex; flex-wrap: wrap; align-items: end; gap: 8px 32px; }
h1 { font: 400 clamp(32px, 5vw, 50px)/1.08 var(--font-sign); text-wrap: balance; }
header p { max-width: 44ch; font-size: 17px; }
section { margin-top: 30px; }
h2 { margin-bottom: 12px; font: 400 20px/1.2 Bungee, sans-serif; color: #ffe2a0; }
.row { display: grid; grid-template-columns: repeat(auto-fill, minmax(184px, 1fr)); align-items: end; gap: 18px; padding: 16px 16px 0; border-radius: 10px 10px 0 0; background: #1c0d07; }
.lip { height: 26px; border-radius: 0 0 8px 8px; background: linear-gradient(#a9683a, #7c4622); box-shadow: 0 12px 18px #0007; }
.leaflet { position: relative; display: flex; flex-direction: column; aspect-ratio: .72; min-width: 0; overflow: hidden; padding: 14px 14px 0; border-radius: 4px 4px 0 0; box-shadow: inset 7px 0 0 #0000001c, 4px 0 12px #0008; transition: translate .18s; }
b { font: 400 22px/1.1 var(--font-sign); text-wrap: balance; }
.leaflet img { width: 88%; aspect-ratio: 1; min-height: 0; margin: auto auto -6%; object-fit: contain; filter: drop-shadow(0 4px 0 #0003); }
.read { position: absolute; right: 8px; bottom: 10px; padding: 1px 8px; border: 2px solid #1a6b2e; border-radius: 6px; background: #fffaf0; color: #1a6b2e; font-weight: 700; font-size: 14px; rotate: -6deg; }
.poster { align-self: stretch; display: flex; flex-direction: column; justify-content: space-between; gap: 10px; margin-bottom: 16px; padding: 14px 16px; border-radius: 6px; background: #0d4a45; }
.poster span { font-weight: 700; color: #ffc93c; }
.poster :deep(canvas) { max-width: 190px; }
:focus-visible { outline: 3px solid #ffd24a; outline-offset: 3px; }
@media (hover: hover) { .leaflet:hover { translate: 0 -10px; } }
@media (max-width: 640px) {
  .row { grid-template-columns: 1fr 1fr; gap: 12px; padding: 12px 12px 0; }
  b { font-size: 19px; }
  .poster { grid-column: 1 / -1; }
}
@media (prefers-reduced-motion: reduce) { .leaflet { transition: none; } }
</style>
