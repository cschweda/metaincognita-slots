<!-- app/components/cabinet/bally/BallyCabinet.vue -->
<!-- The two 1979 Bally Series E machines, and the 1973 giant, as they might stand today:
     wood and chrome, painted glass lit from behind, number drums, a handle, a
     tray, and forty years of wear. Display only: the store and engine decide
     everything. -->
<script setup lang="ts">
import { computed, onBeforeUnmount, ref, watch } from 'vue'
import CabinetDeck from '~/components/cabinet/CabinetDeck.vue'
import CabinetReel from '~/components/cabinet/CabinetReel.vue'
import CabinetStage from '~/components/cabinet/CabinetStage.vue'
import SceneReact from '~/components/cabinet/SceneReact.vue'
import { artUri, range } from '~/components/cabinet/svg'
import { useHeldOutcome } from '~/composables/useHeldOutcome'
import { usePayDemo } from '~/composables/usePayDemo'
import { useReelSpin } from '~/composables/useReelSpin'
import { useReelSymbols } from '~/composables/useReelSymbols'
import { useSpinControls } from '~/composables/useSpinControls'
import { useStageLoop } from '~/composables/useStageLoop'
import type { BallyEmMachineDef, ProgressiveState, SpinOutcome } from '~/engine'
import { useSlotsStore } from '~/stores/slots'
import { cabinetMessage } from '~/utils/cabinetMessage'
import { formatCredits } from '~/utils/format'
import { howItPays } from '~/utils/howItPays'
import { Particles } from '~/utils/particles'
import { sizedContext } from '~/utils/sizedContext'
import { pluralize, summariseWins } from '~/utils/winLines'
import { BALLY_DEFS, BALLY_SYMBOLS, DOLLAR, LULU } from './art'
import LuluEntrance from './LuluEntrance.vue'
import MechCounter from './MechCounter.vue'
import PhotoWall from './PhotoWall.vue'
import { BALLY_THEMES } from './theme'

const WIDE = { w: 1280, h: 800 }
/** the giant needs headroom for her prize */
const TALL = { w: 1280, h: 880 }
const COMPACT = { w: 480, h: 850 }
const CELL = 118
const FRONT = { w: 1760, h: 860 }
/** which row each coin lights on the 3-Line: middle, top, bottom */
const ROW_OF_COIN = [1, 0, 2]
const COIN = artUri('', DOLLAR)
const LULU_FACE = artUri(BALLY_DEFS, LULU)
const BULBS = 34
/** the giant's chorus line, either side of her name */
const CHORUS = [18, 122, 890, 994]

const store = useSlotsStore()
const def = computed(() => store.currentDef as BallyEmMachineDef | null)
const theme = BALLY_THEMES[store.currentMachineId ?? ''] ?? BALLY_THEMES['series-e-3line']!
const { labelFor } = useReelSymbols(def)
const { canSpin, spin } = useSpinControls()
const reels = def.value?.strips.length ?? 5

const { strips, offsetY, blur, durationMs, revealed } = useReelSpin({
  reelCount: () => reels,
  visibleRows: 3,
  grid: () => {
    const out = store.lastOutcome
    if (out !== null && out.machineId === def.value?.id) return out.grid
    return def.value?.strips.map(s => [s[0]!, s[1]!, s[2]!]) ?? []
  },
  filler: () => Object.keys(def.value?.symbols ?? {}),
  stride: CELL,
  direction: 'down'
})

// ── the handle follows every spin, however it was started ──
const pulled = ref(false)
let release: ReturnType<typeof setTimeout> | undefined
function pull(): void {
  if (canSpin.value) spin()
}

// ── result ──
const big = ref<string | null>(null)
const tray = ref(0)
let bigTimer: ReturnType<typeof setTimeout> | undefined
const front = new Particles()
const held = useHeldOutcome(landed)
watch(() => store.spinning, (spinning) => {
  if (!spinning) return
  clearTimeout(release)
  clearTimeout(bigTimer)
  pulled.value = true
  release = setTimeout(() => {
    pulled.value = false
  }, 420)
  big.value = null
  tray.value = 0
})
const stageWidth = (): number => frontEl.value?.parentElement?.clientWidth || WIDE.w
function landed(out: SpinOutcome): void {
  tray.value = Math.min(30, out.totalPayout)
  if (out.totalPayout === 0 || out.totalPayout < out.coinsIn) return
  if (out.progressiveEvents.length > 0 || out.wins.some(w => w.entryId === def.value?.topAwardEntryId)) big.value = 'JACKPOT!'
  else if (out.totalPayout >= out.coinsIn * 25) big.value = 'BIG WIN'
  bigTimer = setTimeout(() => {
    big.value = null
  }, 3200)
  if (reduced.value) return
  const compact = stageWidth() < 700
  front.coins(stageWidth() / 2, compact ? 480 : 640, compact ? 220 : 420, Math.min(170, 12 + out.totalPayout))
}
const ahead = computed(() => !store.spinning && held.value !== null && held.value.totalPayout > held.value.coinsIn)
const wins = computed(() =>
  def.value !== null && !store.spinning && revealed.value >= reels ? summariseWins(def.value, held.value) : [])

const message = computed(() => {
  if (store.spinning) return 'Good luck…'
  if (demoStep.value !== null) return 'Just an example, not a spin'
  let text = held.value === null ? '' : cabinetMessage(held.value)
  if (held.value !== null && held.value.progressiveEvents.length > 0) text = `The jackpot! ${text}`
  if (!canSpin.value) return `${text} Out of credits at this bet.`.trim()
  return text || 'Pull the handle, or press SPIN'
})
const winNames = computed(() =>
  demoStep.value === null ? wins.value.map(w => `${w.count} ${w.count === 1 ? w.symbolName : w.pluralName}`).join(' · ') : '')
const paid = computed(() => store.spinning ? '…' : formatCredits(held.value?.totalPayout ?? 0))

// ── meters: they wait for the reels, or a reset would give a jackpot away ──
const meters = ref<ProgressiveState | null>(null)
watch(() => [store.spinning, store.currentState?.progressive] as const, ([spinning, prog]) => {
  if (!spinning || meters.value === null) meters.value = prog === undefined || prog === null ? null : { ...prog }
}, { immediate: true, deep: true })
const dual = computed(() => meters.value?.kind === 'dual' ? meters.value : null)
const single = computed(() => meters.value?.kind === 'single' ? meters.value : null)
const byLines = computed(() => def.value?.payMode === 'lines')

/** One top award in this many spins, on one line. */
const topOdds = computed(() => {
  const d = def.value
  if (d === null) return 0
  return Math.round(1 / d.strips.reduce((p, s) => p * s.filter(x => x === topSymbol.value).length / s.length, 1))
})
const topSymbol = computed(() => def.value?.paytable[0]?.symbol ?? '')
const topName = computed(() => `${reels} ${pluralize(labelFor(topSymbol.value))}`)
/** The giant's odds in human terms: a pull every second, day and night. */
const years = computed(() => Math.round(topOdds.value / (365.25 * 86_400)))
const topCents = computed(() => (def.value?.paytable[0]?.pay ?? 0) * (def.value?.denominationCents ?? 0))

// ── How this pays ──
const how = computed(() => def.value === null ? null : howItPays(def.value))
const { step: demoStep, toggle: toggleDemo } = usePayDemo(() => how.value?.paths.length ?? 0)
const shownStrips = computed(() => {
  const path = demoStep.value === null ? null : how.value?.paths[demoStep.value] ?? null
  if (path === null) return strips.value
  const sym = theme.demo[demoStep.value!]!
  return strips.value.map((s, r) => s.map((was, row) => {
    if (r < path.length) return row === path[r] ? sym : was
    return r === path.length && row === path[0] ? 'BL' : was // so the run stops where it says
  }))
})
const hits = computed(() => {
  const path = demoStep.value === null ? null : how.value?.paths[demoStep.value] ?? null
  if (path !== null) return new Set(path.map((row, r) => `${r}:${row}`))
  return new Set(wins.value.flatMap(w => w.cells.map(c => `${c.reel}:${c.row}`)))
})

/** Coins lie where they fell: the same place every time, so nothing jumps. */
const trayCoin = (i: number): Record<string, string> => ({
  left: `${4 + (i * 37) % 88}%`,
  bottom: `${2 + (i % 3) * 13}px`,
  transform: `rotate(${(i * 67) % 90 - 45}deg) scaleY(.62)`,
  animationDelay: `${i * 45}ms`
})

const frontEl = ref<HTMLCanvasElement | null>(null)
const { reduced } = useStageLoop(frontEl, (t, dt) => {
  const f = sizedContext(frontEl.value, FRONT.w, FRONT.h)
  if (f === null) return
  f.clearRect(0, 0, FRONT.w, FRONT.h)
  if (dt === 0) return
  f.translate((FRONT.w - stageWidth()) / 2, 0)
  front.step(dt, FRONT.h)
  front.draw(f, t)
})
onBeforeUnmount(() => {
  clearTimeout(release)
  clearTimeout(bigTimer)
})
</script>

<template>
  <CabinetStage
    v-if="def"
    v-slot="{ compact }"
    :wide="theme.giant ? TALL : WIDE"
    :compact="COMPACT"
  >
    <div
      class="by"
      :class="{ 'is-compact': compact, 'is-spinning': store.spinning, 'is-ahead': ahead, 'is-giant': theme.giant }"
      :style="{ '--body': theme.body, '--glass': theme.glass, '--rays': theme.rays, '--ink': theme.ink, '--edge': theme.edge, '--deck-bg': theme.deck, '--react': theme.glow, '--wear': theme.wear }"
    >
      <!-- eslint-disable vue/no-v-html -->
      <svg
        class="by-defs"
        width="0"
        height="0"
        aria-hidden="true"
      ><defs v-html="BALLY_DEFS" /></svg>
      <!-- eslint-enable vue/no-v-html -->
      <LuluEntrance
        v-if="theme.giant"
        :spinning="store.spinning"
      />
      <PhotoWall
        v-else
        :theme="theme"
        :spinning="store.spinning"
      />
      <SceneReact
        :spinning="store.spinning"
        :result="held"
      />

      <div
        class="by-lamp"
        aria-hidden="true"
      />
      <div
        class="by-body"
        aria-hidden="true"
      />

      <template v-if="theme.giant && !compact">
        <i
          class="by-column is-left"
          aria-hidden="true"
        />
        <i
          class="by-column is-right"
          aria-hidden="true"
        />
      </template>

      <div class="by-top">
        <i
          class="by-rays"
          aria-hidden="true"
        />
        <span
          v-if="theme.giant && !compact"
          class="by-chorus"
          aria-hidden="true"
        ><img
          v-for="(x, i) in CHORUS"
          :key="x"
          :src="LULU_FACE"
          alt=""
          :style="{ left: `${x}px`, animationDelay: `-${(i % 2) * 0.35}s` }"
        ></span>
        <h1 class="by-logo">
          <img
            v-if="theme.giant"
            :src="LULU_FACE"
            alt=""
          >{{ def.name }}<img
            v-if="theme.giant"
            :src="LULU_FACE"
            alt=""
          >
        </h1>
        <p class="by-tag">
          {{ theme.giant ? 'The biggest machine in town · Eight reels · Ten dollars a pull' : byLines ? 'Five reels · Three lines · Dollar play' : 'Play one to three dollars' }}
        </p>
        <span
          class="by-bulbs"
          aria-hidden="true"
        ><i
          v-for="i in BULBS"
          :key="i"
          :style="{ left: `${1 + (i - 1) / (BULBS - 1) * 98}%`, animationDelay: `-${(i % 3) * 0.6}s` }"
        /></span>
      </div>

      <div
        class="by-signs"
        data-test="meters"
      >
        <template v-if="dual">
          <div
            v-for="m in (['upper', 'lower'] as const)"
            :key="m"
            class="by-sign"
            :class="{ 'is-lit': dual.live === m }"
            :data-test="`meter-${m}`"
          >
            <small>{{ m === 'upper' ? 'Upper' : 'Lower' }} jackpot{{ dual.live === m ? ' · lit' : '' }}</small>
            <MechCounter :value="dual[m]" />
          </div>
          <p class="by-note">
            5 Sevens win the lit jackpot. Every coin you play switches the light.
          </p>
        </template>
        <template v-else-if="single">
          <div
            v-for="n in def.maxCoins"
            :key="n"
            class="by-sign by-times"
            :class="{ 'is-lit': store.currentBet === n }"
          >
            <small>{{ n }} coin{{ n === 1 ? '' : 's' }}</small>
            <b>× {{ n }}</b>
          </div>
          <div
            class="by-sign by-jackpot"
            :class="{ 'is-lit': store.currentBet === def.maxCoins }"
            data-test="meter-single"
          >
            <small>4 Sevens · {{ store.currentBet === def.maxCoins ? 'jackpot is on' : `needs ${def.maxCoins} coins` }}</small>
            <MechCounter :value="single.value" />
          </div>
        </template>
        <template v-else>
          <div class="by-sign by-times">
            <small>One pull</small>
            <b>$10</b>
          </div>
          <div
            class="by-sign by-million is-lit"
            data-test="million"
          >
            <i
              class="by-dots"
              aria-hidden="true"
            />
            <small>{{ topName }} on the line win</small>
            <span>$<MechCounter
              :value="topCents / 100"
              :digits="7"
            /></span>
          </div>
          <p class="by-note">
            1 in {{ formatCredits(topOdds) }}. At one pull a second, about {{ years }} years.
          </p>
        </template>
      </div>

      <div class="by-window">
        <div class="by-frame">
          <div class="by-reels">
            <CabinetReel
              v-for="(strip, r) in shownStrips"
              :key="r"
              class="by-reel"
              :reel="r"
              :strip="strip"
              :cell-px="CELL"
              :offset-y="offsetY[r] ?? 0"
              :blur="blur[r] ?? 0"
              :duration-ms="durationMs[r] ?? 0"
              :hits="hits"
              :art="BALLY_SYMBOLS"
              :label-for="labelFor"
            />
            <div
              v-for="n in (byLines ? 3 : 1)"
              :key="n"
              class="by-line"
              :class="{ 'is-lit': !byLines || store.currentBet >= n }"
              :style="{ top: `${(ROW_OF_COIN[n - 1]! + 0.5) * CELL}px` }"
              aria-hidden="true"
              data-test="payline"
            />
          </div>
          <template v-if="byLines">
            <span
              v-for="n in 6"
              :key="n"
              class="by-coin"
              :class="{ 'is-lit': store.currentBet >= (n - 1) % 3 + 1, 'is-right': n > 3 }"
              :style="{ top: `${14 + (ROW_OF_COIN[(n - 1) % 3]! + 0.5) * CELL}px` }"
              aria-hidden="true"
            >{{ (n - 1) % 3 + 1 }}</span>
          </template>
          <div
            class="by-wear"
            aria-hidden="true"
          />
        </div>
        <button
          type="button"
          class="by-arm"
          :class="{ 'is-pulled': pulled }"
          aria-label="Pull the handle"
          :disabled="!canSpin"
          data-test="handle"
          @click="pull"
        >
          <span><i /><b /></span>
        </button>
      </div>

      <CabinetDeck
        class="by-deck"
        :compact="compact"
        :message="message"
        :names="winNames"
        :paid="paid"
        :free="false"
        spin-label="SPIN"
        :demo-open="demoStep !== null"
        steps
        bet-label="Coins"
        @how="toggleDemo"
      />

      <div class="by-tray">
        <img
          v-for="i in range(tray)"
          :key="i"
          :src="COIN"
          alt=""
          data-test="tray-coin"
          :style="trayCoin(i)"
        >
        <p data-test="truth">
          Nothing hidden: every stop on every reel is equally likely. {{ topName }} on a line: 1 in {{ formatCredits(topOdds) }}.
        </p>
      </div>

      <canvas
        ref="frontEl"
        class="by-front"
        aria-hidden="true"
      />
      <div
        v-if="big"
        class="by-big"
        aria-hidden="true"
      >
        {{ big }}
      </div>
      <div
        class="by-explain"
        role="status"
      >
        <p
          v-if="demoStep !== null && how"
          data-test="how-text"
        >
          {{ how.sentence }}
        </p>
      </div>
    </div>
  </CabinetStage>
</template>

<style scoped>
.by {
  --sign: "Cooper Black", "Bookman Old Style", Rockwell, Georgia, serif;
  --type: "Courier New", Courier, monospace;
  --metal: linear-gradient(100deg, #5d574c, #cfc6b0 9%, #f2ead4 15%, #978e7b 28%, #6f6756 44%, #c6bca4 58%, #efe6cf 64%, #8d8471 80%, #4c463b);
  --deck-edge: #cdb98c; --deck-glow: #ff9a3a55; --lcd-edge: #8f7d5a; --lcd-glow: #ff7a2a44; --lcd-num: #ffb35c;
  position: absolute; inset: 0; color: #fff4d8;
}
.by-defs, .by-front { position: absolute; max-width: none; }
.by-front { left: calc(50% - 880px); top: 0; width: 1760px; height: 860px; z-index: 9; pointer-events: none; }

/* the cabinet itself: wood cheeks, chrome rails */
.by-body { position: absolute; left: 216px; width: 848px; top: 72px; bottom: -24px; border-radius: 46px 46px 6px 6px; border: 13px solid; border-image: none; border-color: #d8cfb9 #6d6554 #6d6554 #e9e1cb; background: linear-gradient(90deg, #0009, #0000 7%, #fff2 12%, #0000 18%, #0000 80%, #0007), var(--body); box-shadow: 0 30px 80px #000d, inset 0 0 60px #000a; }
.by-lamp { position: absolute; left: 600px; top: -22px; width: 80px; height: 52px; border-radius: 26px 26px 4px 4px; background: linear-gradient(90deg, #fff5, #0000 30%, #0004), linear-gradient(#8a2a1a, #4d120a); box-shadow: 0 8px 0 #8d8471; }
.is-ahead .by-lamp { background: linear-gradient(90deg, #fff8, #0000 40%), linear-gradient(#ffe08a, #ff6a2a); box-shadow: 0 8px 0 #8d8471, 0 0 70px 26px #ff8a2acc; }

.by-top { position: absolute; left: 236px; width: 808px; top: 14px; height: 136px; overflow: hidden; border: 9px solid; border-color: #f2ead4 #7d745f #7d745f #e0d7bf; border-radius: 70px 70px 14px 14px; background: var(--glass); box-shadow: 0 0 70px var(--react), inset 0 0 40px #3a0d0499; text-align: center; }
.by-rays { position: absolute; left: 50%; top: 100%; width: 1000px; height: 1000px; margin: -500px; border-radius: 50%; background: repeating-conic-gradient(var(--rays) 0 6deg, #0000 6deg 12deg); opacity: .34; }
.by-logo { position: relative; padding-top: 24px; font: 900 55px/1 var(--sign); color: var(--ink); white-space: nowrap; -webkit-text-stroke: 9px var(--edge); paint-order: stroke fill; filter: drop-shadow(0 4px 0 #2a0d06aa); }
.by-tag { position: relative; display: inline-block; margin-top: 5px; padding: 1px 16px 2px; border-radius: 99px; background: #26100acc; font: 700 15px/1.35 Georgia, serif; letter-spacing: .5px; color: #ffe9b8; }
.by-bulbs { position: absolute; left: 34px; right: 34px; top: 4px; height: 12px; }
.by-bulbs i { position: absolute; width: 11px; height: 11px; margin-left: -5px; border-radius: 50%; background: radial-gradient(circle at 40% 35%, #fff, #ffdc7a 55%, #d8862a); box-shadow: 0 0 10px 2px #ffc85a; }

.by-signs { position: absolute; left: 258px; width: 764px; top: 158px; display: flex; align-items: center; justify-content: center; gap: 12px; height: 74px; }
.by-sign { flex: none; padding: 5px 16px 7px; border: 3px solid #857b67; border-radius: 9px; background: linear-gradient(#3b2a1c, #1e130b); text-align: center; color: #cdb98c; }
.by-sign small { display: block; margin-bottom: 2px; font: 700 13px/1.3 Georgia, serif; white-space: nowrap; }
.by-sign :deep(.mc) { font-size: 25px; }
.by-times { min-width: 96px; }
.by-times b { display: block; font: 900 30px/1.2 var(--sign); }
.by-sign.is-lit { border-color: #ffdf94; background: radial-gradient(circle at 50% 20%, #c86a26, #7a2c12); color: #fff0c4; box-shadow: 0 0 26px var(--react), inset 0 0 14px #ffc86a88; }
.by-note { flex: 1; max-width: 230px; font: italic 700 14px/1.3 Georgia, serif; text-wrap: balance; color: #ffe9b8; text-shadow: 0 1px 3px #000, 0 0 8px #000; }

.by-window { position: absolute; left: 260px; top: 238px; width: 760px; height: 382px; }
.by-frame { position: absolute; inset: 0; padding: 14px 62px; border-radius: 16px; background: linear-gradient(#0000 14px, #1a0f09 14px calc(100% - 14px), #0000 calc(100% - 14px)), var(--metal); box-shadow: 0 14px 34px #000b, inset 0 0 0 3px #0005; }
.by-reels { position: relative; display: flex; gap: 9px; height: 354px; padding: 0 5px; background: #0b0604; overflow: hidden; }
.by-reel { background: repeating-linear-gradient(90deg, #efdfb4 0 17px, #e6d4a2 17px 18px); }
.by-reel :deep(.cr-cell) { border-bottom: 1px solid #a88a5455; }
.by-reel :deep(.cr-cell svg) { width: 104px; height: 104px; }
.by-reel :deep(.is-dim) { filter: brightness(.55) saturate(.7); }
.by-reel :deep(.is-hit svg) { filter: drop-shadow(0 0 10px #ff8a2a); }
/* a drum: round, lit from the middle */
.by-reel::after { content: ""; position: absolute; inset: 0; z-index: 3; pointer-events: none; background: linear-gradient(#0d0603 0, #0d0603b0 11%, #0d060300 34%, #fff8dc2e 48%, #0d060300 64%, #0d0603b0 89%, #0d0603 100%), linear-gradient(90deg, #0005, #0000 8% 92%, #0005); }
.by-line { position: absolute; left: 0; right: 0; z-index: 4; height: 3px; margin-top: -1.5px; background: #6b4a3a; opacity: .45; pointer-events: none; }
.by-line.is-lit { background: #c22e1c; opacity: .85; box-shadow: 0 0 7px #ff6a3a; }
.by-coin { position: absolute; left: 12px; width: 38px; height: 38px; margin-top: -19px; display: grid; place-items: center; border: 3px solid #857b67; border-radius: 50%; background: #2b1a10; font: 900 19px/1 var(--sign); color: #a8956e; }
.by-coin.is-right { left: auto; right: 12px; }
.by-coin.is-lit { border-color: #fff0c4; background: radial-gradient(circle at 40% 30%, #ffd98a, #d0601e 70%); color: #2a0d04; box-shadow: 0 0 18px #ff9a3a; }
.by-wear { position: absolute; inset: 0; z-index: 5; pointer-events: none; border-radius: 16px; background: linear-gradient(115deg, #fff3 0, #fff1 16%, #0000 17% 40%, #fff1 41% 47%, #0000 48%), var(--wear); }

.by-arm { position: absolute; left: 786px; top: -46px; width: 104px; height: 400px; padding: 0; }
.by-arm::before { content: ""; position: absolute; left: 6px; bottom: 0; width: 74px; height: 104px; border-radius: 12px 40px 40px 12px; background: var(--metal); box-shadow: 0 8px 18px #000a; }
.by-arm span { position: absolute; left: 30px; bottom: 44px; width: 60px; height: 340px; transform-origin: 50% 100%; }
.by-arm i { position: absolute; left: 20px; top: 40px; bottom: 0; width: 21px; border-radius: 9px; background: linear-gradient(90deg, #5d574c, #fffbe8 38%, #a89f8a 60%, #554f43); }
.by-arm b { position: absolute; left: 0; top: 0; width: 60px; height: 60px; border-radius: 50%; background: radial-gradient(circle at 34% 26%, #ffd0bc, #cf3d26 34%, #7c1509 78%); box-shadow: 0 8px 14px #0009, inset -5px -8px 12px #3a0602; }
.by-arm:not(:disabled) { cursor: pointer; }
.by-arm:not(:disabled):hover b { filter: brightness(1.15); }
.by-arm:focus-visible { outline: 4px solid #fff; border-radius: 20px; }

.by-deck { position: absolute; left: 206px; right: 206px; top: 630px; z-index: 7; border-radius: 20px; }
.by-deck :deep(.lcd) { border-radius: 7px; background: #140b06; }
.by-deck :deep(.lcd small), .by-deck :deep(.lcd i) { color: #dcc79a; }
.by-deck :deep(.lcd b) { font: 700 25px/1.15 var(--type); }
.by-deck :deep(.lcd-bet button), .by-deck :deep(.how) { background: #2f1a0e; }
.by-deck :deep(.names) { color: #ffd68a; }
.by-deck :deep(.spin) { border-color: #d9cdb0; background: radial-gradient(circle at 38% 12%, #f2a184, #b53a24 32%, #6a140a 82%); box-shadow: 0 8px 0 #3d0d06, 0 0 26px #ff6a2a88, inset 0 5px 10px #fff7; }

.by-tray { position: absolute; left: 236px; width: 808px; top: 750px; height: 64px; z-index: 6; border-radius: 6px 6px 26px 26px; background: linear-gradient(#0a0604 0 40%, #2c241a), var(--metal); border: 6px solid; border-color: #6d6554 #cfc6b0 #efe6cf; }
.by-tray img { position: absolute; width: 38px; height: 38px; max-width: none; }
.by-tray p { position: absolute; inset: 0; display: grid; place-items: center; font-size: 14px; font-weight: 700; color: #ffeec2; text-shadow: 0 0 5px #000, 0 0 5px #000, 0 1px 2px #000, 0 0 10px #000; }

.by-big { position: absolute; inset: 330px -60px auto; z-index: 10; text-align: center; pointer-events: none; font: 900 118px/1 var(--sign); color: #ffd98a; -webkit-text-stroke: 14px #6a140a; paint-order: stroke fill; filter: drop-shadow(0 8px 0 #2a0803) drop-shadow(0 0 40px #ff8a2a); }
.by-explain { position: absolute; left: 258px; width: 764px; top: 12px; z-index: 12; }
.by-explain p { min-height: 138px; display: grid; place-items: center; padding: 12px 60px; border: 4px solid #cdb98c; border-radius: 20px; background: #24120a; text-align: center; font-size: 18px; font-weight: 600; line-height: 1.4; text-wrap: balance; }

@media (prefers-reduced-motion: no-preference) {
  .by-rays { animation: by-turn 60s linear infinite; }
  .is-spinning .by-rays { animation-duration: 60s; opacity: .6; }
  .by-bulbs i { animation: by-chase 1.8s steps(1) infinite; }
  .by-dots { animation: by-dots 1s steps(2, jump-none) infinite alternate; }
  .by-column { animation: by-dots 1.4s steps(2, jump-none) infinite alternate; }
  .is-spinning .by-dots, .is-spinning .by-column { animation-duration: .35s; }
  .is-giant.is-spinning .by-chorus img, .is-giant.is-spinning .by-logo img { animation: by-kick .35s ease-in-out infinite alternate; }
  .by-arm span { transition: transform .32s cubic-bezier(.3, 1.5, .5, 1); }
  .by-arm.is-pulled span { transform: rotate(9deg) scaleY(.34); transition: transform .2s ease-in; }
  .by-tray img { animation: by-drop .32s ease-in both; }
  .by-big { animation: by-big 3.2s both; }
}
@keyframes by-turn { to { transform: rotate(360deg); } }
@keyframes by-chase { 0%, 66% { filter: none; } 67%, 100% { filter: brightness(.45); } }
@keyframes by-kick { from { transform: rotate(-9deg); } to { transform: translateY(-12px) rotate(9deg); } }
@keyframes by-dots { from { border-color: #ffe9a8; } to { border-color: #c8702a; } }
@keyframes by-drop { from { opacity: 0; translate: 0 -120px; } }
@keyframes by-big { 0% { opacity: 0; transform: scale(.2); } 12% { opacity: 1; transform: scale(1.12); } 20%, 86% { opacity: 1; transform: scale(1); } 100% { opacity: 0; } }

/* the giant: as wide as the doorway, trimmed in worn brass, the prize bigger than her name */
.is-giant { --metal: linear-gradient(100deg, #5a3a12, #d8ab58 9%, #f8e3a4 15%, #a9782c 28%, #7a5218 44%, #cfa04c 58%, #f3d88e 64%, #946722 80%, #4a2e0c); }
.is-giant .by-body { left: 30px; width: 1220px; border-width: 15px; border-color: #ecc878 #8a5f22 #8a5f22 #f3d88e; }
.is-giant .by-top { left: 80px; width: 1120px; border-color: #f8e3a4 #94672a #94672a #ecc878; }
.is-giant .by-logo { display: flex; justify-content: center; align-items: center; gap: 46px; padding-top: 14px; font-size: 68px; line-height: 74px; }
.is-giant .by-logo img { width: 104px; height: 104px; margin: -10px 0 -20px; max-width: none; -webkit-text-stroke: 0; }
.by-chorus img { position: absolute; bottom: -12px; width: 92px; height: 92px; max-width: none; filter: drop-shadow(0 3px 4px #0008); }
.is-giant .by-signs::before { content: ""; z-index: -1; position: absolute; inset: 2px -4px; border-radius: 12px; background: radial-gradient(ellipse at 50% 50%, #0000 30%, #1a0804b0), repeating-conic-gradient(from 3deg at 50% 60%, #a5382c 0 6deg, #e0b878 6deg 12deg); box-shadow: inset 0 0 30px #1a0804; }
.is-giant .by-signs > * { position: relative; }
.is-giant .by-signs { isolation: isolate; left: 84px; width: 1112px; top: 158px; height: 154px; gap: 20px; }
.is-giant .by-times { padding: 12px 18px 14px; border-color: #c89a48; }
.is-giant .by-times small { font-size: 17px; }
.is-giant .by-times b { font-size: 46px; }
.by-million { position: relative; }
.is-giant .by-million { padding: 15px 30px 17px; border: 6px solid #ecc878; border-radius: 20px; box-shadow: 0 0 60px var(--react), 0 10px 24px #000a, inset 0 0 30px #ffc86a88; }
.is-giant .by-million small { font-size: 18px; }
.by-million span { display: inline-flex; align-items: center; gap: 10px; font: 900 78px/1 var(--sign); text-shadow: 0 4px 0 #4a120e; }
.is-giant .by-million :deep(.mc) { font-size: 70px; padding: 5px 9px; gap: 5px; }
.by-dots { position: absolute; inset: 3px; border: 7px dotted #ffdc7a; border-radius: 13px; filter: drop-shadow(0 0 5px #ffb03a); pointer-events: none; }
.is-giant .by-million :deep(.mc) { text-shadow: none; }
.is-giant .by-note { flex: none; width: 250px; max-width: none; padding: 12px 14px; border: 3px solid #c89a48; border-radius: 9px; background: linear-gradient(#3b2a1c, #1e130b); text-align: center; font-size: 19px; line-height: 1.3; }
.by-column { position: absolute; top: 170px; bottom: 20px; width: 0; border-left: 17px dotted #ffd06a; filter: drop-shadow(0 0 7px #ff9a2a); }
.by-column.is-left { left: 53px; }
.by-column.is-right { right: 53px; }
.is-giant .by-window { left: 80px; top: 318px; width: 1120px; }
.is-giant .by-frame { padding: 14px 18px; }
.is-giant .by-reel :deep(.cr-cell svg) { width: 112px; height: 112px; }
.is-giant .by-arm { left: 1126px; top: -270px; height: 640px; }
.is-giant .by-arm span { height: 580px; }
.is-giant .by-arm b { width: 88px; height: 88px; left: -14px; }
.is-giant .by-deck { left: 80px; right: 80px; top: 710px; }
.is-giant .by-tray { left: 80px; width: 1120px; top: 830px; }
.is-giant .by-explain { left: 180px; width: 920px; }

/* phones, 480 x 850: the machine fills the screen, tray between glass and deck */
.is-compact .by-body { left: 0; width: 480px; top: 60px; border-width: 6px; border-radius: 30px 30px 6px 6px; }
.is-compact .by-lamp { display: none; }
.is-compact .by-top { left: 8px; width: 464px; top: 8px; height: 112px; border-width: 6px; border-radius: 44px 44px 10px 10px; }
.is-compact .by-logo { padding-top: 22px; font-size: 36px; -webkit-text-stroke-width: 6px; }
.is-compact .by-bulbs i:nth-child(even) { display: none; }
.is-compact .by-signs { left: 12px; width: 456px; top: 128px; height: auto; flex-wrap: wrap; gap: 6px; }
.is-compact .by-sign { padding: 4px 10px 5px; }
.is-compact .by-sign small { font-size: 14px; }
.is-compact .by-sign :deep(.mc) { font-size: 24px; }
.is-compact .by-times { min-width: 0; padding: 4px 9px; }
.is-compact .by-times b { font-size: 24px; }
.is-compact .by-jackpot { padding: 4px 6px 5px; }
.is-compact .by-note { flex: none; max-width: none; width: 100%; text-align: center; font-size: 14px; }
.is-compact .by-window { left: 10px; top: 246px; transform: scale(.56); transform-origin: 0 0; }
.is-compact .by-arm { left: 742px; width: 90px; }
.is-compact .by-tray { left: 10px; width: 460px; top: 474px; height: 128px; border-radius: 6px 6px 20px 20px; }
.is-compact .by-tray p { padding: 0 20px; text-align: center; font-size: 16px; line-height: 1.4; text-wrap: balance; }
.is-compact .by-deck { left: 6px; right: 6px; top: 640px; height: 204px; --spin-size: 118px; }
.is-compact .by-big { inset: 300px 0 auto; font-size: 68px; -webkit-text-stroke-width: 9px; }
.is-compact .by-explain { left: 8px; width: 464px; top: 8px; }
.is-compact .by-explain p { padding: 12px 18px; min-height: 226px; }

.is-compact.is-giant .by-body { left: 0; width: 480px; }
.is-compact.is-giant .by-top { left: 8px; width: 464px; }
.is-compact.is-giant .by-logo { gap: 14px; padding-top: 12px; font-size: 46px; line-height: 52px; }
.is-compact.is-giant .by-logo img { width: 74px; height: 74px; margin: -4px 0 -16px; }
.is-compact.is-giant .by-tag { font-size: 14px; letter-spacing: 0; padding: 1px 10px 2px; }
.is-compact.is-giant .by-signs { left: 8px; width: 464px; top: 126px; height: auto; gap: 6px 12px; }
.is-compact.is-giant .by-million { order: -1; width: 100%; padding: 10px 8px 12px; border-width: 4px; }
.is-compact.is-giant .by-million span { gap: 6px; font-size: 54px; }
.is-compact.is-giant .by-million :deep(.mc) { font-size: 48px; padding: 3px 6px; gap: 3px; }
.is-compact.is-giant .by-dots { border-width: 5px; }
.is-compact.is-giant .by-times { display: flex; align-items: center; gap: 8px; padding: 3px 12px; }
.is-compact.is-giant .by-times small { margin: 0; font-size: 15px; }
.is-compact.is-giant .by-times b { font-size: 27px; }
.is-compact.is-giant .by-note { flex: 1; width: auto; padding: 4px 8px; text-align: center; font-size: 15px; }
.is-compact.is-giant .by-signs::before { inset: -2px; }
.is-compact.is-giant .by-window { left: 8px; top: 312px; transform: scale(.38); }
.is-compact.is-giant .by-arm { left: 1118px; width: 104px; }
.is-compact.is-giant .by-tray { left: 10px; width: 460px; top: 474px; }
.is-compact.is-giant .by-deck { left: 6px; right: 6px; top: 640px; }
.is-compact.is-giant .by-explain { left: 8px; width: 464px; }
</style>
