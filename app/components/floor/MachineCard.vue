<script setup lang="ts">
import { computed } from 'vue'
import { useSlotsStore } from '~/stores/slots'
import { useExactRtp } from '~/composables/useExactRtp'
import { intelFromReport } from '~/utils/floorIntel'
import { isFreePlay } from '~/utils/freePlay'
import { payTag } from '~/utils/payTag'
import { spinPrice } from '~/utils/spinPrice'
import { formatCents, formatOdds, formatPercent } from '~/utils/format'
import type { MachineDef } from '~/engine'
import { FLOOR_ART } from './floorArt'
import MachineScreen from './MachineScreen.vue'

const props = defineProps<{ def: MachineDef }>()
const store = useSlotsStore()
const art = computed(() => FLOOR_ART[props.def.id] ?? FLOOR_ART['diamond-doubler']!)
const free = computed(() => isFreePlay(props.def))
/** the giant by the door: her card is as wide as the row */
const giant = computed(() => props.def.id === 'big-lulu')

const FAMILY_LABEL: Record<MachineDef['family'], string> = {
  'video': 'Video', 'stepper': 'Stepper', 'bally-em': 'Vintage Bally', 'pachislo': 'Pachislo', 'blackjack-reel': 'Crash reel', 'lock-reel': 'Stop & Lock', 'cascade': 'Cascade', 'wheel': 'Wheel bonus'
}

// Floor-card payline / ways signpost
const tag = computed(() => payTag(props.def))
const familyLabel = computed(() => giant.value ? 'Vintage giant' : FAMILY_LABEL[props.def.family])

const jackpotCents = computed<number | null>(() => {
  const state = store.machineStates[props.def.id]
  const prog = state?.progressive ?? null
  // the giant's prize never grows, but it is the whole reason she stands by the door
  if (giant.value && props.def.family === 'bally-em') return props.def.paytable[0]!.pay * props.def.denominationCents
  if (props.def.progressive === null) return null
  if (prog === null) {
    const cfg = props.def.progressive
    const reset = cfg.kind === 'percent' ? cfg.reset : cfg.kind === 'single' ? cfg.meter.reset : cfg.upper.reset
    return reset * props.def.denominationCents
  }
  const value = prog.kind === 'percent' ? prog.value : prog.kind === 'single' ? prog.value : prog.live === 'upper' ? prog.upper : prog.lower
  return Math.floor(value) * props.def.denominationCents
})

// Floor xray headline: report at the bet dialed in for this machine (defaults
// to maxCoins) so the per-spin hit frequency/volatility match the in-game
// sidebar for 'lines' machines. Computed OFF-thread: a null def while X-ray
// is off gates the work entirely; a video machine fills in when the worker
// answers instead of freezing the floor for ~1s apiece. Stock Rush is read at
// the operator setting its cabinet is turned to.
const rtpReport = useExactRtp(
  () => store.settings.xray ? props.def : null,
  () => ({
    oddsLevel: store.machineStates[props.def.id]?.pachislo?.oddsLevel,
    coins: store.settings.betsByMachine[props.def.id] ?? props.def.maxCoins
  })
)
const intel = computed(() =>
  rtpReport.value === null ? null : intelFromReport(props.def, rtpReport.value))

function play() {
  // enterMachine opens the session for a visitor who hasn't started one (at the
  // bankroll dialed on the floor's setup card) — the grid is live from a cold floor.
  store.enterMachine(props.def.id)
  navigateTo('/game')
}
</script>

<template>
  <!-- No aria-label: a "Play {name}" name omitted the denomination, pay tag and
       jackpot the card visibly shows, which trips WCAG 2.5.3 (label-in-name).
       The accessible name IS the visible content — same stance as FeaturedMachine. -->
  <button
    class="mc"
    :class="[`is-${art.era}`, { 'is-giant': giant }]"
    :style="{ '--trim': art.trim, '--glow': art.glow, '--logo': art.logo }"
    @click="play"
  >
    <span class="mc-marquee">
      <span
        class="mc-bulbs"
        aria-hidden="true"
      />
      <span class="mc-name">{{ def.name }}</span>
    </span>
    <MachineScreen
      :art="art"
      class="mc-screen"
    />
    <span class="mc-deck">
      <span class="mc-facts">
        <span>{{ familyLabel }} · {{ spinPrice(def) }}</span>
        <span :data-test="`paytag-${def.id}`">{{ tag }}</span>
      </span>
      <span class="mc-row">
        <span
          v-if="jackpotCents !== null"
          class="mc-jackpot"
        >
          <small>Jackpot</small> <b>{{ formatCents(jackpotCents) }}</b>
        </span>
        <span
          v-else
          class="mc-jackpot"
        />
        <span class="mc-play">{{ free ? 'Free play' : 'Play' }}</span>
      </span>
      <span
        v-if="intel"
        class="pt-2 border-t border-white/15 grid grid-cols-2 gap-x-3 gap-y-1 text-[11px] font-mono"
      >
        <span
          class="text-neutral-400"
          title="Return to player — the share of all wagers this machine pays back over the long run"
        >RTP</span><span class="text-emerald-400 text-right">{{ formatPercent(intel.rtp, 4) }}</span>
        <span
          class="text-neutral-400"
          title="How often a spin pays anything at all — including 'wins' smaller than the bet"
        >Hit freq</span><span class="text-neutral-300 text-right">{{ formatPercent(intel.hitFrequency) }}</span>
        <span
          class="text-neutral-400"
          title="How wild the ride is at the same RTP — standard deviation per coin bet"
        >Volatility</span><span class="text-neutral-300 text-right">{{ intel.sdPerCoin.toFixed(2) }} sd/coin</span>
        <template v-if="intel.topAwardProbability !== null">
          <span
            class="text-neutral-400"
            title="Odds of this machine's biggest prize at the current bet"
          >Top award</span><span class="text-neutral-300 text-right">{{ formatOdds(intel.topAwardProbability) }}</span>
        </template>
      </span>
      <span
        v-else-if="store.settings.xray"
        class="pt-2 border-t border-white/15 text-[11px] font-mono text-neutral-300"
      >
        computing exact odds…
      </span>
    </span>
  </button>
</template>

<style scoped>
.mc { position: relative; display: flex; flex-direction: column; width: 100%; padding: 9px; text-align: left; color: #fff; border-radius: 30px 30px 16px 16px; background: linear-gradient(115deg, #fff, var(--trim) 14%, #241038 38%, var(--trim) 62%, #fff 74%, var(--trim)); box-shadow: 0 0 34px color-mix(in srgb, var(--glow) 65%, transparent), 0 26px 34px -14px var(--glow), inset 0 -8px 14px #0007; transition: transform .16s, box-shadow .2s; }
.mc:focus-visible { outline: 4px solid #fff; outline-offset: 4px; }
.mc-marquee { position: relative; display: grid; place-items: center; min-height: 74px; padding: 15px 18px; border-radius: 22px 22px 6px 6px; background: radial-gradient(circle at 50% 0, color-mix(in srgb, var(--glow) 55%, #14062a), #14062a 75%); }
.mc-bulbs { position: absolute; inset: 5px; border: 5px dotted #ffe9a0; border-radius: 18px 18px 5px 5px; filter: drop-shadow(0 0 4px #ffd23f); }
.mc-name { font: 23px/1.05 Bungee, sans-serif; text-align: center; text-transform: uppercase; text-wrap: balance; background: var(--logo); -webkit-background-clip: text; background-clip: text; color: transparent; filter: drop-shadow(0 2px 0 #0009); }
.mc-screen { aspect-ratio: 16 / 10; margin: 7px 0; border-radius: 8px; box-shadow: 0 0 0 3px #0a0418; }
.mc-deck { display: flex; flex-direction: column; flex: 1; gap: 8px; padding: 10px 12px 12px; border-radius: 6px 6px 10px 10px; background: linear-gradient(#2c1450, #12061f); }
.mc-facts { display: flex; flex-wrap: wrap; justify-content: space-between; gap: 2px 10px; font: 700 11px/1.4 system-ui, sans-serif; letter-spacing: .6px; text-transform: uppercase; color: #e6daf8; }
.mc-row { display: flex; align-items: center; justify-content: space-between; gap: 10px; margin-top: auto; }
.mc-jackpot small { display: block; font-size: 11px; color: #e6daf8; }
.mc-jackpot b { font: 21px/1.1 Bungee, sans-serif; color: #ffe27a; }
.mc-play { padding: 9px 20px 8px; border: 3px solid #fff3a8; border-radius: 99px; font: 17px/1 Bungee, sans-serif; text-transform: uppercase; background: radial-gradient(circle at 40% 0, #f0385a, #c00a30 60%, #86001e); box-shadow: 0 4px 0 #4a0010, 0 0 16px #ff2a5a88; }

/* vintage: faded paint, tired chrome, half the bulbs out */
.mc.is-vintage { background: linear-gradient(115deg, #cfc4a8, #8a7a5c 20%, #4a3a28 45%, #a8987a 70%, #6a5a44); box-shadow: 0 0 20px #0009, 0 22px 26px -16px var(--glow), inset 0 -8px 14px #0007; }
.is-vintage .mc-marquee { background: linear-gradient(#5a3a28, #30201a); }
.is-vintage .mc-bulbs { border-color: #a8926a; filter: none; opacity: .7; }
.is-vintage .mc-deck { background: linear-gradient(#4a3426, #241812); }
.is-vintage .mc-play { border-color: #c8b48a; background: #8a2c24; box-shadow: 0 4px 0 #3a1410; }

/* the giant: worn brass, every bulb still lit, and the prize in lights */
.mc.is-giant { background: linear-gradient(115deg, #f8e3a4, #a9782c 20%, #5a3a12 45%, #d8ab58 70%, #7a5218); box-shadow: 0 0 44px #e8963a88, 0 26px 34px -14px #c8702a, inset 0 -8px 14px #0007; }
.is-giant .mc-marquee { min-height: 112px; background: radial-gradient(circle at 50% 110%, #d8803e, #8a2c24 45%, #3a1210); }
.is-giant .mc-bulbs { border-width: 8px; border-color: #ffd98a; filter: drop-shadow(0 0 5px #ffb03a); opacity: 1; }
.is-giant .mc-name { font-size: clamp(34px, 5vw, 58px); }
.is-giant .mc-jackpot small { font-size: 14px; }
.is-giant .mc-jackpot b { font-size: clamp(30px, 4.4vw, 50px); text-shadow: 0 0 22px #ff9a2a99; }
@media (min-width: 820px) {
  .is-giant .mc-screen { aspect-ratio: 3.4; }
  .is-giant .mc-screen :deep(.ms-side) { left: 20cqw; }
  .is-giant .mc-screen :deep(.ms-side + .ms-side) { left: auto; right: 20cqw; }
  .is-giant .mc-play { padding: 14px 40px 12px; font-size: 26px; }
}

@media (prefers-reduced-motion: no-preference) {
  .mc.is-giant .mc-bulbs { animation: mc-old-chase 1.3s steps(2, jump-none) infinite alternate; }
  .mc:hover, .mc:focus-visible { transform: translateY(-7px) scale(1.015); }
  .mc:hover :deep(.ms-hero) { scale: 1.14; }
  .mc:active { transform: translateY(1px); }
  .mc:not(.is-vintage) .mc-bulbs { animation: mc-chase 1.1s steps(2, jump-none) infinite alternate; }
}
.mc:hover { box-shadow: 0 0 60px var(--glow), 0 30px 40px -12px var(--glow), inset 0 -8px 14px #0007; }
@keyframes mc-old-chase { from { border-color: #ffe2a0; } to { border-color: #c8702a; } }
@keyframes mc-chase { from { border-color: #ffe9a0; } to { border-color: #ff9ac8; } }
</style>
