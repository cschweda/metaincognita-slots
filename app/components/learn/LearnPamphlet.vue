<!-- app/components/learn/LearnPamphlet.vue -->
<!-- A lesson, printed as an old casino pamphlet: its question on the cover, the answer inside. -->
<script setup lang="ts">
import { computed } from 'vue'
import { FLOOR_ART } from '~/components/floor/floorArt'
import { PAMPHLETS } from '~/utils/pamphlets'

const props = defineProps<{ to: string }>()
const at = computed(() => PAMPHLETS.findIndex(p => p.to === props.to))
const me = computed(() => PAMPHLETS[at.value]!)
const next = computed(() => PAMPHLETS[(at.value + 1) % PAMPHLETS.length]!)
</script>

<template>
  <div class="pamphlet-page">
    <NuxtLink
      to="/learn"
      class="back"
    >
      ← Back to the rack
    </NuxtLink>
    <article class="pamphlet">
      <header :style="{ background: me.paper, color: me.ink }">
        <h1>{{ me.question }}</h1>
        <img
          :src="FLOOR_ART[me.art]!.hero"
          alt=""
        >
      </header>
      <div class="inside">
        <slot />
      </div>
      <footer>
        <NuxtLink
          :to="next.to"
          data-test="next-pamphlet"
          :style="{ background: next.paper, color: next.ink }"
        >
          <span>Take another</span>
          <b>{{ next.question }}</b>
        </NuxtLink>
      </footer>
    </article>
  </div>
</template>

<style>
.pamphlet-page { min-height: 100%; padding: 16px max(4vw, 12px) 56px; background: #b93d25; }
.pamphlet-page > .back { display: block; width: fit-content; max-width: 860px; margin: 0 auto 12px; padding: 8px 14px; border-radius: 20px; background: #33130a; color: #fff6e0; font-weight: 600; font-size: 15px; }
.pamphlet {
  /* the app's greys and brights, redone as ink on paper, so shared parts can be printed here too */
  --ui-color-neutral-100: #33130a; --ui-color-neutral-200: #33130a; --ui-color-neutral-300: #33130a;
  --ui-color-neutral-400: #6b4433; --ui-color-neutral-500: #6b4433;
  --ui-color-neutral-700: #33130a55; --ui-color-neutral-800: #33130a33; --ui-color-neutral-900: #ffe9b8;
  --ui-text: #33130a; --ui-text-muted: #6b4433; --ui-primary: #8e1f4f; --ui-bg: #fff6e0;
  max-width: 860px; margin: 0 auto; overflow: hidden; border-radius: 6px;
  background: #fff6e0; color: #33130a; font-size: 17px; line-height: 1.55; box-shadow: 0 20px 46px #0007;
}
.pamphlet > header { display: grid; grid-template-columns: 1.6fr 1fr; align-items: center; gap: 20px; padding: 26px clamp(18px, 6vw, 54px); }
.pamphlet > header h1 { font: 400 clamp(32px, 5vw, 50px)/1.08 var(--font-sign); text-wrap: balance; }
.pamphlet > header img { width: min(100%, 210px); aspect-ratio: 1; margin: auto; object-fit: contain; }
.pamphlet .inside { display: grid; gap: 40px; padding: 34px clamp(18px, 6vw, 54px) 40px; }
.pamphlet .inside > *, .pamphlet section > * { min-width: 0; }
.pamphlet section { display: grid; gap: 16px; }
.pamphlet h2 { font: 400 clamp(24px, 3.2vw, 31px)/1.12 var(--font-sign); text-wrap: balance; }
.pamphlet h3 { font-weight: 700; }
.pamphlet p { max-width: 64ch; }
.pamphlet .inside a { color: #8e1f4f; font-weight: 600; text-decoration: underline; text-underline-offset: 3px; }
.pamphlet .inside a.go { display: inline-grid; place-items: center; justify-self: start; min-height: 46px; padding: 8px 24px; border-radius: 24px; background: #8e1f4f; color: #fff; font-weight: 700; text-decoration: none; }
.pamphlet .figure { padding: 16px 20px; border-radius: 8px; background: #ffe3a1; }
.pamphlet .figure b { display: block; font: 400 clamp(26px, 5vw, 38px)/1.1 Bungee, sans-serif; color: #a12a14; overflow-wrap: anywhere; }
.pamphlet .scroll { overflow-x: auto; }
.pamphlet table { width: 100%; font-size: 15px; font-variant-numeric: tabular-nums; }
.pamphlet th { padding: 5px 0; color: #6b4433; text-align: left; vertical-align: bottom; line-height: 1.25; }
.pamphlet td { padding: 6px 0; border-top: 1px solid #33130a2b; }
.pamphlet :is(th, td):not(:first-child) { padding-left: 14px; text-align: right; }
.pamphlet details { border-top: 2px solid #33130a33; }
.pamphlet summary { min-height: 44px; padding: 10px 0; font-weight: 700; cursor: pointer; }
.pamphlet details > div { display: grid; gap: 14px; padding-bottom: 10px; font-size: 16px; }
.pamphlet details > div > * { min-width: 0; }
.pamphlet dt { font-weight: 700; }
.pamphlet .picks { display: flex; flex-wrap: wrap; gap: 8px; }
.pamphlet .picks button { min-width: 44px; min-height: 44px; padding: 4px 14px; border: 2px solid #8e1f4f; border-radius: 22px; color: #8e1f4f; font-weight: 700; cursor: pointer; }
.pamphlet .picks button[aria-pressed=true] { background: #8e1f4f; color: #fff; }
.pamphlet footer a { display: block; padding: 20px clamp(18px, 6vw, 54px); }
.pamphlet footer b { display: block; font: 400 24px/1.15 var(--font-sign); }
.pamphlet-page :focus-visible { outline: 3px solid #1d4f91; outline-offset: 3px; }
@media (max-width: 560px) {
  .pamphlet > header { grid-template-columns: 1fr 92px; gap: 10px; }
  .pamphlet > header h1 { font-size: clamp(25px, 8vw, 32px); }
  .pamphlet table { font-size: 14px; }
  .pamphlet :is(th, td):not(:first-child) { padding-left: 8px; overflow-wrap: anywhere; }
}
</style>
