<!-- app/components/cabinet/VideoCabinet.vue -->
<!-- A modern 5-reel video slot. The theme brings the world (scene, art, moving
     characters, colors); this brings the game. Display only: outcomes, credits
     and wins all come from the store and engine. -->
<script setup lang="ts">
import { computed, defineAsyncComponent, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import CabinetDeck from '~/components/cabinet/CabinetDeck.vue'
import CabinetReel from '~/components/cabinet/CabinetReel.vue'
import BuildBoard from '~/components/cabinet/BuildBoard.vue'
import CabinetStage from '~/components/cabinet/CabinetStage.vue'
import GiantReel from '~/components/cabinet/GiantReel.vue'
import OrbBoard from '~/components/cabinet/OrbBoard.vue'
import SceneReact from '~/components/cabinet/SceneReact.vue'
import PotRow from '~/components/cabinet/PotRow.vue'
import { useHeldOutcome } from '~/composables/useHeldOutcome'
import { useOrbBoard } from '~/composables/useOrbBoard'
import { usePayDemo } from '~/composables/usePayDemo'
import { useReelSpin } from '~/composables/useReelSpin'
import { useReelSymbols } from '~/composables/useReelSymbols'
import { useSpinControls } from '~/composables/useSpinControls'
import { useStageLoop } from '~/composables/useStageLoop'
import type { PotEffect, SpinOutcome, VideoMachineDef } from '~/engine'
import { rowsOf } from '~/engine/videoAwards'
import { useSlotsStore } from '~/stores/slots'
import { boardMessage, startsBoard } from '~/utils/boardBonus'
import { bonusHint, buildMessage, giantMessage, giantOf, startsBuilding, streetText } from '~/utils/buildBonus'
import { cabinetMessage } from '~/utils/cabinetMessage'
import { formatCredits } from '~/utils/format'
import { howItPays } from '~/utils/howItPays'
import { boardWorth, orbMessage, startsOrbBonus } from '~/utils/orbBoard'
import { potMessage, startsPotBonus } from '~/utils/potBonus'
import { Particles } from '~/utils/particles'
import { sizedContext } from '~/utils/sizedContext'
import { wildMessage } from '~/utils/wildMults'
import { summariseWins } from '~/utils/winLines'
import type { VideoTheme } from './videoTheme'

const props = defineProps<{ theme: VideoTheme }>()
// only one machine has a board, and it brings its own pictures
const DiceBoard = defineAsyncComponent(() => import('~/components/cabinet/DiceBoard.vue'))

const WIDE = { w: 1280, h: 800 }
const COMPACT = { w: 480, h: 760 }
/** Canvases are wider than the cabinet so nothing is cut off at its edges. */
const BACK = { x: -400, w: 2080, h: 860 }
const FRONT = { x: -240, w: 1760, h: 860 }
const REELS = 5

const store = useSlotsStore()
const def = computed(() => store.currentDef as VideoMachineDef | null)
const { labelFor } = useReelSymbols(def)
// a cabinet serves one machine for as long as it is on screen
const ROWS = def.value === null ? [0, 1, 2] : rowsOf(def.value)
/** The window is 471 px tall, however many boxes share it. */
const CELL = 471 / ROWS.length
const { canSpin, inFeature, stuck } = useSpinControls()

const { board, street, trip, tries, grand, rows, boiled } = useOrbBoard()

/** The lock-and-collect bonus, whichever kind this machine has. */
const lock = computed(() => {
  const h = def.value?.holdAndSpin
  if (h) return { orbSymbol: h.orbSymbol, emptySymbol: h.emptySymbol, tries: h.respins }
  const b = def.value?.buildBonus
  if (b) return { orbSymbol: b.symbol, emptySymbol: b.emptySymbol, tries: b.tries }
  const d = def.value?.boardBonus
  if (d) return { orbSymbol: d.symbol, emptySymbol: d.emptySymbol, tries: Math.max(...Object.values(d.rolls)) }
  const p = def.value?.potBonus
  return p ? { orbSymbol: p.coinSymbol, emptySymbol: p.emptySymbol, tries: p.tries + (boiled.value.includes('try') ? 1 : 0) } : null
})
const hint = computed(() => def.value === null ? null : bonusHint(def.value))
const pots = computed(() => def.value?.potBonus?.pots ?? [])
/** How full each pot looks. Decoration, like the real machines': nothing reads it back. */
const potLevels = ref<Record<PotEffect, number>>({ double: 0, row: 0, try: 0 })

// ── reels ──
const grid = computed<string[][]>(() => {
  const d = def.value
  if (d === null) return []
  const out = store.lastOutcome
  if (out !== null && out.machineId === d.id && out.grid.length === REELS) return out.grid.map(col => col.slice(0, ROWS.length))
  if (board.value !== null && lock.value !== null) { // a bonus resumed after a reload
    const { orbSymbol, emptySymbol } = lock.value
    return d.strips.map((_, r) => [0, 1, 2].map(row => board.value![r * rows.value + row] === null ? emptySymbol : orbSymbol))
  }
  // The first real resting place where nothing lines up: some strips open on
  // stacked symbols, which would greet the player with a win or a bonus nobody made.
  const window = (from: number): string[][] => d.strips.map((s, r) => ROWS.map(row => s[(from + r + row) % s.length]!))
  const quiet = (g: string[][]): boolean =>
    !g.flat().includes(lock.value?.orbSymbol ?? '')
    && g[0]!.every(s => [1, 2].some(r => !g[r]!.includes(s) && !(d.wildSymbol !== null && g[r]!.includes(d.wildSymbol))))
  return window(d.strips[0]!.findIndex((_, from) => quiet(window(from))))
})
const { strips, offsetY, blur, durationMs, revealed, hot } = useReelSpin({
  reelCount: () => REELS,
  visibleRows: ROWS.length,
  grid: () => grid.value,
  filler: () => {
    const hold = lock.value
    if (hold !== null && store.lastOutcome?.gameKind === 'respin') return [...Array(5).fill(hold.emptySymbol), hold.orbSymbol]
    return [...new Set(def.value?.strips.flat())]
  },
  stride: CELL,
  direction: 'down'
})

// ── the middle reels turning as one ──
const giant = computed(() => store.lastOutcome?.machineId === def.value?.id ? giantOf(store.lastOutcome) : null)
const giantFiller = computed(() => def.value?.giant?.symbols.map(s => s.symbol) ?? [])

// ── result ──
const big = ref<string | null>(null)
let bigTimer: ReturnType<typeof setTimeout> | undefined
const mood = { fury: 0, room: 0, particles: new Particles() }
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
  const boiling = startsPotBonus(out)
  const building = startsBuilding(out)
  const rolling = startsBoard(out)
  const locked = startsOrbBonus(out) || boiling || building || rolling
  if (out.gameKind === 'base') {
    for (const p of pots.value) {
      const landed = out.grid.flat().filter(s => s === p.symbol).length
      // a pot that boiled starts over
      potLevels.value[p.effect] = boiling && boiled.value.includes(p.effect) ? 0 : Math.min(5, potLevels.value[p.effect] + landed)
    }
  }
  const filled = out.featureEvents.some(e => e.type === 'hold-and-spin-ended' && e.filled)
  if (out.featureEvents.some(e => e.type === 'respins-reset' || e.type === 'pot-tries-reset' || e.type === 'hammers-landed')) mood.fury = 1
  if (free === undefined && !locked && (out.totalPayout === 0 || out.totalPayout < out.coinsIn)) return
  mood.fury = free !== undefined || locked || filled ? 2 : out.totalPayout >= bet * 3 ? 1.6 : 0.8
  if (!reduced.value && out.totalPayout > 0) mood.particles.coins(640, 640, 500, Math.min(170, 20 + out.totalPayout))
  if (free !== undefined || locked || out.totalPayout >= bet * 4) {
    clearTimeout(bigTimer)
    big.value = free !== undefined ? `${free.count} FREE GAMES` : boiling ? 'BOILED OVER!' : building ? 'BUILD!' : rolling ? 'ROLL THE DICE!' : locked ? 'LOCKED!' : filled ? 'GRAND!' : out.totalPayout >= bet * 10 ? 'MEGA WIN' : 'BIG WIN'
    bigTimer = setTimeout(() => {
      big.value = null
    }, 2400)
  }
}

const message = computed(() => {
  if (store.spinning) return 'Good luck…'
  if (demoStep.value !== null) return 'Just an example, not a spin'
  const result = held.value === null ? '' : (def.value && (orbMessage(held.value, def.value) ?? potMessage(held.value, def.value) ?? buildMessage(held.value, def.value) ?? boardMessage(held.value, def.value) ?? giantMessage(held.value, def.value) ?? wildMessage(held.value, def.value))) ?? cabinetMessage(held.value)
  if (store.demo !== null) return result || 'Watch this…'
  if (!canSpin.value) return `${result} ${store.nightClosed ? stuck.value : `Out of credits${inFeature.value ? '. The bonus is waiting.' : '.'}`}`.trim()
  return result || `Press ${tries.value === null ? 'SPIN' : trip.value !== null ? 'ROLL' : 'RESPIN'} or the space bar`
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
  if (trip.value !== null) return trip.value.won > 0 ? `Collected on this trip: ${formatCredits(trip.value.won)}` : ''
  if (street.value !== null && def.value !== null) return `Your street: ${streetText(street.value.levels, def.value)}`
  if (board.value !== null && tries.value !== null) {
    const { credits, mult, total } = boardWorth(board.value, boiled.value.includes('double') ? 2 : 1)
    return mult > 1 ? `Locked so far: ${formatCredits(credits)} × ${mult} = ${formatCredits(total)}` : `Locked so far: ${formatCredits(total)} credits`
  }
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
  : props.theme.signs(def.value, store.currentBet, grand.value).map(s => s.free && freeLeft.value !== null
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

/** Stage px in view past the cabinet's sides, as far as the front canvas reaches. */
function roomBeside(el: HTMLCanvasElement | null): number {
  const box = el?.getBoundingClientRect()
  if (box === undefined || box.width === 0) return 0
  const k = box.width / FRONT.w
  return Math.max(0, Math.min(240, 240 + box.left / k, 240 + (window.innerWidth - box.right) / k))
}
let clock = 0
let rush = 0
const { reduced, redraw } = useStageLoop(frontEl, (t, dt) => {
  // the whole scene speeds up while the reels turn, and settles when they stop
  rush += ((store.spinning ? 1 : 0) - rush) * Math.min(1, 0.06 * dt)
  clock += dt / 60 * (1 + 1.6 * rush)
  const now = dt === 0 ? t : clock
  mood.room = roomBeside(frontEl.value)
  const back = sizedContext(backEl.value, BACK.w, BACK.h)
  const front = sizedContext(frontEl.value, FRONT.w, FRONT.h)
  if (back === null || front === null) return
  back.clearRect(0, 0, BACK.w, BACK.h)
  back.translate(-BACK.x, 0)
  actors.back(back, now, dt)
  front.clearRect(0, 0, FRONT.w, FRONT.h)
  front.translate(-FRONT.x, 0)
  actors.front(front, now, dt, mood)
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
      :class="{ 'is-compact': compact, 'is-free': freeLeft !== null || tries !== null }"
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

      <SceneReact
        :spinning="store.spinning"
        :result="held"
      />

      <h1 class="vc-logo">
        <span>{{ theme.name }}</span>
      </h1>
      <PotRow
        v-if="theme.pot"
        v-show="demoStep === null"
        class="vc-pots"
        :effects="pots.map(p => p.effect)"
        :levels="potLevels"
        :boiled="boiled"
        :art="theme.pot"
      />
      <ul
        v-else
        class="vc-signs"
      >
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
        <p
          v-if="tries !== null && lock"
          class="vc-tries"
          :class="{ 'is-low': theme.pot }"
          data-test="tries"
        >
          {{ tries }} {{ trip ? (tries === 1 ? 'roll' : 'rolls') : tries === 1 ? 'try' : 'tries' }} left
          <i
            v-for="n in lock.tries"
            :key="n"
            :class="{ 'is-on': n <= tries }"
            aria-hidden="true"
          />
        </p>
        <p
          v-else-if="hint"
          class="vc-tries vc-hint"
          data-test="bonus-hint"
        >
          {{ hint }}
        </p>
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
            :hot="hot === r"
            :hits="hits"
            :art="theme.symbols"
            :label-for="labelFor"
          />
          <GiantReel
            v-if="giant && !demoPath"
            :symbol="giant"
            :others="giantFiller"
            :spinning="store.spinning"
            :hit="hits.has('1:0') || hits.has('1:1') || hits.has('1:2')"
            :art="theme.symbols"
          />
          <BuildBoard
            v-if="street && !demoPath"
            :street="street"
            :def="def"
            :spinning="store.spinning"
            :art="theme.symbols"
          />
          <DiceBoard
            v-if="trip && !demoPath"
            :trip="trip"
            :def="def"
            :spinning="store.spinning"
            :compact="compact"
          />
          <OrbBoard
            v-if="board && !demoPath && theme.orb"
            :board="board"
            :spinning="store.spinning"
            :art="theme.orb"
            :orb-name="labelFor(lock?.orbSymbol ?? '')"
            :rows="rows"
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
        :spin-label="!inFeature || store.spinning ? 'SPIN' : trip ? 'ROLL' : tries !== null ? 'RESPIN' : 'FREE SPIN'"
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
.vc-logo span, .vc-big span { background: var(--logo); -webkit-background-clip: text; background-clip: text; color: transparent; filter: var(--logo-filter, drop-shadow(0 3px 0 var(--logo-edge)) drop-shadow(0 0 16px var(--logo-glow))); }

.vc-signs { position: absolute; top: 80px; left: 190px; right: 190px; display: flex; gap: 14px; }
.vc-sign { flex: 1; padding: 6px 8px 7px; text-align: center; border: 3px solid #ffe27a; border-radius: 16px; box-shadow: 0 0 22px var(--g), inset 0 0 22px #0006, inset 0 2px 0 #fff8; background: linear-gradient(var(--a), var(--b)); }
.vc-sign small { display: block; font: 700 12px/1.3 system-ui, sans-serif; letter-spacing: 1.5px; text-transform: uppercase; }
.vc-sign b { display: block; font: 30px/1 Bungee, sans-serif; text-shadow: 0 2px 0 #0007; }
.is-red { --g: #ff2d5f; --a: #d8284a; --b: #a30027; }
.is-orange { --g: #ffb020; --a: #c25400; --b: #963900; }
.is-green { --g: #3fe07a; --a: #0b8050; --b: #00603f; }
.is-violet { --g: #b07cff; --a: #7434c9; --b: #4a1596; }
.is-blue { --g: #4fb4ff; --a: #1f6fd8; --b: #0a3fa0; }

.vc-pots { position: absolute; left: 190px; right: 190px; top: 44px; }
.vc-frame { position: absolute; left: 190px; top: 162px; width: 900px; height: 501px; padding: 15px; border-radius: 26px; background: var(--frame); box-shadow: 0 18px 50px #000a, 0 0 60px var(--frame-glow); }
.vc-reels { position: relative; display: flex; gap: 7px; height: 100%; border-radius: 15px; overflow: hidden; background: #ffcf5a; box-shadow: inset 0 0 0 3px #6b2400; }
.vc-reel { background: var(--reel-a); }
.vc-reel:nth-child(even) { background: var(--reel-b); }
.vc-reel::after { content: ""; position: absolute; inset: 0; z-index: 3; pointer-events: none; background: linear-gradient(#0008, #0000 14%, #fff2 50%, #0000 86%, #0008); }
.vc-tries { position: absolute; left: 50%; top: -19px; z-index: 5; display: flex; align-items: center; gap: 9px; padding: 5px 16px; border: 3px solid #ffe27a; border-radius: 99px; background: #12062e; font: 20px/1.1 Bungee, sans-serif; white-space: nowrap; transform: translateX(-50%); }
.vc-tries i { width: 16px; height: 16px; border-radius: 50%; background: #3a3358; }
.vc-tries .is-on { background: #ffe27a; box-shadow: 0 0 10px #ffd23f; }
/* how to start the bonus, in the same spot until it starts */
.vc-hint { top: -17px; padding: 5px 16px; border-width: 2px; font: 700 16px/1.2 system-ui, sans-serif; }
/* the pots need the space above the reels */
.vc-tries.is-low { top: auto; bottom: -13px; }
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
.is-compact .vc-pots { left: 0; right: 0; top: 60px; gap: 14px; }
.is-compact .vc-sign { min-width: 0; padding: 5px 6px; }
.is-compact .vc-sign:last-child:nth-child(odd) { grid-column: 1 / -1; }
.is-compact .vc-sign small { font-size: 14px; }
.is-compact .vc-frame { left: 6px; top: 200px; transform: scale(.52); transform-origin: 0 0; }
.is-compact .vc-tries { top: -24px; font-size: 32px; }
.is-compact .vc-hint { top: auto; bottom: -25px; font-size: 28px; } /* the signs sit close above */
.is-compact .vc-tries.is-low { top: auto; bottom: -34px; }
.is-compact .vc-layer { left: -301px; top: 116px; transform: scale(.52); transform-origin: 0 0; }
.is-compact .vc-front { left: -217.8px; } /* -93 - 240 x .52; the back is -93 - 400 x .52 */
.is-compact .vc-big { top: 290px; font-size: 62px; }
.is-compact .vc-deck { left: 6px; right: 6px; bottom: 8px; height: 270px; }
.is-compact .vc-explain { left: 10px; right: 10px; top: 62px; }
</style>
