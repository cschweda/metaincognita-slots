<!-- app/pages/trophies.vue -->
<script setup lang="ts">
import { computed, onMounted } from 'vue'
import { FLOOR_ART } from '~/components/floor/floorArt'
import { useTour } from '~/composables/useTour'
import { FLOOR } from '~/machines'
import { useSlotsStore } from '~/stores/slots'
import { useTrophyStore } from '~/stores/trophies'
import { eraOf } from '~/utils/era'
import { formatCents } from '~/utils/format'
import { LESSONS, TROPHIES } from '~/utils/trophies'

const INKS = ['#b3123f', '#7a2a9a', '#0b6a5a', '#9a4500', '#1f4fa8']
const trophies = useTrophyStore()
const { start } = useTour()
const pages = computed(() => FLOOR.map((d, i) => ({
  id: d.id,
  name: d.name,
  art: FLOOR_ART[d.id]?.hero,
  era: eraOf(d.id),
  stamped: trophies.stamps.includes(d.id),
  style: { '--ink': INKS[i % INKS.length], '--tilt': `${(i * 7) % 24 - 12}deg` }
})))
const shelf = computed(() => TROPHIES.map(t => ({
  ...t,
  earned: trophies.earned.includes(t.id),
  progress: t.id === 'passport' ? `${trophies.stamps.length} of ${FLOOR.length}` : t.id === 'professor' ? `${trophies.lessons.length} of ${LESSONS.length}` : t.id === 'answers' ? `${Object.keys(trophies.answers).length} of ${FLOOR.length}` : ''
})))
const guesses = computed(() => FLOOR.flatMap((d) => {
  const a = trophies.answers[d.id]
  return a ? [{ id: d.id, name: d.name, guess: a.guess, real: a.real.toFixed(2), off: Math.abs(a.guess - a.real).toFixed(2) }] : []
}))
const cards = computed(() => trophies.postcards.map(c => ({
  id: c.id,
  date: new Date(c.id).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }),
  result: c.netCents > 0 ? `${formatCents(c.netCents)} ahead` : c.netCents < 0 ? `Cost you ${formatCents(-c.netCents)}` : 'Broke even'
})).reverse())
/** All the nights together: any one of them can be lucky. */
const nights = computed(() => {
  const all = trophies.postcards
  const net = all.reduce((sum, c) => sum + c.netCents, 0)
  const ahead = all.filter(c => c.netCents > 0).length
  return `You came home ahead from ${ahead} of ${all.length} nights. Altogether ${net === 0 ? 'you\'re even' : `you're ${formatCents(Math.abs(net))} ${net > 0 ? 'ahead' : 'down'}`}.`
})
const store = useSlotsStore()
onMounted(() => {
  // Without this, a stamp clicked after a reload would open a new session over the saved one.
  if (store.phase === 'floor' && store.peekSavedSession()) store.resume()
})
function visit(id: string): void {
  store.enterMachine(id)
  void navigateTo('/game')
}
</script>

<template>
  <div class="trophies">
    <div class="inner">
      <h1>Passport and trophies</h1>
      <p class="lead">
        Play a machine once and it stamps your passport. Every trophy is for trying or learning something. None needs a bigger bet, a long session or a big win.
      </p>

      <section
        class="book"
        aria-labelledby="passport-h"
      >
        <h2 id="passport-h">
          Your passport: {{ trophies.stamps.length }} of {{ FLOOR.length }}
        </h2>
        <p>Click a circle to go to its machine.</p>
        <ul class="stamps">
          <li
            v-for="p in pages"
            :key="p.id"
            :class="{ 'is-stamped': p.stamped }"
            :style="p.style"
            data-test="stamp"
          >
            <AppPassportStamp
              :name="p.name"
              :era="p.era"
              :stamped="p.stamped"
              :art="p.art"
              @click="visit(p.id)"
            />
            <span aria-hidden="true">{{ p.name }}</span>
          </li>
        </ul>
      </section>

      <section aria-labelledby="postcards-h">
        <h2 id="postcards-h">
          Your postcards: {{ cards.length }}
        </h2>
        <p class="lead">
          One from every night out: $200, four hours, and how it ended.
          <strong
            v-if="cards.length > 1"
            data-test="nights-total"
          >{{ nights }}</strong>
        </p>
        <ul class="cards">
          <li
            v-for="c in cards"
            :key="c.id"
          >
            <NuxtLink
              :to="`/night?card=${c.id}`"
              data-test="postcard-link"
            >
              <span aria-hidden="true">Metaincognita</span>
              <b>{{ c.result }}</b> {{ c.date }}
            </NuxtLink>
          </li>
          <li v-if="cards.length === 0">
            <NuxtLink to="/night">
              <span aria-hidden="true">Wish you were here</span>
              <b>Have a night out</b> Get your first postcard
            </NuxtLink>
          </li>
        </ul>
      </section>

      <section aria-labelledby="guesses-h">
        <h2 id="guesses-h">
          Payback guesses: {{ guesses.length }}
        </h2>
        <p class="lead">
          For every $100 people bet, how much comes back? You get one guess per machine, after 25 spins on it.
        </p>
        <ul class="guesses">
          <li
            v-for="g in guesses"
            :key="g.id"
            data-test="guess-row"
          >
            <b>{{ g.name }}</b>
            <span>You said ${{ g.guess }}. It's ${{ g.real }}, so you were off by ${{ g.off }}.</span>
          </li>
        </ul>
      </section>

      <section aria-labelledby="shelf-h">
        <h2 id="shelf-h">
          Trophies: {{ trophies.earned.length }} of {{ TROPHIES.length }}
        </h2>
        <p class="lead">
          Click a trophy to spin it and see the back.
        </p>
        <ul class="shelf">
          <li
            v-for="t in shelf"
            :key="t.id"
            :class="{ 'is-earned': t.earned }"
            data-test="trophy"
          >
            <AppTrophySpin
              :tier="t.tier"
              :name="t.name"
              :earned="t.earned"
            />
            <div>
              <b>{{ t.name }}</b>
              <p>{{ t.how }}</p>
              <p class="tier">
                {{ t.tier }}{{ t.earned ? ', earned' : t.progress ? `, ${t.progress} so far` : '' }}
              </p>
            </div>
          </li>
        </ul>
      </section>

      <div class="foot">
        <NuxtLink
          to="/"
          class="to-floor"
          data-test="back-to-floor"
        >
          <UIcon
            name="i-lucide-arrow-left"
            aria-hidden="true"
          />
          Back to the floor
        </NuxtLink>
        <button
          type="button"
          data-test="tour-replay"
          @click="start"
        >
          Take Lulu's tour
        </button>
      </div>
      <p class="lead">
        Your passport, postcards and trophies are saved in this browser, so your phone and your computer each keep their own. Start over clears your money, not these. To move them, or to be safe, save a copy. Loading one adds to what is here and never takes anything away.
      </p>
      <AppKeepsakes />
      <!-- Well away from the way out, and plain, so nobody presses it by mistake -->
      <div
        v-if="trophies.earned.length + trophies.stamps.length + Object.keys(trophies.answers).length + cards.length > 0"
        class="wipe"
        data-test="wipe"
      >
        <AppClearAll />
      </div>
    </div>
  </div>
</template>

<style scoped>
.trophies { min-height: 100%; overflow-x: clip; background: #07323a; color: #fff; }
.inner { max-width: 1080px; margin: 0 auto; padding: 34px 16px 48px; display: grid; gap: 22px; }
h1 { font: clamp(28px, 6vw, 48px)/1.05 Bungee, sans-serif; }
h2 { font: clamp(20px, 3.6vw, 28px)/1.1 Bungee, sans-serif; }
.lead { max-width: 66ch; font-size: 16px; line-height: 1.5; }
.book { padding: 22px; border: 6px solid #c9a44e; border-radius: 20px; background: #f3e6c4; color: #2c2140; }
.stamps { display: grid; grid-template-columns: repeat(auto-fill, minmax(92px, 1fr)); gap: 16px 10px; margin-top: 18px; }
.stamps li { position: relative; display: flex; flex-direction: column; align-items: center; gap: 6px; font-size: 13px; font-weight: 600; line-height: 1.15; text-align: center; color: #5d4f66; }
.is-stamped { color: var(--ink) !important; }
.cards { display: grid; grid-template-columns: repeat(auto-fill, minmax(min(200px, 100%), 1fr)); gap: 14px; margin-top: 14px; }
.cards a { display: block; padding: 8px 8px 11px; background: #fbf0d3; color: #3a1a10; font-size: 15px; box-shadow: 0 6px 16px #0007; }
.cards a:hover { background: #fff; }
.cards a:focus-visible { outline: 3px solid #fff; outline-offset: 3px; }
.cards span { display: grid; place-items: center; height: 100px; margin-bottom: 8px; background: linear-gradient(#5a100a55, #2a060099), url('/photos/vegas-nugget.webp') center 45% / cover; color: #ffe9b0; font: 22px/1.1 var(--font-sign); text-shadow: 0 2px 0 #a8281a; }
.cards b { display: block; font-size: 17px; }
.guesses { display: grid; gap: 8px; margin-top: 12px; }
.guesses li { display: flex; flex-wrap: wrap; gap: 2px 16px; padding: 10px 16px; border-radius: 12px; background: #0f5563; }
.shelf { display: grid; grid-template-columns: repeat(auto-fill, minmax(min(300px, 100%), 1fr)); gap: 12px; margin-top: 14px; }
.shelf li { position: relative; display: grid; grid-template-columns: 50px minmax(0, 1fr); gap: 14px; align-items: center; padding: 12px 16px; border-radius: 16px; background: #0a3a43; }
.shelf .is-earned { background: #0f5563; }
.shelf b { font-size: 18px; }
.shelf p { font-size: 15px; line-height: 1.3; }
.tier::first-letter { text-transform: uppercase; }
.tier { color: #ffe27a; }
.foot { display: flex; flex-wrap: wrap; align-items: center; gap: 10px; }
.foot button, .to-floor { display: inline-flex; align-items: center; gap: 8px; min-height: 48px; padding: 6px 22px; border: 2px solid #ffd24a; border-radius: 26px; font-weight: 600; cursor: pointer; }
.foot button:hover { background: #0f5563; }
.foot .to-floor { background: #ffd24a; color: #2c2140; font-size: 18px; font-weight: 700; }
.foot .to-floor:hover { background: #ffe27a; }
.wipe { margin-top: 26px; padding-top: 18px; border-top: 1px solid #ffffff33; }
.foot button:focus-visible, .to-floor:focus-visible { outline: 3px solid #fff; outline-offset: 3px; }
@media (max-width: 520px) { .book { padding: 16px 10px; } }
</style>
