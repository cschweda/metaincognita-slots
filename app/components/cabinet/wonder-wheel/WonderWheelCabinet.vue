<!-- app/components/cabinet/wonder-wheel/WonderWheelCabinet.vue -->
<!-- Wonder Wheel as a night at the fair. The wheel is always on show; when a
     spin wins a turn it swings to center stage. Display only: the store and
     engine decide everything. -->
<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import CabinetDeck from '~/components/cabinet/CabinetDeck.vue'
import CabinetReel from '~/components/cabinet/CabinetReel.vue'
import SceneReact from '~/components/cabinet/SceneReact.vue'
import CabinetStage from '~/components/cabinet/CabinetStage.vue'
import { useHeldOutcome } from '~/composables/useHeldOutcome'
import { usePayDemo } from '~/composables/usePayDemo'
import { useReelSpin } from '~/composables/useReelSpin'
import { useReelSymbols } from '~/composables/useReelSymbols'
import { useSpinControls } from '~/composables/useSpinControls'
import { useStageLoop } from '~/composables/useStageLoop'
import type { SpinOutcome, WheelMachineDef } from '~/engine'
import { useSlotsStore } from '~/stores/slots'
import { cabinetMessage } from '~/utils/cabinetMessage'
import { formatCredits } from '~/utils/format'
import { howItPays } from '~/utils/howItPays'
import { Particles } from '~/utils/particles'
import { sizedContext } from '~/utils/sizedContext'
import { voiceFor, wheelTicker } from '~/utils/soundBank'
import { summariseWins } from '~/utils/winLines'
import { WHEEL_DEFS, WHEEL_SYMBOLS } from './art'
import BigWheel from './BigWheel.vue'
import { drawRides, FAIR, paintFair, RIDES } from './scene'

const WIDE = { w: 1280, h: 800 }
const COMPACT = { w: 480, h: 850 }
const CELL = 146
const REELS = 3
const FRONT = { w: 1760, h: 860 }
const FIREWORKS = ['#ff3d9a', '#29e0ff', '#ffd23f', '#b07cff', '#4dff9a']

const store = useSlotsStore()
const def = computed(() => store.currentDef as WheelMachineDef | null)
const { labelFor } = useReelSymbols(def)
const { canSpin, stuck } = useSpinControls()

type Landed = { type: 'wheel-landed', wedgeIndex: number, credits: number }
const wheelResult = (out: SpinOutcome | null): Landed | null =>
  (out?.featureEvents.find(e => e.type === 'wheel-landed') as Landed | undefined) ?? null
const ownOutcome = (): SpinOutcome | null =>
  store.lastOutcome !== null && store.lastOutcome.machineId === def.value?.id ? store.lastOutcome : null

// ── reels: a wheel turn has no reel grid, so they keep the spin that won it ──
const lastGrid = ref<string[][] | null>(null)
watch(() => store.lastOutcome, () => {
  const out = ownOutcome()
  if (out !== null && out.grid.length === REELS) lastGrid.value = out.grid
}, { immediate: true, flush: 'sync' }) // sync: the strips must never lag the booked outcome
const { strips, offsetY, blur, durationMs, revealed, hot } = useReelSpin({
  reelCount: () => REELS,
  visibleRows: 3,
  grid: () => lastGrid.value ?? def.value?.physicalStrips.map(s => [s[s.length - 1]!, s[0]!, s[1]!]) ?? [],
  filler: () => Object.keys(def.value?.symbols ?? {}),
  skip: () => wheelResult(ownOutcome()) !== null,
  stride: CELL,
  direction: 'down'
})

// ── the wheel ──
const wheel = ref<InstanceType<typeof BigWheel> | null>(null)
const landed = ref<number | null>(wheelResult(store.spinning ? null : ownOutcome())?.wedgeIndex ?? null)
const turning = ref(false)
const showcase = ref(false) // hold center stage a moment after it stops
let showcaseTimer: ReturnType<typeof setTimeout> | undefined
const armed = computed(() => store.currentState?.wheel?.pending === true && !store.spinning)
const spotlight = computed(() => armed.value || turning.value || showcase.value)

watch(() => store.spinning, (spinning) => {
  if (!spinning) return
  clearTimeout(showcaseTimer)
  showcase.value = false
  big.value = null
  landed.value = null
  const out = ownOutcome()
  const result = wheelResult(out)
  if (result === null || out === null) return
  turning.value = true
  if (!reduced.value) wheelTicker()
  wheel.value?.turnTo(result.wedgeIndex, reduced.value, () => {
    turning.value = false
    landed.value = result.wedgeIndex
    showcase.value = true
    showcaseTimer = setTimeout(() => {
      showcase.value = false
    }, 3200)
    if (def.value !== null) voiceFor('wheel').reveal(def.value, out)
    store.revealDone()
  })
})

// ── result ──
const big = ref<string | null>(null)
let timers: ReturnType<typeof setTimeout>[] = []
const front = new Particles()
const sky = new Particles()
const held = useHeldOutcome(celebrate)
const heldIs = (type: string): boolean => held.value?.featureEvents.some(e => e.type === type) ?? false
const wins = computed(() =>
  def.value !== null && !store.spinning && revealed.value >= REELS && wheelResult(held.value) === null
    ? summariseWins(def.value, held.value)
    : [])

const stageWidth = (): number => frontEl.value?.parentElement?.clientWidth || WIDE.w
function celebrate(out: SpinOutcome): void {
  const prize = wheelResult(out)
  if (out.totalPayout === 0 || out.totalPayout < out.coinsIn) return
  const compact = stageWidth() < 700
  if (prize !== null) big.value = `${prize.credits >= 1000 ? 'MEGA ' : ''}+${formatCredits(prize.credits)}`
  else if (out.totalPayout >= out.coinsIn * 25) big.value = out.totalPayout >= out.coinsIn * 200 ? 'MEGA WIN' : 'BIG WIN'
  timers.forEach(clearTimeout)
  timers = [setTimeout(() => {
    big.value = null
  }, 3000)]
  if (reduced.value) return
  const x = prize !== null || compact ? stageWidth() / 2 : 967
  front.coins(x, compact ? 560 : 640, 420, Math.min(170, 14 + out.totalPayout))
  if (prize === null && big.value === null) return
  // spaced out: never more than about two bursts a second
  for (let i = 0; i < (out.totalPayout >= 400 ? 6 : 3); i++) {
    timers.push(setTimeout(() => {
      front.firework(stageWidth() * (0.15 + Math.random() * 0.7), 90 + Math.random() * 200, FIREWORKS[i % 5]!, 40)
    }, i * 480))
  }
}

const message = computed(() => {
  if (turning.value) return 'Round and round it goes…'
  if (store.spinning) return 'Good luck…'
  if (demoStep.value !== null) return 'Just an example, not a spin'
  if (armed.value) return 'You won a free turn of the wheel!'
  const out = held.value
  const prize = wheelResult(out)
  let text = out === null ? '' : cabinetMessage(out)
  if (prize !== null) text = `The wheel pays ${formatCredits(prize.credits)}. That turn was free.`
  else if (heldIs('wheel-wasted')) text = `WHEEL landed, but only a ${def.value?.maxCoins}-coin bet turns it. ${text}`
  if (store.demo !== null) return text || 'Watch this…'
  if (!canSpin.value) return `${text} ${stuck.value}`.trim()
  return text || 'Press SPIN or the space bar'
})
const winNames = computed(() =>
  demoStep.value === null ? wins.value.map(w => `${w.count} ${w.count === 1 ? w.symbolName : w.pluralName}`).join(' · ') : '')
const paid = computed(() => store.spinning ? '…' : formatCredits(held.value?.totalPayout ?? 0))

const signs = computed(() => {
  const d = def.value
  if (d === null) return []
  const sevens = d.paytable.find(e => e.id === '3w7')?.pay ?? 0
  const ready = store.currentBet === d.maxCoins
  return [
    { tone: 'gold', label: 'Wheel top prize', value: formatCredits(Math.max(...d.wedges.map(w => w.credits))) },
    { tone: 'pink', label: '3 Sevens', value: formatCredits(sevens * store.currentBet) },
    { tone: ready ? 'green' : 'grey', label: ready ? 'The wheel is' : `Needs ${d.maxCoins} coins`, value: ready ? 'ON' : 'OFF' }
  ]
})
/** What the equal-looking wedges hide. */
const megaOdds = computed(() => {
  const w = def.value?.wedges ?? []
  const top = w.reduce((a, b) => b.credits > a.credits ? b : a, w[0]!)
  return Math.round(w.reduce((s, x) => s + x.weight, 0) / top.weight)
})

// ── How this pays ──
const how = computed(() => def.value === null ? null : howItPays(def.value))
const { step: demoStep, toggle: toggleDemo } = usePayDemo(() => how.value?.paths.length ?? 0)
/** First three of a kind, then the WHEEL that wins a turn. */
const DEMO: (string | null)[][] = [['W7', 'W7', 'W7'], ['B1', 'CH', 'WH']]
const shownStrips = computed(() => {
  const demo = demoStep.value === null ? null : DEMO[demoStep.value]!
  return demo === null ? strips.value : strips.value.map((s, r) => s.map((sym, row) => row === 1 ? demo[r] ?? sym : sym))
})
const hits = computed(() => {
  if (demoStep.value === 0) return new Set(['0:1', '1:1', '2:1'])
  if (demoStep.value === 1) return new Set(['2:1'])
  if (store.spinning && !turning.value) return new Set<string>()
  if (spotlight.value) return new Set(['2:1'])
  return new Set(wins.value.flatMap(w => w.cells.map(c => `${c.reel}:${c.row}`)))
})

// ── canvases, all centered on the stage ──
const sceneEl = ref<HTMLCanvasElement | null>(null)
const backEl = ref<HTMLCanvasElement | null>(null)
const frontEl = ref<HTMLCanvasElement | null>(null)
let nextSkyburst = 2
let clock = 0
let rush = 0
const { reduced } = useStageLoop(frontEl, (t, dt) => {
  // the whole scene speeds up while the reels turn, and settles when they stop
  rush += ((store.spinning ? 1 : 0) - rush) * Math.min(1, 0.06 * dt)
  clock += dt / 60 * (1 + 1.6 * rush)
  const now = dt === 0 ? t : clock
  const b = sizedContext(backEl.value, RIDES.w, RIDES.h)
  if (b !== null) {
    b.clearRect(0, 0, RIDES.w, RIDES.h)
    b.translate(-RIDES.x, 0)
    if (dt > 0) {
      nextSkyburst -= dt / 60
      if (nextSkyburst <= 0) {
        nextSkyburst = 2 + Math.random() * 3
        sky.firework(-350 + Math.random() * 1980, 60 + Math.random() * 170, FIREWORKS[Math.floor(Math.random() * 5)]!)
      }
      sky.step(dt, RIDES.h)
      sky.draw(b, t)
    }
    drawRides(b, now)
  }
  const f = sizedContext(frontEl.value, FRONT.w, FRONT.h)
  if (f === null) return
  f.clearRect(0, 0, FRONT.w, FRONT.h)
  if (dt === 0) return
  const w = stageWidth()
  f.translate((FRONT.w - w) / 2, 0)
  if (turning.value) { // sparks fly off the rim
    const a = Math.random() * Math.PI * 2
    const r = w < 700 ? 226 : 330
    front.ember(w / 2 + Math.cos(a) * r, (w < 700 ? 330 : 352) + Math.sin(a) * r)
  }
  front.step(dt, FRONT.h)
  front.draw(f, t)
  wheel.value?.tick(dt)
})
onMounted(() => {
  const c = sizedContext(sceneEl.value, FAIR.w, FAIR.h)
  if (c === null) return
  c.translate(-FAIR.x, -FAIR.y)
  paintFair(c)
})
onBeforeUnmount(() => {
  clearTimeout(showcaseTimer)
  timers.forEach(clearTimeout)
})
</script>

<template>
  <CabinetStage
    v-if="def"
    v-slot="{ compact }"
    :wide="WIDE"
    :compact="COMPACT"
  >
    <div
      class="ww"
      :class="{ 'is-compact': compact, 'is-spotlit': spotlight, 'is-armed': armed }"
    >
      <!-- eslint-disable vue/no-v-html -->
      <svg
        class="ww-defs"
        width="0"
        height="0"
        aria-hidden="true"
      ><defs v-html="WHEEL_DEFS" /></svg>
      <!-- eslint-enable vue/no-v-html -->
      <canvas
        ref="sceneEl"
        class="ww-layer"
        aria-hidden="true"
        :style="{ left: `calc(50% - 640px + ${FAIR.x}px)`, top: `${FAIR.y}px`, width: `${FAIR.w}px`, height: `${FAIR.h}px` }"
      />
      <canvas
        ref="backEl"
        class="ww-layer"
        aria-hidden="true"
        :style="{ left: `calc(50% - 640px + ${RIDES.x}px)`, top: 0, width: `${RIDES.w}px`, height: `${RIDES.h}px` }"
      />

      <SceneReact
        :spinning="store.spinning"
        :result="held"
        style="--react: #ff5ab4"
      />

      <h1 class="ww-logo">
        Wonder Wheel
      </h1>
      <ul class="ww-signs">
        <li
          v-for="s in signs"
          :key="s.label"
          :class="`ww-sign is-${s.tone}`"
          data-test="sign"
        >
          <small>{{ s.label }}</small> <b>{{ s.value }}</b>
        </li>
      </ul>

      <div class="ww-frame">
        <div class="ww-reels">
          <CabinetReel
            v-for="(strip, r) in shownStrips"
            :key="r"
            class="ww-reel"
            :reel="r"
            :strip="strip"
            :cell-px="CELL"
            :offset-y="offsetY[r] ?? 0"
            :blur="blur[r] ?? 0"
            :duration-ms="durationMs[r] ?? 0"
            :hot="hot === r"
            :hits="hits"
            :art="WHEEL_SYMBOLS"
            :label-for="labelFor"
          />
          <div
            class="ww-line"
            aria-hidden="true"
            data-test="payline"
          />
        </div>
      </div>

      <div
        class="ww-veil"
        aria-hidden="true"
      />
      <div class="ww-wheel">
        <div
          class="ww-rays"
          aria-hidden="true"
        />
        <BigWheel
          ref="wheel"
          :def="def"
          :landed="landed"
          :lively="spotlight"
        />
      </div>
      <p
        class="ww-truth"
        data-test="truth"
      >
        The wedges look equal. They aren't: MEGA is 1 in {{ megaOdds }} turns.
      </p>

      <canvas
        ref="frontEl"
        class="ww-layer ww-front"
        aria-hidden="true"
      />
      <div
        v-if="big"
        class="ww-big"
        aria-hidden="true"
      >
        {{ big }}
      </div>

      <CabinetDeck
        class="ww-deck"
        :compact="compact"
        :message="message"
        :names="winNames"
        :paid="paid"
        :free="armed"
        :spin-label="armed ? 'SPIN THE WHEEL' : 'SPIN'"
        :demo-open="demoStep !== null"
        steps
        @how="toggleDemo"
      />
      <div
        class="ww-explain"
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
.ww { position: absolute; inset: 0; color: #fff; --deck-edge: #ff8ad0; --deck-glow: #ff3d9a99; --deck-bg: linear-gradient(#4a1a8c, #220a55 55%, #0f0430); --lcd-edge: #29c5ff; --lcd-glow: #29c5ff77; }
.ww-defs, .ww-layer { position: absolute; max-width: none; }
.ww-front { left: calc(50% - 880px); top: 0; width: 1760px; height: 860px; z-index: 9; pointer-events: none; }

.ww-logo { position: absolute; left: 690px; right: 36px; top: 12px; text-align: center; font: 56px/1 Bungee, sans-serif; text-transform: uppercase; white-space: nowrap; color: #fff; text-shadow: 0 0 6px #ff3d9a, 0 0 18px #ff3d9a, 0 0 42px #ff1f8a, 0 4px 0 #6a0050; }
.ww-signs { position: absolute; left: 712px; right: 58px; top: 84px; display: flex; gap: 12px; }
.ww-sign { flex: 1; padding: 6px 6px 7px; text-align: center; border: 3px solid #fff3b0; border-radius: 14px; background: linear-gradient(var(--a), var(--b)); box-shadow: 0 0 22px var(--g), inset 0 2px 0 #fff8; white-space: nowrap; }
.ww-sign small { display: block; font: 700 12px/1.3 system-ui, sans-serif; letter-spacing: .6px; text-transform: uppercase; }
.ww-sign b { display: block; font: 27px/1 Bungee, sans-serif; text-shadow: 0 2px 0 #0007; }
.is-gold { --g: #ffb020; --a: #b85000; --b: #8a3500; }
.is-pink { --g: #ff3d9a; --a: #d01773; --b: #94004f; }
.is-green { --g: #3fe07a; --a: #0b8050; --b: #00603f; }
.is-grey { --g: #0000; --a: #55506a; --b: #35304a; }

.ww-frame { position: absolute; left: 712px; top: 164px; width: 510px; height: 468px; padding: 15px; border-radius: 26px; background: linear-gradient(135deg, #fff, #9a8fc0 16%, #3b2a78 34%, #ff7ac4 52%, #6a1fae 70%, #fff 84%, #7a6ab0); box-shadow: 0 18px 50px #000a, 0 0 60px #ff3d9a99; }
.ww-reels { position: relative; display: flex; gap: 8px; height: 100%; overflow: hidden; border-radius: 14px; background: #1a0040; }
.ww-reel { background: linear-gradient(#cbb8f5, #fff 32%, #fff 68%, #cbb8f5); }
.ww-reel :deep(.cr-cell) { border-bottom-color: #cbb8f588; }
.ww-reel::after { content: ""; position: absolute; inset: 0; z-index: 3; pointer-events: none; background: linear-gradient(#1a0040dd, #1a004000 26%, #1a004000 74%, #1a0040dd); }
.ww-line { position: absolute; inset: 50% 0 auto; z-index: 4; height: 3px; margin-top: -1.5px; background: #e8174e; opacity: .75; box-shadow: 0 0 8px #ff3d9a; }
.ww-line::before, .ww-line::after { content: ""; position: absolute; top: -10px; border: 11.5px solid transparent; }
.ww-line::before { left: 0; border-left-color: #e8174e; border-right: 0; }
.ww-line::after { right: 0; border-right-color: #e8174e; border-left: 0; }

.ww-veil { position: absolute; inset: -200px -700px; z-index: 6; background: radial-gradient(circle at 50% 46%, #14052e33, #0a0220e6 46%); opacity: 0; pointer-events: none; transition: opacity .6s; }
.is-spotlit .ww-veil { opacity: 1; }
.ww-wheel { position: absolute; left: 15px; top: 14px; width: 660px; height: 660px; z-index: 1; filter: drop-shadow(0 14px 30px #0009); }
.is-spotlit .ww-wheel { z-index: 7; transform: translate(295px, 0) scale(1.03); }
.ww-rays { position: absolute; inset: -170px; border-radius: 50%; background: repeating-conic-gradient(#ffd23f55 0 7.5deg, #0000 7.5deg 15deg); mask-image: radial-gradient(#000 45%, #0000 70%); }
.ww-truth { position: absolute; left: 690px; width: 460px; top: 638px; z-index: 7; text-align: center; font-size: 14px; font-weight: 600; text-shadow: 0 1px 4px #000, 0 0 8px #000; }
.is-spotlit .ww-truth { opacity: 0; }

.ww-big { position: absolute; inset: 270px -60px auto; z-index: 10; text-align: center; pointer-events: none; font: 104px/1 Bungee, sans-serif; color: #fffbe0; text-shadow: 0 0 10px #ff3d9a, 0 0 40px #ff1f8a, 0 6px 0 #6a0050, 0 0 4px #6a0050; }
.ww-deck { position: absolute; left: 30px; right: 30px; bottom: 12px; z-index: 11; }
.is-armed .ww-deck :deep(.spin) { font-size: 17px; }
.ww-explain { position: absolute; left: 712px; width: 510px; top: 10px; z-index: 12; }
.ww-explain p { min-height: 146px; display: grid; place-items: center; padding: 14px 22px; border: 2px solid #ff8ad0; border-radius: 14px; background: #15042f; text-align: center; font-size: 17px; font-weight: 600; line-height: 1.4; text-wrap: balance; }

@media (prefers-reduced-motion: no-preference) {
  .ww-wheel { transition: transform .7s cubic-bezier(.3, 1.4, .5, 1); }
  .ww-rays { animation: ww-rays 50s linear infinite; }
  .ww-big { animation: ww-big 3s both; }
  .is-armed .ww-deck :deep(.spin:not(:disabled)) { animation: ww-call 1.1s ease-in-out infinite alternate; }
}
@keyframes ww-rays { to { transform: rotate(360deg); } }
@keyframes ww-call { to { transform: scale(1.12); } }
@keyframes ww-big { 0% { opacity: 0; transform: scale(.2); } 14% { opacity: 1; transform: scale(1.15); } 22%, 84% { opacity: 1; transform: scale(1); } 100% { opacity: 0; transform: scale(1.2); } }

/* phones, 480 x 850: the wheel rises behind the reels, then comes forward */
.is-compact .ww-logo { left: 0; right: 0; top: 8px; z-index: 2; font-size: 38px; }
.is-compact .ww-wheel { left: -90px; top: -68px; transform: scale(.62); }
.is-compact.is-spotlit .ww-wheel { transform: translate(0, 62px) scale(.7); }
.is-compact .ww-frame { left: 77px; top: 262px; z-index: 2; transform: scale(.64); transform-origin: 0 0; }
.is-compact .ww-signs { left: 8px; right: 8px; top: 568px; z-index: 2; gap: 6px; }
.is-compact .ww-sign { padding: 4px 2px; }
.is-compact .ww-sign small { font-size: 13px; letter-spacing: 0; }
.is-compact .ww-sign b { font-size: 22px; }
.is-compact .ww-truth { left: 0; width: 100%; top: 624px; font-size: 15px; }
.is-compact .ww-deck { left: 6px; right: 6px; bottom: 6px; height: 196px; --spin-size: 112px; }
.is-compact .ww-big { inset: 280px 0 auto; font-size: 64px; }
.is-compact .ww-explain { left: 10px; right: 10px; top: 54px; width: auto; }
</style>
