<!-- app/components/floor/VisitTicket.vue -->
<!-- The cash-out ticket for the machine you just left. -->
<script setup lang="ts">
import { computed } from 'vue'
import { clearTicket, ticket } from '~/composables/useVisit'
import { formatCents } from '~/utils/format'
import { ticketLesson, ticketLuck } from '~/utils/visitTicket'

const t = ticket
const net = computed(() => t.value === null ? 0 : t.value.paidCents - t.value.betCents)
const headline = computed(() => {
  const free = t.value?.free === true
  if (net.value === 0) return free ? 'You\'d have broken even' : 'You broke even'
  const money = formatCents(Math.abs(net.value))
  if (net.value > 0) return free ? `You'd be ${money} ahead` : `You're ahead ${money}`
  return free ? `You'd have left ${money} behind` : `You left ${money} behind`
})
const parts = computed(() => t.value === null
  ? []
  : [
      { n: t.value.covered, label: 'paid your bet or more', color: '#0a8f5a' },
      { n: t.value.short, label: 'paid less than your bet', color: '#e08a00' },
      { n: t.value.nothing, label: 'paid nothing', color: '#8b94a0' }
    ])
</script>

<template>
  <section
    v-if="t"
    class="wrap"
    :class="`is-${t.era}`"
    :aria-label="`Your ticket from ${t.name}`"
    data-test="ticket"
  >
    <div
      class="slot"
      aria-hidden="true"
    />
    <div class="paper">
      <h2>{{ t.name }}</h2>
      <p class="fine">
        Metaincognita Casino. Play money, no cash value.
      </p>
      <p
        class="big"
        data-test="ticket-net"
      >
        {{ headline }}
      </p>
      <p>
        {{ t.free ? 'Free play. In real money you\'d have bet' : 'Bet' }} {{ formatCents(t.betCents) }}, {{ t.free ? 'and got' : 'got' }} back {{ formatCents(t.paidCents) }}, over {{ t.trimmed ? 'your last ' : '' }}{{ t.spins.toLocaleString('en-US') }} {{ t.spins === 1 ? 'spin' : 'spins' }}.
      </p>
      <div
        class="bar"
        aria-hidden="true"
      >
        <i
          v-for="p in parts.filter(x => x.n > 0)"
          :key="p.label"
          :style="{ flexGrow: p.n, background: p.color }"
        />
      </div>
      <ul class="key">
        <li
          v-for="p in parts"
          :key="p.label"
          :style="{ '--c': p.color }"
        >
          <b>{{ p.n.toLocaleString('en-US') }}</b> {{ p.label }}
        </li>
      </ul>
      <p class="lesson">
        {{ ticketLesson(t) }}
      </p>
      <p data-test="ticket-keep">
        <template v-if="t.keepCents !== null">
          For this much play, the machine keeps about {{ formatCents(t.keepCents) }} on average. {{ ticketLuck(t) }}
        </template>
        <template v-else>
          Working out the average…
        </template>
      </p>
      <button
        type="button"
        data-test="ticket-toss"
        @click="clearTicket"
      >
        Toss the ticket
      </button>
    </div>
  </section>
</template>

<style scoped>
.wrap { max-width: 760px; margin-inline: auto; color: #16202a; }
.slot { height: 18px; margin: 0 -18px -9px; border-radius: 9px; background: #05020c; box-shadow: inset 0 3px 8px #000, 0 0 0 4px #b8902a; }
.paper { --bite: 13px; position: relative; padding: 26px 32px 20px; background: linear-gradient(115deg, #eafff6, #d5f3ff 50%, #ffe6f7); mask: radial-gradient(circle at 0 20px, #0000 var(--bite), #000 calc(var(--bite) + 1px)) left / 51% 40px repeat-y, radial-gradient(circle at 100% 20px, #0000 var(--bite), #000 calc(var(--bite) + 1px)) right / 51% 40px repeat-y; }
h2 { font: clamp(20px, 4.6vw, 28px)/1.1 Bungee, sans-serif; }
.fine { font-size: 14px; color: #33424f; }
.big { margin: 12px 0 4px; font-size: clamp(34px, 8vw, 58px); font-weight: 800; line-height: 1.05; }
.bar { display: flex; gap: 2px; height: 32px; margin: 14px 0 8px; border-radius: 8px; overflow: hidden; }
.bar i { flex-basis: 0; min-width: 3px; }
.key { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 10px; font-size: 15px; line-height: 1.3; }
.key li { border-top: 4px solid var(--c); padding-top: 4px; }
.key b { display: block; font-size: 25px; line-height: 1.1; }
.lesson { margin-top: 14px; padding-top: 12px; border-top: 2px dashed #16202a66; font-weight: 700; }
button { min-height: 44px; margin-top: 10px; padding: 6px 20px; border: 2px solid currentcolor; border-radius: 24px; font-weight: 700; cursor: pointer; }
button:focus-visible { outline: 3px solid #1f4fa8; outline-offset: 3px; }
/* old machines print on old paper, with somebody's coffee on it */
.is-vintage { color: #3a2412; }
.is-vintage .paper { background: radial-gradient(circle at 84% 24%, #0000 0 44px, #9a6a2a50 46px 52px, #b98a4a30 53px 54px, #0000 56px), linear-gradient(#ead7ab, #dcc28c); font-family: 'Courier New', Courier, monospace; }
.is-vintage h2 { font-family: inherit; font-weight: 700; text-transform: uppercase; }
.is-vintage .fine { color: #5a3c20; }
@media (max-width: 520px) { .paper { padding: 22px 24px 18px; } .slot { margin-inline: -6px; } }
@media (prefers-reduced-motion: no-preference) {
  .paper { animation: print 1s steps(14); }
}
@keyframes print { from { clip-path: inset(0 0 100% 0); } to { clip-path: inset(0); } }
</style>
