<!-- app/components/cabinet/temple-of-gold/TempleOfGoldCabinet.vue -->
<!-- The free-play tumble machine. It runs the real engine (via useCascade) but
     never touches a balance; the stone tablet keeps the honest account. -->
<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import SceneReact from '~/components/cabinet/SceneReact.vue'
import CabinetStage from '~/components/cabinet/CabinetStage.vue'
import { artImage, artUri } from '~/components/cabinet/svg'
import { useCascade } from '~/composables/useCascade'
import { useStageLoop } from '~/composables/useStageLoop'
import { useSlotsStore } from '~/stores/slots'
import { sameGrid, settleTiles, type Tile } from '~/utils/fallingTiles'
import { formatCentsExact } from '~/utils/format'
import { howItPays } from '~/utils/howItPays'
import { Particles } from '~/utils/particles'
import { sizedContext } from '~/utils/sizedContext'
import { IDOL, TEMPLE_DEFS, TEMPLE_SYMBOLS } from './art'
import { drawJungle, JUNGLE, paintJungle } from './scene'

const WIDE = { w: 1280, h: 800 }
const COMPACT = { w: 480, h: 1200 }
/** one square of the board, piece plus gap */
const STEP = 116
const BOARD = { x: 250, y: 170 }
const BACK = { x: -400, w: 2080, h: 860 }
const FRONT = { x: -240, w: 1760, h: 860 }

const c = useCascade()
const { def, phase, chain, chainMult, trick, cascadeFlash, grandHit, lastTrace, spins, fedCents, backCents, netCents, paybackPct } = c
const store = useSlotsStore()
const art = Object.fromEntries(Object.entries(TEMPLE_SYMBOLS).map(([id, body]) => [id, artUri(TEMPLE_DEFS, body)]))

const busy = computed(() => phase.value !== 'idle')
const landed = computed(() => busy.value || spins.value === 0
  ? null
  : { coinsIn: def.value?.maxCoins ?? 0, totalPayout: c.spinWinCredits.value })
const usd = (credits: number): string => formatCentsExact(credits * (def.value?.denominationCents ?? 1))
const ladder = computed(() => (def.value?.multiplierLadder ?? []).map((mult, i) => ({ mult, on: busy.value && chain.value === i + 1 })))

// ── the board: pieces shatter, the rest slide down, new ones drop in ──
const tiles = ref<Tile[]>([])
const gone = ref<ReadonlySet<string>>(new Set())
const mood = { fury: 0, particles: new Particles() }
watch(c.grid, (grid) => {
  if (gone.value.size === 0 && sameGrid(tiles.value, grid)) return
  tiles.value = settleTiles(tiles.value, grid, gone.value)
  gone.value = new Set()
}, { immediate: true })
watch(c.winners, (now, before) => {
  if (now.size > 0 || before.size === 0 || !busy.value) return
  gone.value = before
  if (reduced.value) return
  for (const t of tiles.value) {
    if (before.has(t.sym)) mood.particles.firework(BOARD.x + (t.col + 0.5) * STEP, BOARD.y + (t.row + 0.5) * STEP, '#ffd23f', 9)
  }
})
watch(phase, (now, before) => {
  if (now !== 'idle' || before !== 'tumbling') return
  // it only throws coins when the player would really be ahead
  const cents = c.spinWinCredits.value * (def.value?.denominationCents ?? 1)
  if (!grandHit.value && cents < c.betCents.value) return
  mood.fury = grandHit.value ? 2 : 1
  if (!reduced.value) mood.particles.coins(540, 640, 460, grandHit.value ? 170 : 60)
})

// ── How this pays: eight masks, nowhere near each other ──
const demo = ref(false)
const how = computed(() => def.value === null ? null : howItPays(def.value))
const demoTiles = settleTiles([], [
  ['MASK', 'GOLD', 'JAGUAR', 'MASK'], ['CROWN', 'MASK', 'GOLD', 'JAGUAR'], ['MASK', 'JAGUAR', 'MASK', 'CROWN'],
  ['GOLD', 'CROWN', 'MASK', 'GOLD'], ['MASK', 'JAGUAR', 'CROWN', 'MASK']
], new Set())
const shown = computed(() => demo.value ? demoTiles : tiles.value)
const isHit = (sym: string): boolean => demo.value ? sym === 'MASK' : c.winners.value.has(sym)

const message = computed(() => {
  if (demo.value) return 'Just an example, not a spin'
  if (busy.value) return c.spinWinCredits.value > 0 ? 'Still falling…' : 'Good luck…'
  return spins.value === 0 ? 'Press SPIN or the space bar. It\'s free.' : 'Spin again? It\'s free.'
})

function spin(): void {
  if (busy.value) return
  demo.value = false
  void c.spin()
}
function onKey(e: KeyboardEvent): void {
  if (e.repeat || (e.code !== 'Space' && e.code !== 'Enter')) return
  const t = e.target as HTMLElement | null
  // Leave native activation alone: Enter on a focused link must follow it.
  if (t !== null && (['INPUT', 'BUTTON', 'TEXTAREA', 'SELECT', 'A', 'SUMMARY'].includes(t.tagName) || t.isContentEditable)) return
  // Never spin behind an open dialog (PAR sheet).
  if (document.querySelector('[role="dialog"][data-state="open"]') !== null) return
  e.preventDefault()
  spin()
}

// ── canvases ──
const sceneEl = ref<HTMLCanvasElement | null>(null)
const backEl = ref<HTMLCanvasElement | null>(null)
const frontEl = ref<HTMLCanvasElement | null>(null)
let clock = 0
let rush = 0
const { reduced, redraw } = useStageLoop(frontEl, (t, dt) => {
  // the whole scene speeds up while the reels turn, and settles when they stop
  rush += ((busy.value ? 1 : 0) - rush) * Math.min(1, 0.06 * dt)
  clock += dt / 60 * (1 + 1.6 * rush)
  const now = dt === 0 ? t : clock
  const back = sizedContext(backEl.value, BACK.w, BACK.h)
  const front = sizedContext(frontEl.value, FRONT.w, FRONT.h)
  if (back === null || front === null) return
  back.clearRect(0, 0, BACK.w, BACK.h)
  back.translate(-BACK.x, 0)
  drawJungle(back, now)
  front.clearRect(0, 0, FRONT.w, FRONT.h)
  front.translate(-FRONT.x, 0)
  for (const side of [-1, 1]) { // the two golden idols either side
    if (!idol.complete) continue
    const s = 1 + mood.fury * 0.12 + Math.sin(now * 1.6 + side) * 0.02
    front.save()
    front.translate(640 + side * 588, 400 + Math.sin(now * 1.2 + side) * 12)
    front.rotate(Math.sin(now * 0.8 + side) * 0.05)
    front.scale(s, s)
    front.drawImage(idol, -82, -82, 164, 164)
    front.restore()
  }
  if (dt === 0) return // reduced motion: a still picture, no particles
  if (Math.random() < 0.3 * dt) mood.particles.ember(Math.random() < 0.5 ? -60 : 1340, 640)
  mood.fury = Math.max(0, mood.fury - 0.012 * dt)
  mood.particles.step(dt, FRONT.h - 10)
  mood.particles.draw(front, t)
})
const idol = artImage(TEMPLE_DEFS, IDOL, '-6 -8 112 112', 400, redraw)

onMounted(() => {
  c.ensure()
  window.addEventListener('keydown', onKey)
  const scene = sizedContext(sceneEl.value, JUNGLE.w, JUNGLE.h)
  if (scene === null) return
  scene.translate(-JUNGLE.x, -JUNGLE.y)
  paintJungle(scene)
})
onBeforeUnmount(() => {
  window.removeEventListener('keydown', onKey)
  mood.particles.clear()
})
</script>

<template>
  <div v-if="def">
    <CabinetStage
      v-slot="{ compact }"
      :wide="WIDE"
      :compact="COMPACT"
    >
      <div
        class="tp"
        :class="{ 'is-compact': compact }"
      >
        <canvas
          ref="sceneEl"
          class="tp-scene"
          aria-hidden="true"
        />
        <canvas
          ref="backEl"
          class="tp-layer"
          aria-hidden="true"
        />
        <SceneReact
          :spinning="busy"
          :result="landed"
          style="--react: #ffc23f"
        />
        <h1 class="tp-logo">
          <span>Temple of Gold</span>
        </h1>
        <p
          class="tp-grand"
          :class="{ 'is-hit': grandHit }"
        >
          <small>Grand jackpot</small> <b>{{ usd(c.grandMeter.value) }}</b>
        </p>

        <ol
          class="tp-ladder"
          aria-label="Win multiplier for each drop in one spin"
        >
          <li
            v-for="r in ladder"
            :key="r.mult"
            :class="{ 'is-on': r.on }"
          >
            ×{{ r.mult }}
          </li>
        </ol>

        <!-- A display, not a control: results are read out from the tablet. -->
        <div class="tp-frame">
          <div
            class="tp-board"
            role="img"
            :aria-label="`${def.cols} by ${def.rows} board of treasures. The result is written on the tablet.`"
          >
            <span
              v-for="t in shown"
              :key="t.id"
              class="tp-tile"
              :class="{ 'is-win': isHit(t.sym), 'is-gone': !demo && gone.has(t.sym), 'is-dim': demo && !isHit(t.sym) }"
              :style="{ 'transform': `translate(${t.col * STEP}px, ${t.row * STEP}px)`, '--late': `${t.col * 22}ms` }"
              data-test="tile"
            ><img
              :src="art[t.sym]"
              alt=""
            ></span>
          </div>
        </div>
        <canvas
          ref="frontEl"
          class="tp-layer tp-front"
          aria-hidden="true"
        />
        <div
          v-if="cascadeFlash.active"
          class="tp-big"
          aria-hidden="true"
        >
          <span>Cascade!</span><span>×{{ cascadeFlash.mult }}</span>
        </div>

        <section class="tp-tablet">
          <h2>{{ demo ? 'How this pays' : busy ? 'Wait for it' : spins === 0 ? 'The honest machine' : 'What really happened' }}</h2>
          <p
            aria-live="polite"
            data-test="trick"
            :class="busy || demo ? undefined : `is-${trick.tone}`"
          >
            {{ demo && how ? how.sentence : busy ? 'The verdict comes when the last piece lands.' : trick.text }}
          </p>
          <h3>If this were real money</h3>
          <dl data-test="ledger">
            <div><dt>Spins</dt><dd>{{ spins.toLocaleString() }}</dd></div>
            <div><dt>Put in</dt><dd>{{ formatCentsExact(fedCents) }}</dd></div>
            <div>
              <dt>Paid back</dt><dd>
                {{ formatCentsExact(backCents) }}<template v-if="fedCents > 0">
                  ({{ paybackPct.toFixed(0) }}%)
                </template>
              </dd>
            </div>
            <div
              class="tp-net"
              :class="netCents >= 0 ? 'is-up' : 'is-down'"
            >
              <dt>{{ netCents === 0 ? 'Even' : netCents > 0 ? 'Ahead' : 'Behind' }}</dt><dd>{{ formatCentsExact(Math.abs(netCents)) }}</dd>
            </div>
          </dl>
          <p class="tp-foot">
            Over many spins it pays back about 91%. The other 9% is the house edge.
          </p>
        </section>

        <div class="tp-deck">
          <div class="tp-lcd">
            <small>Bet {{ formatCentsExact(c.betCents.value) }}</small><b>FREE</b>
          </div>
          <div class="tp-lcd">
            <small>This spin</small><b data-test="spin-win">{{ usd(c.spinWinCredits.value) }}</b>
          </div>
          <div class="tp-say">
            <p>{{ message }}</p>
            <button
              type="button"
              class="tp-how"
              data-test="how"
              :aria-pressed="demo"
              :disabled="busy"
              @click="demo = !demo"
            >
              {{ demo ? 'Got it' : 'How this pays' }}
            </button>
          </div>
          <div class="tp-lcd">
            <small>Multiplier</small><b>×{{ chainMult }}</b>
          </div>
          <button
            type="button"
            class="tp-spin"
            data-test="spin"
            :disabled="busy"
            @click="spin"
          >
            SPIN
          </button>
        </div>
      </div>
    </CabinetStage>

    <!-- X-ray: the last spin, drop by drop -->
    <section
      v-if="store.settings.xray"
      class="tp-xray"
      data-test="trace"
    >
      <h2>X-ray: the last spin, drop by drop</h2>
      <template v-if="lastTrace && (lastTrace.rows.length || lastTrace.grandCents > 0)">
        <p
          v-for="(r, i) in lastTrace.rows"
          :key="i"
        >
          <span>Drop {{ r.chain }} <b>×{{ r.mult }}</b></span>
          <span><img
            :src="art[r.sym]"
            alt=""
          > {{ r.count }} × {{ def.symbols[r.sym]?.label ?? r.sym }}</span>
          <b>{{ formatCentsExact(r.payCents) }}</b>
        </p>
        <p v-if="lastTrace.grandCents > 0">
          <span>Grand</span><span>{{ def.grandTrigger }} or more Golden Idols on the first drop</span><b>{{ formatCentsExact(lastTrace.grandCents) }}</b>
        </p>
      </template>
      <p v-else>
        {{ lastTrace ? 'Nothing paid on that spin.' : 'Spin to see every drop, multiplier and cent.' }}
      </p>
    </section>
  </div>
</template>

<style scoped>
.tp { position: absolute; inset: 0; color: #fff; }
.tp-scene, .tp-layer { position: absolute; max-width: none; }
.tp-scene { left: calc(50% - 1320px); top: -160px; width: 2640px; height: 1160px; }
.tp-layer { left: -400px; top: 0; width: 2080px; height: 860px; }
.tp-front { left: -240px; width: 1760px; z-index: 5; pointer-events: none; }

.tp-logo { position: absolute; inset: 4px 0 auto; text-align: center; font: 62px/1 Bungee, sans-serif; letter-spacing: 2px; text-transform: uppercase; }
.tp-logo span, .tp-big span { background: linear-gradient(#fffde0, #ffe45c 40%, #ff9a1a 56%, #fff0a0 62%, #ffc02a); -webkit-background-clip: text; background-clip: text; color: transparent; filter: drop-shadow(0 3px 0 #5a1e00) drop-shadow(0 0 14px #7a1a00); }
.tp-grand { position: absolute; left: 340px; top: 76px; width: 600px; display: flex; align-items: center; justify-content: center; gap: 18px; padding: 8px; border: 3px solid #ffe27a; border-radius: 16px; background: linear-gradient(#a81a3a, #6a0020); box-shadow: 0 0 26px #ffb01a, inset 0 2px 0 #fff8; }
.tp-grand small { font: 700 15px/1 system-ui, sans-serif; letter-spacing: 2px; text-transform: uppercase; }
.tp-grand b { font: 36px/1 Bungee, sans-serif; color: #ffe45c; text-shadow: 0 2px 0 #3a0010; }

.tp-ladder { position: absolute; left: 132px; top: 156px; width: 88px; height: 492px; display: flex; flex-direction: column-reverse; gap: 9px; padding: 9px; border: 4px solid #ffc83a; border-radius: 18px; background: linear-gradient(#0a5a44, #032a20); box-shadow: 0 14px 30px #0008; }
.tp-ladder li { flex: 1; display: grid; place-items: center; border-radius: 10px; background: #02201a; color: #a8e8cc; font: 25px/1 Bungee, sans-serif; }
.tp-ladder .is-on { background: linear-gradient(#fffbd0, #ffc02a); color: #4a1800; box-shadow: 0 0 24px #ffd23f; }

.tp-frame { position: absolute; left: 236px; top: 156px; width: 608px; height: 492px; padding: 14px; border-radius: 24px; background: linear-gradient(135deg, #fff6b0, #ffc02a 16%, #9a4a08 34%, #ffe27a 50%, #c8740c 68%, #fff0a0 84%, #a85a0c); box-shadow: 0 18px 44px #0009, 0 0 50px #ffb01a99; }
.tp-board { position: relative; height: 100%; overflow: hidden; border-radius: 13px; background: repeating-linear-gradient(90deg, #0b4a58 0 116px, #0a3a4e 116px 232px); box-shadow: inset 0 0 0 3px #4a1e00, inset 0 0 40px #001a24; }
.tp-tile { position: absolute; left: 0; top: 0; width: 116px; height: 116px; padding: 7px; }
.tp-tile img { width: 100%; height: 100%; }
.tp-tile::before { content: ""; position: absolute; inset: 4px; z-index: -1; border-radius: 14px; background: #ffffff14; }
.is-win::before { background: radial-gradient(#fff6b0, #ffb01a); box-shadow: 0 0 22px #ffd23f, inset 0 0 0 4px #fff; }
.is-gone { opacity: 0; scale: .2; }
.is-dim { opacity: .4; }

.tp-tablet { position: absolute; left: 862px; top: 156px; width: 288px; height: 480px; display: flex; flex-direction: column; padding: 16px 18px; border: 4px solid #ffc83a; border-radius: 18px; background: linear-gradient(#0a4a3c, #02221b); box-shadow: 0 14px 30px #0008; }
.tp-tablet h2, .tp-tablet h3 { font: 18px/1.15 Bungee, sans-serif; color: #ffe27a; }
.tp-tablet h3 { margin-top: auto; padding-top: 10px; border-top: 2px solid #ffc83a66; font-size: 15px; }
.tp-tablet p { margin-top: 8px; font-size: 15.5px; font-weight: 600; line-height: 1.42; }
.tp-tablet .is-bad { color: #ffd8b8; }
.tp-tablet .is-good { color: #b8ffd4; }
.tp-tablet dl { margin-top: 6px; font-size: 15px; }
.tp-tablet dl div { display: flex; justify-content: space-between; padding: 2px 0; }
.tp-tablet dd { font-weight: 700; font-variant-numeric: tabular-nums; }
.tp-net { font-size: 18px; font-weight: 700; }
.is-up { color: #8affb8; }
.is-down { color: #ffb89a; }
.tp-tablet .tp-foot { margin-top: 6px; font-size: 13px; font-weight: 500; color: #d8f0e4; }

.tp-big { position: absolute; left: 236px; top: 270px; width: 608px; z-index: 6; display: grid; text-align: center; pointer-events: none; font: 84px/1.05 Bungee, sans-serif; text-transform: uppercase; }

.tp-deck { position: absolute; left: 132px; right: 130px; bottom: 12px; z-index: 7; height: 112px; display: flex; align-items: center; gap: 14px; padding: 0 24px; border: 3px solid #ffe27a; border-radius: 26px 26px 40px 40px; background: linear-gradient(#a8501a, #5a2008 55%, #2a0c04); box-shadow: inset 0 3px 0 #fff6, 0 0 36px #ff9a1a99; }
.tp-lcd { min-width: 118px; padding: 8px 14px; border: 2px solid #ffc83a; border-radius: 12px; background: #1a0802; white-space: nowrap; }
.tp-lcd small { display: block; font-size: 12px; letter-spacing: 1px; text-transform: uppercase; color: #ffe0b0; }
.tp-lcd b { display: block; font: 24px/1.15 Bungee, sans-serif; color: #ffe45c; }
.tp-say { flex: 1; text-align: center; font-weight: 700; line-height: 1.25; text-wrap: balance; }
.tp-how { margin-top: 6px; padding: 2px 14px; border: 1px solid #ffe27a; border-radius: 99px; background: #4a1606; color: #ffe9b0; font-size: 13px; font-weight: 600; }
.tp-spin { flex: none; width: 124px; height: 124px; margin-top: -34px; border: 6px solid #fff0a0; border-radius: 50%; font: 25px/1 Bungee, sans-serif; color: #fff; text-shadow: 0 2px 0 #03382a; background: radial-gradient(circle at 38% 8%, #8affc8, #0a8a5a 28%, #04543a 80%); box-shadow: 0 8px 0 #02281c, 0 0 34px #2affa0, inset 0 5px 10px #fff9; }
.tp-spin:active:not(:disabled) { transform: translateY(6px); box-shadow: 0 2px 0 #02281c; }
.tp-spin:disabled { filter: saturate(.45) brightness(.8); }
.tp-deck button:not(:disabled) { cursor: pointer; }
.tp-deck button:focus-visible { outline: 4px solid #fff; outline-offset: 3px; }

.tp-xray { position: relative; z-index: 1; max-width: 1020px; margin: 14px auto 0; padding: 14px 18px; border: 2px solid #5ab8ff; border-radius: 14px; background: #04182e; color: #e0f0ff; font-size: 14px; }
.tp-xray h2 { font: 15px/1.2 Bungee, sans-serif; color: #8fd0ff; }
.tp-xray p { display: flex; align-items: center; gap: 16px; padding-top: 6px; }
.tp-xray p > :nth-child(2) { flex: 1; }
.tp-xray img { display: inline; width: 26px; height: 26px; }

@media (prefers-reduced-motion: no-preference) {
  .tp-tile { transition: transform .28s cubic-bezier(.5, 0, .8, .6) var(--late), opacity .2s, scale .2s; animation: tp-fall .28s cubic-bezier(.4, 0, .8, .7) var(--late) backwards; }
  .is-win img { animation: tp-pulse .32s ease-in-out infinite alternate; }
  .tp-big { animation: tp-pop .5s both; }
  .tp-grand.is-hit { animation: tp-pulse .5s ease-in-out 8 alternate; }
}
@keyframes tp-fall { from { translate: 0 -500px; } }
@keyframes tp-pulse { to { scale: 1.12; } }
@keyframes tp-pop { from { opacity: 0; scale: .3; } 60% { opacity: 1; scale: 1.18; } }

/* phones: 480 x 1200, the tablet under the controls */
.is-compact .tp-logo { top: 10px; font-size: 42px; letter-spacing: 0; }
.is-compact .tp-grand { left: 10px; top: 60px; width: 460px; }
.is-compact .tp-ladder { left: 10px; top: 124px; width: 460px; height: 52px; flex-direction: row; padding: 5px; gap: 6px; }
.is-compact .tp-ladder li { font-size: 22px; }
.is-compact .tp-frame { left: 9px; top: 184px; transform: scale(.76); transform-origin: 0 0; }
.is-compact .tp-layer { left: -474px; top: 65px; transform: scale(.76); transform-origin: 0 0; }
.is-compact .tp-front { left: -352.8px; }
.is-compact .tp-big { left: 0; top: 280px; width: 480px; font-size: 66px; }
.is-compact .tp-deck { left: 8px; right: 8px; bottom: auto; top: 568px; height: 176px; display: grid; grid-template-columns: 1fr 1fr 132px; grid-template-rows: auto 1fr; gap: 8px; padding: 12px; border-radius: 22px; }
.is-compact .tp-lcd { min-width: 0; padding: 6px 10px; }
.is-compact .tp-lcd small { font-size: 13px; letter-spacing: 0; }
.is-compact .tp-lcd:nth-child(4) { display: none; } /* the ladder already shows it */
.is-compact .tp-say { grid-column: 1 / 3; grid-row: 2; align-self: center; font-size: 17px; }
.is-compact .tp-how { padding: 7px 18px; font-size: 16px; }
.is-compact .tp-spin { grid-column: 3; grid-row: 1 / 3; align-self: center; margin: 0; }
.is-compact .tp-tablet { left: 8px; top: 756px; width: 464px; height: 434px; }
.is-compact .tp-tablet p { font-size: 17px; }
.is-compact .tp-tablet dl { font-size: 17px; }
.is-compact .tp-tablet .tp-foot { font-size: 15px; }
</style>
