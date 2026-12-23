<!-- app/components/cabinet/VideoCabinet.vue -->
<!-- A modern 5-reel video slot. The theme brings the world (scene, art, moving
     characters, colors); this brings the game. Display only: outcomes, credits
     and wins all come from the store and engine. -->
<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import CabinetDeck from '~/components/cabinet/CabinetDeck.vue'
import CabinetReel from '~/components/cabinet/CabinetReel.vue'
import CabinetStage from '~/components/cabinet/CabinetStage.vue'
import { useHeldOutcome } from '~/composables/useHeldOutcome'
import { usePayDemo } from '~/composables/usePayDemo'
import { useReelSpin } from '~/composables/useReelSpin'
import { useReelSymbols } from '~/composables/useReelSymbols'
import { useSpinControls } from '~/composables/useSpinControls'
import { useStageLoop } from '~/composables/useStageLoop'
import type { SpinOutcome, VideoMachineDef } from '~/engine'
import { useSlotsStore } from '~/stores/slots'
import { cabinetMessage } from '~/utils/cabinetMessage'
import { formatCredits } from '~/utils/format'
import { howItPays } from '~/utils/howItPays'
import { Particles } from '~/utils/particles'
import { sizedContext } from '~/utils/sizedContext'
import { summariseWins } from '~/utils/winLines'
import type { VideoTheme } from './videoTheme'

const props = defineProps<{ theme: VideoTheme }>()

const WIDE = { w: 1280, h: 800 }
const COMPACT = { w: 480, h: 760 }
const CELL = 157
/** Canvases are wider than the cabinet so nothing is cut off at its edges. */
const BACK = { x: -400, w: 2080, h: 860 }
const FRONT = { x: -240, w: 1760, h: 860 }
const REELS = 5

const store = useSlotsStore()
const def = computed(() => store.currentDef as VideoMachineDef | null)
const { labelFor } = useReelSymbols(def)
const { canSpin, inFeature } = useSpinControls()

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
const big = ref<string | null>(null)
let bigTimer: ReturnType<typeof setTimeout> | undefined
const mood = { fury: 0, particles: new Particles() }
const held = useHeldOutcome(celebrate)
const wins = computed(() =>
  def.value !== null && revealed.value >= REELS && !store.spinning ? summariseWins(def.value, held.value) : [])
const hits = computed(() => {
  if (demoPath.value !== null) return new Set(demoPath.value.map((row, reel) => `${reel}:${row}`))
  return new Set(shownWins.value.flatMap(w => w.cells.map(c => `${c.reel}:${c.row}`)))
})

/** The machine only parties when the player is not behind on the spin. */
function celebrate(out: SpinOutcome): void {
  const bet = store.currentBet
  const free = out.featureEvents.find(e => e.type === 'free-spins-triggered')
  if (free === undefined && (out.totalPayout === 0 || out.totalPayout < out.coinsIn)) return
  mood.fury = free !== undefined ? 2 : out.totalPayout >= bet * 3 ? 1.6 : 0.8
  if (!reduced.value) mood.particles.coins(640, 640, 500, Math.min(170, 20 + out.totalPayout))
  if (free !== undefined || out.totalPayout >= bet * 4) {
    clearTimeout(bigTimer)
    big.value = free !== undefined ? `${free.count} FREE GAMES` : out.totalPayout >= bet * 10 ? 'MEGA WIN' : 'BIG WIN'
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

// Winning lines: all together first, then one at a time with its number.
const lineWins = computed(() => wins.value.filter(w => w.pattern !== null))
const solo = ref<number | null>(null)
let soloTimer: ReturnType<typeof setInterval> | undefined
watch(lineWins, (lines) => {
  clearInterval(soloTimer)
  solo.value = null
  if (lines.length < 2 || reduced.value) return
  soloTimer = setInterval(() => {
    const next = solo.value === null ? 0 : solo.value + 1
    solo.value = next < lineWins.value.length ? next : null
  }, 1300)
})
const shownWins = computed(() => solo.value === null ? wins.value : [lineWins.value[solo.value]!])
const winNames = computed(() => {
  if (demoStep.value !== null) return ''
  const named = (w: (typeof wins.value)[number]): string => `${w.count} ${w.count === 1 ? w.symbolName : w.pluralName}`
  const one = shownWins.value.length === 1 ? shownWins.value[0]! : null
  if (one !== null && one.lineNumber !== null) return `Line ${one.lineNumber}: ${named(one)} ${one.count === 1 ? 'pays' : 'pay'} ${formatCredits(one.payout)}`
  if (lineWins.value.length > 1) return `${lineWins.value.length} winning lines`
  return wins.value.slice(0, 3).map(named).join(' · ')
})
const paid = computed(() => store.spinning ? '…' : formatCredits(held.value?.totalPayout ?? 0))

// ── signs: only what this machine really pays ──
const freeLeft = computed(() => {
  const f = store.currentState?.videoFeature
  return !store.spinning && f?.kind === 'freeSpins' ? f.remaining : null
})
const signs = computed(() => def.value === null
  ? []
  : props.theme.signs(def.value, store.currentBet).map(s => s.free && freeLeft.value !== null
      ? { ...s, label: 'Free games', value: `${freeLeft.value} LEFT` }
      : s))
const chooseLines = computed(() => def.value?.betMode.kind === 'lines' && !def.value.fixedBet)

// ── How this pays: a demonstration that never touches the game ──
const how = computed(() => def.value === null ? null : howItPays(def.value))
const { step: demoStep, toggle: toggleDemo } = usePayDemo(() => how.value?.paths.length ?? 0)
const demoPath = computed(() => demoStep.value === null ? null : how.value?.paths[demoStep.value] ?? null)
/** The demo stands one symbol on its path, so what lights up really does match. */
const shownStrips = computed(() => {
  const path = demoPath.value
  if (path === null) return strips.value
  const { star, plain, clear } = props.theme.demo
  return strips.value.map((strip, reel) => strip.map((sym, row) =>
    path[reel] === row ? star : sym === star || clear.includes(sym) ? plain : sym))
})
watch(() => store.spinning, (s) => {
  if (s) big.value = null
})
const pathPoints = (rows: number[]): string => rows.map((row, reel) => `${reel * 175.4 + 84},${row * CELL + CELL / 2}`).join(' ')
/** Lines to draw over the reels: the demo's, or the winners'. */
const drawn = computed(() => {
  if (demoPath.value !== null) return [{ key: 'demo', points: pathPoints(demoPath.value), color: '#fff27a', number: null, y: 0 }]
  const lines = shownWins.value.filter(w => w.pattern !== null)
  return lines.map(w => ({
    key: `line-${w.lineNumber}`,
    points: pathPoints(w.pattern!),
    color: w.color,
    number: lines.length === 1 ? w.lineNumber : null,
    y: w.pattern![0]! * CELL + CELL / 2
  }))
})

// ── canvases ──
const sceneEl = ref<HTMLCanvasElement | null>(null)
const backEl = ref<HTMLCanvasElement | null>(null)
const frontEl = ref<HTMLCanvasElement | null>(null)

const { reduced, redraw } = useStageLoop(frontEl, (t, dt) => {
  const back = sizedContext(backEl.value, BACK.w, BACK.h)
  const front = sizedContext(frontEl.value, FRONT.w, FRONT.h)
  if (back === null || front === null) return
  back.clearRect(0, 0, BACK.w, BACK.h)
  back.translate(-BACK.x, 0)
  actors.back(back, t, dt)
  front.clearRect(0, 0, FRONT.w, FRONT.h)
  front.translate(-FRONT.x, 0)
  actors.front(front, t, dt, mood)
  if (dt === 0) return // reduced motion: a still picture, no particles
  mood.fury = Math.max(0, mood.fury - 0.012 * dt)
  mood.particles.step(dt, FRONT.h - 10)
  mood.particles.draw(front, t)
})
const actors = props.theme.actors(redraw)

onMounted(() => {
  const { x, y, w, h, paint } = props.theme.scene
  const scene = sizedContext(sceneEl.value, w, h)
  if (scene === null) return
  scene.translate(-x, -y)
  paint(scene)
})
onBeforeUnmount(() => {
  clearTimeout(bigTimer)
  clearInterval(soloTimer)
  mood.particles.clear()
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
      class="vc"
      :class="{ 'is-compact': compact, 'is-free': freeLeft !== null }"
      :style="theme.vars"
    >
      <!-- eslint-disable vue/no-v-html -->
      <svg
        class="vc-defs"
        width="0"
        height="0"
        aria-hidden="true"
      ><defs v-html="theme.defs" /></svg>
      <!-- eslint-enable vue/no-v-html -->
      <canvas
        ref="sceneEl"
        class="vc-scene"
        aria-hidden="true"
        :style="{ left: `calc(50% - 640px + ${theme.scene.x}px)`, top: `${theme.scene.y}px`, width: `${theme.scene.w}px`, height: `${theme.scene.h}px` }"
      />
      <canvas
        ref="backEl"
        class="vc-layer"
        aria-hidden="true"
      />
      <div
        class="vc-mood"
        aria-hidden="true"
      />

      <h1 class="vc-logo">
        <span>{{ theme.name }}</span>
      </h1>
      <ul class="vc-signs">
        <li
          v-for="s in signs"
          :key="s.tone"
          :class="`vc-sign is-${s.tone}`"
          data-test="sign"
        >
          <small>{{ s.label }}</small> <b>{{ s.value }}</b>
        </li>
      </ul>

      <div class="vc-frame">
        <div class="vc-reels">
          <CabinetReel
            v-for="(strip, r) in shownStrips"
            :key="r"
            class="vc-reel"
            :reel="r"
            :strip="strip"
            :cell-px="CELL"
            :offset-y="offsetY[r] ?? 0"
            :blur="blur[r] ?? 0"
            :duration-ms="durationMs[r] ?? 0"
            :hits="hits"
            :art="theme.symbols"
            :label-for="labelFor"
          />
          <svg
            v-if="drawn.length"
            class="vc-lines"
            viewBox="0 0 870 471"
            aria-hidden="true"
            :data-test="demoPath ? 'how-path' : 'win-lines'"
          >
            <g
              v-for="l in drawn"
              :key="l.key"
              :style="{ '--line': l.color }"
            >
              <polyline
                :points="l.points"
                class="vc-line-edge"
              />
              <polyline :points="l.points" />
              <template v-if="l.number !== null">
                <circle
                  cx="26"
                  :cy="l.y"
                  r="23"
                />
                <text
                  x="26"
                  :y="l.y + 9"
                >{{ l.number }}</text>
              </template>
            </g>
          </svg>
        </div>
      </div>
      <canvas
        ref="frontEl"
        class="vc-layer vc-front"
        aria-hidden="true"
      />
      <div
        v-if="big"
        class="vc-big"
        aria-hidden="true"
      >
        <span>{{ big }}</span>
      </div>

      <CabinetDeck
        class="vc-deck"
        :compact="compact"
        :message="message"
        :names="winNames"
        :paid="paid"
        :free="inFeature && !store.spinning"
        :spin-label="inFeature && !store.spinning ? 'FREE SPIN' : 'SPIN'"
        :demo-open="demoStep !== null"
        :steps="chooseLines"
        :bet-label="chooseLines ? 'Lines' : 'Bet'"
        @how="toggleDemo"
      />
      <div
        class="vc-explain"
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
.vc { position: absolute; inset: 0; color: #fff; }
.vc-defs, .vc-scene, .vc-layer { position: absolute; }
.vc-scene { max-width: none; }
.vc-layer { left: -400px; top: 0; width: 2080px; height: 860px; max-width: none; }
.vc-front { left: -240px; width: 1760px; z-index: 5; pointer-events: none; }
/* free games: the whole place lights up */
.vc-mood { position: absolute; inset: -200px -700px; background: radial-gradient(circle at 50% 45%, var(--mood, #ffd23f88), #0000 60%); opacity: 0; transition: opacity 1s; pointer-events: none; }
.is-free .vc-mood { opacity: 1; }

.vc-logo { position: absolute; inset: 4px 0 auto; text-align: center; font: var(--logo-font, 62px/1 Bungee, sans-serif); letter-spacing: 2px; text-transform: var(--logo-case, uppercase); }
.vc-logo span, .vc-big span { background: var(--logo); -webkit-background-clip: text; background-clip: text; color: transparent; filter: drop-shadow(0 3px 0 var(--logo-edge)) drop-shadow(0 0 16px var(--logo-glow)); }

.vc-signs { position: absolute; top: 80px; left: 190px; right: 190px; display: flex; gap: 14px; }
.vc-sign { flex: 1; padding: 6px 8px 7px; text-align: center; border: 3px solid #ffe27a; border-radius: 16px; box-shadow: 0 0 22px var(--g), inset 0 0 22px #0006, inset 0 2px 0 #fff8; background: linear-gradient(var(--a), var(--b)); }
.vc-sign small { display: block; font: 700 12px/1.3 system-ui, sans-serif; letter-spacing: 1.5px; text-transform: uppercase; }
.vc-sign b { display: block; font: 30px/1 Bungee, sans-serif; text-shadow: 0 2px 0 #0007; }
.is-red { --g: #ff2d5f; --a: #d8284a; --b: #a30027; }
.is-orange { --g: #ffb020; --a: #c25400; --b: #963900; }
.is-green { --g: #3fe07a; --a: #0b8050; --b: #00603f; }
.is-violet { --g: #b07cff; --a: #7434c9; --b: #4a1596; }
.is-blue { --g: #4fb4ff; --a: #1f6fd8; --b: #0a3fa0; }

.vc-frame { position: absolute; left: 190px; top: 162px; width: 900px; height: 501px; padding: 15px; border-radius: 26px; background: var(--frame); box-shadow: 0 18px 50px #000a, 0 0 60px var(--frame-glow); }
.vc-reels { position: relative; display: flex; gap: 7px; height: 100%; border-radius: 15px; overflow: hidden; background: #ffcf5a; box-shadow: inset 0 0 0 3px #6b2400; }
.vc-reel { background: var(--reel-a); }
.vc-reel:nth-child(even) { background: var(--reel-b); }
.vc-reel::after { content: ""; position: absolute; inset: 0; z-index: 3; pointer-events: none; background: linear-gradient(#0008, #0000 14%, #fff2 50%, #0000 86%, #0008); }
.vc-lines { position: absolute; inset: 0; z-index: 4; }
.vc-lines polyline { fill: none; stroke: var(--line); stroke-width: 8; stroke-linecap: round; stroke-linejoin: round; opacity: .85; }
.vc-lines .vc-line-edge { stroke: #22002c; stroke-width: 14; }
.vc-lines circle { fill: var(--line); stroke: #fff; stroke-width: 4; }
.vc-lines text { text-anchor: middle; font: 24px Bungee, sans-serif; fill: #14001c; }

.vc-big { position: absolute; inset: 300px 0 auto; z-index: 6; text-align: center; pointer-events: none; font: 92px/1 Bungee, sans-serif; }
@media (prefers-reduced-motion: no-preference) { .vc-big { animation: vc-big 2.4s both; } }
@keyframes vc-big { 0% { opacity: 0; transform: scale(.2); } 18% { opacity: 1; transform: scale(1.15); } 28%, 80% { opacity: 1; transform: scale(1); } 100% { opacity: 0; transform: scale(1.2); } }

.vc-deck { position: absolute; left: 150px; right: 150px; bottom: 12px; z-index: 7; }
.vc-explain { position: absolute; left: 190px; right: 190px; top: 80px; z-index: 6; }
.vc-explain p { padding: 12px 20px; border: 2px solid #ffcf5a; border-radius: 14px; background: #15042f; text-align: center; font-size: 17px; font-weight: 600; line-height: 1.4; text-wrap: balance; }

/* phones: 480 x 760, controls stacked under the reels */
.is-compact .vc-logo { top: 10px; font-size: var(--logo-small, 40px); letter-spacing: 0; }
.is-compact .vc-signs { left: 10px; right: 10px; top: 62px; display: grid; grid-template-columns: 1fr 1fr; gap: 8px; }
.is-compact .vc-sign { padding: 5px 6px; }
.is-compact .vc-sign small { font-size: 14px; }
.is-compact .vc-frame { left: 6px; top: 200px; transform: scale(.52); transform-origin: 0 0; }
.is-compact .vc-layer { left: -301px; top: 116px; transform: scale(.52); transform-origin: 0 0; }
.is-compact .vc-front { left: -217.8px; } /* -93 - 240 x .52; the back is -93 - 400 x .52 */
.is-compact .vc-big { top: 290px; font-size: 62px; }
.is-compact .vc-deck { left: 6px; right: 6px; bottom: 8px; height: 270px; }
.is-compact .vc-explain { left: 10px; right: 10px; top: 62px; }
</style>
