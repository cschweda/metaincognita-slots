<!-- app/components/night/NightPostcard.vue -->
<!-- The postcard home: how the night went, and how it went for a thousand other people
     who made the same stops with the same bets. -->
<script setup lang="ts">
import { computed, onMounted } from 'vue'
import { finishCard } from '~/composables/useNight'
import { FLOOR } from '~/machines'
import { formatCents } from '~/utils/format'
import { barOfNight, PEOPLE, PURSE_CENTS } from '~/utils/nightOut'
import type { Postcard } from '~/utils/nightOut'

const props = defineProps<{ card: Postcard }>()
const INKS = ['#b3123f', '#7a2a9a', '#0b6a5a', '#9a4500', '#1f4fa8', '#5a4a10']
const nameOf = (id: string): string => FLOOR.find(d => d.id === id)?.name ?? id

onMounted(() => void finishCard(props.card))
const net = computed(() => props.card.netCents)
const headline = computed(() => net.value > 0 ? `You went home ${formatCents(net.value)} ahead` : net.value < 0 ? `The night cost you ${formatCents(-net.value)}` : 'You broke even')
const date = computed(() => new Date(props.card.id).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }))
const places = computed(() => [...new Set(props.card.stops.map(s => s.id))])
/** Steady to the nearest dollar, an average and not a bill; to the cent when it's small. */
const average = computed(() => {
  const c = props.card.averageCents
  return c === null ? null : c < 1000 ? Math.round(c) : Math.round(c / 100) * 100
})
const madeIt = computed(() => props.card.goalCents !== null && net.value + PURSE_CENTS >= props.card.goalCents)
const crowd = computed(() => props.card.crowd)
const skewed = computed(() => crowd.value !== null && average.value !== null && average.value > 0 && crowd.value.medianCents < -average.value * 1.3)
const middle = computed(() => {
  const m = crowd.value?.medianCents ?? 0
  return m < 0 ? `lost ${formatCents(-m)}` : m > 0 ? `won ${formatCents(m)}` : 'broke even'
})
const mine = computed(() => crowd.value === null ? -1 : barOfNight(crowd.value, net.value))
const tallest = computed(() => Math.max(1, ...crowd.value?.bars ?? []))
const bars = computed(() => (crowd.value?.bars ?? []).map((n, i) => {
  const c = crowd.value!
  const lo = (c.from + i) * c.stepCents
  const range = i === c.bars.length - 1 ? `${formatCents(lo)} or more` : `${formatCents(lo)} to ${formatCents(lo + c.stepCents)}`
  return { n, up: lo >= 0, me: i === mine.value, height: `${Math.max(n > 0 ? 2 : 0, n / tallest.value * 100)}%`, title: `${n} ${n === 1 ? 'person' : 'people'}: ${range}` }
}))
/** where "even" falls along the bottom, in percent */
const even = computed(() => crowd.value === null ? 0 : -crowd.value.from / crowd.value.bars.length * 100)
</script>

<template>
  <article
    class="card"
    data-test="postcard"
  >
    <div class="front">
      <h1><small>Greetings from</small> Metaincognita<br>Casino</h1>
    </div>
    <div class="back">
      <div>
        <h2 data-test="postcard-net">
          {{ headline }}
        </h2>
        <p
          v-if="card.goalCents !== null"
          data-test="postcard-goal"
        >
          <b>Your goal was {{ formatCents(card.goalCents) }}.</b> {{ madeIt ? 'You made it!' : 'Not this time.' }}
          <template v-if="crowd?.reached !== undefined">
            Of 1,000 other people, {{ crowd.reached }} had that much at some point in the night.
          </template>
          <template v-else-if="crowd?.made !== undefined">
            Of 1,000 other people, {{ crowd.made }} went home with that much.
          </template>
        </p>
        <p v-if="card.best && card.best.cents > 0">
          <b>Best moment:</b> {{ formatCents(card.best.cents) }} on {{ nameOf(card.best.id) }}, spin {{ card.best.spin }}.
        </p>
        <p>
          You bet {{ formatCents(card.betCents) }} in all, over {{ card.spins }} {{ card.spins === 1 ? 'spin' : 'spins' }} on {{ places.length }} {{ places.length === 1 ? 'machine' : 'machines' }}.
          <template v-if="average !== null">
            On average, that much betting costs {{ formatCents(average) }}.
          </template>
          <template v-if="skewed">
            Most people lose more than that, because a few big winners pull the average up.
          </template>
        </p>
        <ul class="stamps">
          <li
            v-for="(id, i) in places"
            :key="id"
            :style="{ '--k': INKS[i % INKS.length], '--t': `${i * 7 % 19 - 9}deg` }"
          >
            {{ nameOf(id) }}
          </li>
        </ul>
        <p class="fine">
          {{ date }}. Play money, as always.
        </p>
      </div>
      <div>
        <h2>1,000 other people had the same night</h2>
        <p
          v-if="crowd === null"
          role="status"
        >
          They're on their way home. One moment…
        </p>
        <template v-else>
          <p data-test="postcard-crowd">
            <b>{{ crowd.ahead }} went home ahead.</b> The one in the middle {{ middle }}. You did better than {{ crowd.beaten }} of them{{ madeIt ? ', but you left while you were ahead and they played on' : '' }}.
          </p>
          <div
            class="hist"
            role="img"
            :aria-label="`How ${PEOPLE.toLocaleString('en-US')} people's nights ended, from the biggest loss to the biggest win. ${crowd.ahead} ended ahead.`"
          >
            <div
              v-for="(b, i) in bars"
              :key="i"
              :title="b.title"
              :class="{ 'is-up': b.up, 'is-me': b.me }"
            >
              <i :style="{ height: b.height }"><em v-if="b.me">You</em></i>
            </div>
          </div>
          <div
            class="axis"
            aria-hidden="true"
          >
            <span
              v-if="even > 24"
              style="left: 0"
            >{{ formatCents(crowd.from * crowd.stepCents) }}</span>
            <span :style="{ left: `${even}%`, translate: even < 6 ? '0' : '-50%' }">even</span>
            <span
              v-if="even < 74"
              style="right: 0"
            >{{ formatCents((crowd.from + crowd.bars.length - 1) * crowd.stepCents) }} or more</span>
          </div>
          <p class="key">
            <span><i />went home behind</span><span><i class="is-up" />went home even or ahead</span>
          </p>
          <p class="fine">
            Each bar counts the people whose night ended at that amount; the taller the bar, the more of them. They made the same stops with the same bets, for as long as their $200 lasted. Only the luck was different.
          </p>
        </template>
      </div>
    </div>
  </article>
</template>

<style scoped>
.card { max-width: 940px; margin: 0 auto; border: 14px solid #fbf0d3; background: #fbf0d3; color: #3a1a10; box-shadow: 0 24px 70px #000b; font-size: 16px; line-height: 1.5; }
.front { position: relative; display: grid; place-items: center; height: clamp(210px, 38vw, 350px); background: linear-gradient(#5a100a55, #2a060099), url('/photos/vegas-nugget.webp') center 45% / cover; text-align: center; }
h1 { color: #ffe9b0; font: clamp(30px, 7.4vw, 74px)/1 var(--font-sign); text-shadow: 0 3px 0 #a8281a, 0 7px 0 #5a0f0a; rotate: -4deg; }
h1 small { display: block; font-size: .45em; }
.back { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1.15fr); gap: 30px; padding: 24px 14px 12px; }
h2 { margin-bottom: 8px; font: 26px/1.15 var(--font-sign); }
p + p { margin-top: 9px; }
.stamps { display: flex; flex-wrap: wrap; gap: 8px; margin: 14px 0; }
.stamps li { width: 102px; height: 102px; display: grid; place-items: center; padding: 3px; border: 4px double var(--k); border-radius: 50%; color: var(--k); font-size: 12.5px; font-weight: 700; line-height: 1.1; text-align: center; rotate: var(--t); }
.hist { display: flex; align-items: end; gap: 2px; height: 150px; margin-top: 34px; border-bottom: 2px solid #3a1a10; }
.hist div { flex: 1; height: 100%; display: flex; align-items: end; }
.hist div:hover { background: #3a1a1018; }
.hist i { position: relative; width: 100%; background: #b8431f; border-radius: 2px 2px 0 0; }
.hist .is-up i, .key .is-up { background: #23795a; }
.hist .is-me i { outline: 3px solid #3a1a10; }
.hist em { position: absolute; z-index: 1; bottom: 100%; left: 50%; translate: -50% -5px; padding: 0 5px; border-radius: 4px; background: #fbf0d3; font-style: normal; font-weight: 700; }
.axis { position: relative; height: 24px; font-size: 14px; }
.axis span { position: absolute; white-space: nowrap; }
.key { display: flex; flex-wrap: wrap; gap: 2px 18px; margin: 2px 0 10px; font-size: 15px; }
.key i { display: inline-block; width: 12px; height: 12px; margin-right: 6px; border-radius: 2px; background: #b8431f; }
.fine { font-size: 14px; }
@media (max-width: 760px) { .card { border-width: 8px; } .back { grid-template-columns: minmax(0, 1fr); } }
@media (prefers-reduced-motion: no-preference) { .card { animation: land .7s cubic-bezier(.2, 1.3, .4, 1); } }
@keyframes land { from { transform: translateY(-60px) rotate(-5deg); opacity: 0; } }
</style>
