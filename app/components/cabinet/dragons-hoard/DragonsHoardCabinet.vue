<!-- app/components/cabinet/dragons-hoard/DragonsHoardCabinet.vue -->
<!-- Dragon's Hoard as a modern video slot. Display only: outcomes, credits and
     wins all come from the store and engine. -->
<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import CabinetReel from '~/components/cabinet/CabinetReel.vue'
import CabinetStage from '~/components/cabinet/CabinetStage.vue'
import { useHeldOutcome } from '~/composables/useHeldOutcome'
import { useReelSpin } from '~/composables/useReelSpin'
import { useReelSymbols } from '~/composables/useReelSymbols'
import { useSpinControls } from '~/composables/useSpinControls'
import { useStageLoop } from '~/composables/useStageLoop'
import type { SpinOutcome, VideoMachineDef } from '~/engine'
import { useSlotsStore } from '~/stores/slots'
import { cabinetMessage } from '~/utils/cabinetMessage'
import { formatCents, formatCredits } from '~/utils/format'
import { howItPays } from '~/utils/howItPays'
import { Particles } from '~/utils/particles'
import { summariseWins } from '~/utils/winLines'
import { DRAGON_DEFS, DRAGON_FACE, DRAGON_SYMBOLS } from './art'
import { dragonHeadAt, drawDragonBody } from './dragon'
import { paintScene, SCENE } from './scene'

const WIDE = { w: 1280, h: 800 }
const COMPACT = { w: 480, h: 760 }
const CELL = 157
/** The front canvas is wider than the cabinet so fire and coins are never cut off. */
const FRONT = { x: -240, w: 1760, h: 860 }
const REELS = 5

const store = useSlotsStore()
const def = computed(() => store.currentDef as VideoMachineDef | null)
const { labelFor } = useReelSymbols(def)
const { canSpin, inFeature, spin } = useSpinControls()

// ── reels ──
const grid = computed<string[][]>(() => {
  const d = def.value
  if (d === null) return []
  const out = store.lastOutcome
  if (out !== null && out.machineId === d.id && out.grid.length === REELS) return out.grid
  return d.strips.map(s => [s[0]!, s[1]!, s[2]!])
})
const { strips, offsetY, blur, durationMs, revealed } = useReelSpin({
  reelCount: () => REELS,
  visibleRows: 3,
  grid: () => grid.value,
  filler: () => Object.keys(def.value?.symbols ?? {}),
  stride: CELL,
  direction: 'down'
})

// ── result ──
const fury = ref(0) // dragon's excitement, 0..2: drives fire and head size
const big = ref<string | null>(null)
let bigTimer: ReturnType<typeof setTimeout> | undefined
const particles = new Particles()
const held = useHeldOutcome(celebrate)
const wins = computed(() =>
  def.value !== null && revealed.value >= REELS && !store.spinning ? summariseWins(def.value, held.value) : [])
const hits = computed(() => {
  if (demoPath.value !== null) return new Set(demoPath.value.map((row, reel) => `${reel}:${row}`))
  return new Set(wins.value.flatMap(w => w.cells.map(c => `${c.reel}:${c.row}`)))
})

/** The machine only parties when the player is not behind on the spin. */
function celebrate(out: SpinOutcome): void {
  const bet = store.currentBet
  if (out.totalPayout === 0 || out.totalPayout < out.coinsIn) return
  fury.value = out.totalPayout >= bet * 3 ? 1.6 : 0.8
  if (!reduced.value) particles.coins(640, 640, 500, Math.min(170, 20 + out.totalPayout))
  if (out.totalPayout >= bet * 4) {
    clearTimeout(bigTimer)
    big.value = out.totalPayout >= bet * 10 ? 'MEGA WIN' : 'BIG WIN'
    bigTimer = setTimeout(() => {
      big.value = null
    }, 2400)
  }
}

const message = computed(() => {
  if (store.spinning) return 'Good luck…'
  if (demoStep.value !== null) return 'Just an example, not a spin'
  const result = held.value === null ? '' : cabinetMessage(held.value)
  if (!canSpin.value) return `${result} Out of credits${inFeature.value ? '. The bonus is waiting.' : '.'}`.trim()
  return result || 'Press SPIN or the space bar'
})
const winNames = computed(() =>
  wins.value.slice(0, 3).map(w => `${w.count} ${w.count === 1 ? w.symbolName : w.pluralName}`).join(' · '))
const paid = computed(() => store.spinning ? '…' : formatCredits(held.value?.totalPayout ?? 0))

// ── signs: only what this machine really pays ──
const freeLeft = computed(() => {
  const f = store.currentState?.videoFeature
  return !store.spinning && f?.kind === 'freeSpins' ? f.remaining : null
})
const signs = computed(() => {
  const d = def.value
  if (d === null) return []
  const five = (sym: string): string => formatCredits(d.paytable.find(e => e.symbol === sym && e.length === 5)?.pay ?? 0)
  return [
    { tone: 'red', label: '5 Dragons', value: five('DR') },
    { tone: 'orange', label: '5 Phoenix', value: five('PH') },
    freeLeft.value === null
      ? { tone: 'green', label: `${d.scatter?.triggerCount ?? 0} Ingots`, value: `${d.freeSpins?.count ?? 0} FREE` }
      : { tone: 'green', label: 'Free games', value: `${freeLeft.value} LEFT` },
    { tone: 'blue', label: 'Ways to win', value: String(3 ** d.strips.length) }
  ]
})

// ── How this pays: a demonstration that never touches the game ──
const how = computed(() => def.value === null ? null : howItPays(def.value))
const demoStep = ref<number | null>(null)
const demoPath = computed(() => demoStep.value === null ? null : how.value?.paths[demoStep.value] ?? null)
/** The demo stands dragons on its path, so what lights up really does match. */
const shownStrips = computed(() => {
  const path = demoPath.value
  if (path === null) return strips.value
  return strips.value.map((strip, reel) => strip.map((sym, row) => path[reel] === row ? 'DR' : sym === 'DR' || sym === 'WD' ? 'TT' : sym))
})
let demoTimer: ReturnType<typeof setInterval> | undefined
function stopDemo(): void {
  clearInterval(demoTimer)
  demoStep.value = null
}
function toggleDemo(): void {
  if (demoStep.value !== null) return stopDemo()
  if (store.spinning || how.value === null) return
  demoStep.value = 0
  if (reduced.value) return // a still picture until it is closed
  demoTimer = setInterval(() => {
    const next = (demoStep.value ?? 0) + 1
    if (next >= (how.value?.paths.length ?? 0) * 2) stopDemo()
    else demoStep.value = next % how.value!.paths.length
  }, 1500)
}
watch(() => store.spinning, (s) => {
  if (s) {
    stopDemo()
    big.value = null
  }
})
const demoLine = computed(() => demoPath.value?.map((row, reel) => `${reel * 175.4 + 84},${row * CELL + CELL / 2}`).join(' ') ?? '')

// ── canvases ──
const sceneEl = ref<HTMLCanvasElement | null>(null)
const backEl = ref<HTMLCanvasElement | null>(null)
const frontEl = ref<HTMLCanvasElement | null>(null)
let head: HTMLImageElement | null = null

/** Sharp on dense screens without quadrupling the work. */
function sized(el: HTMLCanvasElement | null, w: number, h: number): CanvasRenderingContext2D | null {
  const c = el?.getContext('2d') ?? null
  if (el === null || c === null) return null
  const k = Math.min(1.5, window.devicePixelRatio || 1)
  if (el.width !== w * k) {
    el.width = w * k
    el.height = h * k
  }
  c.setTransform(k, 0, 0, k, 0, 0)
  return c
}

const { reduced, redraw } = useStageLoop(frontEl, (t, dt) => {
  const back = sized(backEl.value, WIDE.w, WIDE.h + 60)
  const front = sized(frontEl.value, FRONT.w, FRONT.h)
  if (back === null || front === null) return
  back.clearRect(0, 0, WIDE.w, WIDE.h + 60)
  drawDragonBody(back, t)

  const [hx, hy] = dragonHeadAt(t)
  front.clearRect(0, 0, FRONT.w, FRONT.h)
  front.translate(-FRONT.x, 0)
  if (head?.complete) {
    front.save()
    front.translate(hx, hy)
    front.rotate(Math.sin(t * 1.4) * 0.07)
    const s = 1 + fury.value * 0.12
    front.scale(s, s)
    front.drawImage(head, -98, -98, 196, 196)
    front.restore()
  }
  if (dt === 0) return // reduced motion: a still dragon, no particles
  if (Math.random() < 0.5 * dt) particles.ember(Math.random() * WIDE.w, WIDE.h + 10)
  if (fury.value > 0) {
    fury.value = Math.max(0, fury.value - 0.012 * dt)
    for (let i = 0; i < 4; i++) particles.fire(hx - 2, hy + 45, -1)
  }
  particles.step(dt, WIDE.h + 50)
  particles.draw(front, t)
})

onMounted(() => {
  const scene = sized(sceneEl.value, SCENE.w, SCENE.h)
  if (scene !== null) {
    scene.translate(-SCENE.x, -SCENE.y)
    paintScene(scene)
  }
  head = new Image()
  head.onload = () => redraw()
  head.src = `data:image/svg+xml;utf8,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="360" height="360" viewBox="-6 -6 112 112"><defs>${DRAGON_DEFS}</defs>${DRAGON_FACE}</svg>`)}`
})
onBeforeUnmount(() => {
  clearTimeout(bigTimer)
  clearInterval(demoTimer)
  particles.clear()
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
      class="dh"
      :class="{ 'is-compact': compact }"
    >
      <!-- eslint-disable vue/no-v-html -->
      <svg
        class="dh-defs"
        width="0"
        height="0"
        aria-hidden="true"
      ><defs v-html="DRAGON_DEFS" /></svg>
      <!-- eslint-enable vue/no-v-html -->
      <canvas
        ref="sceneEl"
        class="dh-scene"
        aria-hidden="true"
        :style="{ left: `calc(50% - 640px + ${SCENE.x}px)`, top: `${SCENE.y}px`, width: `${SCENE.w}px`, height: `${SCENE.h}px` }"
      />
      <canvas
        ref="backEl"
        class="dh-layer"
        aria-hidden="true"
      />

      <h1 class="dh-logo">
        <span>Dragon's Hoard</span>
      </h1>
      <ul class="dh-signs">
        <li
          v-for="s in signs"
          :key="s.tone"
          :class="`dh-sign is-${s.tone}`"
          data-test="sign"
        >
          <small>{{ s.label }}</small> <b>{{ s.value }}</b>
        </li>
      </ul>

      <div class="dh-frame">
        <div class="dh-reels">
          <CabinetReel
            v-for="(strip, r) in shownStrips"
            :key="r"
            class="dh-reel"
            :reel="r"
            :strip="strip"
            :cell-px="CELL"
            :offset-y="offsetY[r] ?? 0"
            :blur="blur[r] ?? 0"
            :duration-ms="durationMs[r] ?? 0"
            :hits="hits"
            :art="DRAGON_SYMBOLS"
            :label-for="labelFor"
          />
          <svg
            v-if="demoPath"
            class="dh-demo"
            viewBox="0 0 870 471"
            aria-hidden="true"
            data-test="how-path"
          >
            <polyline
              :points="demoLine"
              class="dh-demo-edge"
            />
            <polyline :points="demoLine" />
          </svg>
        </div>
      </div>
      <canvas
        ref="frontEl"
        class="dh-layer dh-front"
        aria-hidden="true"
      />
      <div
        v-if="big"
        class="dh-big"
        aria-hidden="true"
      >
        <span>{{ big }}</span>
      </div>

      <div class="dh-deck">
        <div class="dh-lcd is-credits">
          <small>Credits · 1¢ each</small>
          <b>{{ formatCredits(store.shownCreditBalance) }}</b>
          <i>{{ formatCents(store.shownBankrollCents) }}</i>
        </div>
        <div class="dh-lcd is-bet">
          <small>Bet</small>
          <b>{{ inFeature && !store.spinning ? 'FREE' : store.currentBet }}</b>
        </div>
        <div class="dh-say">
          <p data-test="message">
            {{ message }}
          </p>
          <p
            v-if="winNames"
            class="dh-names"
          >
            {{ winNames }}
          </p>
          <button
            type="button"
            class="dh-how"
            :aria-pressed="demoStep !== null"
            :disabled="store.spinning"
            data-test="how"
            @click="toggleDemo"
          >
            {{ demoStep === null ? 'How this pays' : 'Got it' }}
          </button>
        </div>
        <div class="dh-lcd is-paid">
          <small>Paid</small>
          <b data-test="paid">{{ paid }}</b>
        </div>
        <button
          type="button"
          class="dh-spin"
          :disabled="!canSpin"
          data-test="spin"
          @click="spin"
        >
          {{ inFeature && !store.spinning ? 'FREE SPIN' : 'SPIN' }}
        </button>
      </div>
      <div
        class="dh-explain"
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
.dh { position: absolute; inset: 0; color: #fff; }
.dh-defs, .dh-scene, .dh-layer { position: absolute; }
.dh-scene { max-width: none; }
.dh-layer { left: 0; top: 0; width: 1280px; height: 860px; }
.dh-front { left: -240px; width: 1760px; z-index: 5; pointer-events: none; }

.dh-logo { position: absolute; inset: 4px 0 auto; text-align: center; font: 62px/1 Bungee, sans-serif; letter-spacing: 2px; text-transform: uppercase; }
.dh-logo span, .dh-big span { background: linear-gradient(#fffde0, #ffd23f 40%, #ff7a18 58%, #fff0a0 75%, #e0103a); -webkit-background-clip: text; background-clip: text; color: transparent; filter: drop-shadow(0 3px 0 #6b0014) drop-shadow(0 0 16px #ff5a1f); }

.dh-signs { position: absolute; top: 80px; left: 190px; right: 190px; display: flex; gap: 14px; }
.dh-sign { flex: 1; padding: 6px 8px 7px; text-align: center; border: 3px solid #ffe27a; border-radius: 16px; box-shadow: 0 0 22px var(--g), inset 0 0 22px #0006, inset 0 2px 0 #fff8; background: linear-gradient(var(--a), var(--b)); }
.dh-sign small { display: block; font: 700 12px/1.3 system-ui, sans-serif; letter-spacing: 1.5px; text-transform: uppercase; }
.dh-sign b { display: block; font: 30px/1 Bungee, sans-serif; text-shadow: 0 2px 0 #0007; }
.is-red { --g: #ff2d5f; --a: #d8284a; --b: #a30027; }
.is-orange { --g: #ffb020; --a: #c25400; --b: #963900; }
.is-green { --g: #3fe07a; --a: #0b8050; --b: #00603f; }
.is-blue { --g: #4fb4ff; --a: #1f6fd8; --b: #0a3fa0; }

.dh-frame { position: absolute; left: 190px; top: 162px; width: 900px; height: 501px; padding: 15px; border-radius: 26px; background: linear-gradient(135deg, #fff6b0, #f39a10 18%, #8a3400 34%, #ffd84a 52%, #a34a00 70%, #fff0a0 84%, #c86a00); box-shadow: 0 18px 50px #000a, 0 0 60px #ff6a1f88; }
.dh-reels { position: relative; display: flex; gap: 7px; height: 100%; border-radius: 15px; overflow: hidden; background: #ffcf5a; box-shadow: inset 0 0 0 3px #6b2400; }
.dh-reel { background: linear-gradient(#7a1fae, #c2247c 45%, #ff6a3a); }
.dh-reel:nth-child(even) { background: linear-gradient(#0e5fc4, #1aa3c9 45%, #38d9a9); }
.dh-reel::after { content: ""; position: absolute; inset: 0; z-index: 3; pointer-events: none; background: linear-gradient(#0008, #0000 14%, #fff2 50%, #0000 86%, #0008); }
.dh-demo { position: absolute; inset: 0; z-index: 4; }
.dh-demo polyline { fill: none; stroke: #fff27a; stroke-width: 9; stroke-linecap: round; stroke-linejoin: round; opacity: .85; }
.dh-demo .dh-demo-edge { stroke: #5a0030; stroke-width: 16; }

.dh-big { position: absolute; inset: 300px 0 auto; z-index: 6; text-align: center; pointer-events: none; font: 92px/1 Bungee, sans-serif; }
@media (prefers-reduced-motion: no-preference) { .dh-big { animation: dh-big 2.4s both; } }
@keyframes dh-big { 0% { opacity: 0; transform: scale(.2); } 18% { opacity: 1; transform: scale(1.15); } 28%, 80% { opacity: 1; transform: scale(1); } 100% { opacity: 0; transform: scale(1.2); } }

.dh-deck { position: absolute; left: 150px; right: 150px; bottom: 12px; height: 112px; z-index: 7; display: flex; align-items: center; gap: 14px; padding: 0 24px; border: 3px solid #ffcf5a; border-radius: 26px 26px 40px 40px; background: linear-gradient(#5b2a9c, #2a0c58 55%, #15042f); box-shadow: inset 0 3px 0 #fff6, 0 0 40px #a13cff99; }
.dh-lcd { min-width: 104px; padding: 7px 14px; border: 2px solid #b37bff; border-radius: 12px; background: #0b0220; box-shadow: inset 0 0 14px #a13cff88; white-space: nowrap; }
.dh-lcd small { display: block; font-size: 11px; letter-spacing: 1px; text-transform: uppercase; color: #d9c4ff; }
.dh-lcd b { display: block; font: 24px/1.15 Bungee, sans-serif; color: #ffe45c; }
.dh-lcd i { display: block; font: 12px/1.2 system-ui, sans-serif; color: #d9c4ff; }
.dh-say { flex: 1; text-align: center; font-size: 16px; font-weight: 700; line-height: 1.25; text-wrap: balance; }
.dh-names { font-size: 13px; font-weight: 600; color: #ffe45c; }
.dh-how { margin-top: 4px; padding: 2px 14px; border: 1px solid #ffcf5a; border-radius: 99px; background: #2a0c58; color: #ffe9b0; font-size: 13px; font-weight: 600; }
.dh-spin { flex: none; width: 124px; height: 124px; margin-top: -34px; border: 6px solid #fff0a0; border-radius: 50%; font: 25px/1 Bungee, sans-serif; color: #fff; text-shadow: 0 2px 0 #5a0012; background: radial-gradient(circle at 38% 8%, #ff9a7a, #cf1a25 28%, #90001a 80%); box-shadow: 0 8px 0 #5a0012, 0 0 34px #ff4a2f, inset 0 5px 10px #fff9; }
.dh-spin:active:not(:disabled) { transform: translateY(6px); box-shadow: 0 2px 0 #5a0012; }
.dh-spin:disabled { filter: saturate(.45) brightness(.8); }
.dh button { cursor: pointer; }
.dh button:disabled { cursor: default; }
.dh button:focus-visible { outline: 4px solid #fff; outline-offset: 3px; }
.dh-explain { position: absolute; left: 190px; right: 190px; top: 80px; z-index: 6; }
.dh-explain p { padding: 12px 20px; border: 2px solid #ffcf5a; border-radius: 14px; background: #15042f; text-align: center; font-size: 17px; font-weight: 600; line-height: 1.4; text-wrap: balance; }

/* phones: 480 x 760, controls stacked under the reels */
.is-compact .dh-logo { top: 10px; font-size: 40px; letter-spacing: 0; }
.is-compact .dh-signs { left: 10px; right: 10px; top: 62px; display: grid; grid-template-columns: 1fr 1fr; gap: 8px; }
.is-compact .dh-sign { padding: 5px 6px; }
.is-compact .dh-sign small { font-size: 14px; }
.is-compact .dh-frame { left: 6px; top: 200px; transform: scale(.52); transform-origin: 0 0; }
.is-compact .dh-layer { left: -93px; top: 116px; transform: scale(.52); transform-origin: 0 0; }
.is-compact .dh-front { left: -217.8px; } /* -93 - 240 x .52 */
.is-compact .dh-big { top: 290px; font-size: 62px; }
.is-compact .dh-deck { left: 6px; right: 6px; bottom: 8px; height: 270px; display: grid; grid-template-columns: 1fr .8fr 1fr; grid-template-rows: auto 1fr auto; gap: 8px; padding: 12px; border-radius: 22px; }
.is-compact .dh-lcd { min-width: 0; padding: 6px 10px; }
.is-compact .dh-lcd small, .is-compact .dh-lcd i { font-size: 13px; letter-spacing: 0; }
.is-compact .dh-say { grid-column: 1 / 3; grid-row: 2 / 4; align-self: center; font-size: 19px; }
.is-compact .dh-names, .is-compact .dh-how { font-size: 16px; }
.is-compact .dh-how { margin-top: 8px; padding: 8px 18px; }
.is-compact .dh-spin { grid-column: 3; grid-row: 2 / 4; justify-self: center; align-self: center; margin: 0; width: 132px; height: 132px; }
.is-compact .dh-explain { left: 10px; right: 10px; top: 62px; }
</style>
