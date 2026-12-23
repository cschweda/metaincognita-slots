<!-- app/components/cabinet/classic/ClassicShell.vue -->
<!-- The body the three classics share: the room, the lit name, the chrome around
     the reels, and what happens when a spin pays. The machine fills the slots. -->
<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, watch } from 'vue'
import CabinetStage from '~/components/cabinet/CabinetStage.vue'
import SceneReact from '~/components/cabinet/SceneReact.vue'
import { useStageLoop } from '~/composables/useStageLoop'
import type { SpinOutcome } from '~/engine'
import { Particles } from '~/utils/particles'
import { sizedContext } from '~/utils/sizedContext'
import { CLASSIC_DEFS } from './art'
import { LIVE, ROOM } from './scenes'
import type { ClassicTheme } from './theme'

const props = defineProps<{
  name: string
  theme: ClassicTheme
  spinning: boolean
  /** the last landed spin */
  result: SpinOutcome | null
  /** cabinet height on phones */
  compactHeight: number
  /** the rule on show while "How this pays" is open */
  how: string | null
}>()
const WIDE = { w: 1280, h: 800 }

const roomEl = ref<HTMLCanvasElement | null>(null)
const liveEl = ref<HTMLCanvasElement | null>(null)
const coinsEl = ref<HTMLCanvasElement | null>(null)
const coins = new Particles()
let clock = 0
let rush = 0
const { reduced } = useStageLoop(liveEl, (t, dt) => {
  rush += ((props.spinning ? 1 : 0) - rush) * Math.min(1, 0.06 * dt)
  clock += dt / 60 * (1 + 0.9 * rush) // the room quickens while the reels turn
  const live = sizedContext(liveEl.value, LIVE.w, LIVE.h)
  if (live !== null) {
    live.clearRect(0, 0, LIVE.w, LIVE.h)
    live.translate(-LIVE.x, 0)
    props.theme.draw(live, dt === 0 ? 2 : clock)
  }
  const front = sizedContext(coinsEl.value, LIVE.w, LIVE.h)
  if (front === null) return
  front.clearRect(0, 0, LIVE.w, LIVE.h)
  if (dt === 0) return
  coins.step(dt, LIVE.h)
  coins.draw(front, t)
})
onMounted(() => {
  const room = sizedContext(roomEl.value, ROOM.w, ROOM.h)
  if (room === null) return
  room.translate(-ROOM.x, -ROOM.y)
  props.theme.paint(room)
})

const big = ref<string | null>(null)
let timer: ReturnType<typeof setTimeout> | undefined
watch(() => props.spinning, (s) => {
  if (s) big.value = null
})
watch(() => props.result, (out) => {
  if (out === null) return
  const bonus = out.featureEvents.find(e => e.type === 'bonus-started')
  if (bonus === undefined && (out.totalPayout === 0 || out.totalPayout < out.coinsIn)) return
  if (out.progressiveEvents.length > 0) big.value = 'JACKPOT!'
  else if (bonus !== undefined) big.value = bonus.bonus === 'big' ? 'BIG BONUS!' : 'BONUS!'
  else if (out.coinsIn > 0 && out.gameKind !== 'jac' && out.gameKind !== 'interlude' && out.totalPayout >= out.coinsIn * 25) big.value = 'BIG WIN'
  clearTimeout(timer)
  timer = setTimeout(() => {
    big.value = null
  }, 2800)
  if (!reduced.value) coins.coins(LIVE.w / 2, 620, 460, Math.min(170, 14 + out.totalPayout))
})
onBeforeUnmount(() => clearTimeout(timer))
</script>

<template>
  <CabinetStage
    v-slot="{ compact }"
    :wide="WIDE"
    :compact="{ w: 480, h: compactHeight }"
    :max-scale="1.6"
  >
    <div
      class="cl"
      :class="{ 'is-compact': compact }"
      :style="theme.vars"
    >
      <!-- eslint-disable vue/no-v-html -->
      <svg
        class="cl-defs"
        width="0"
        height="0"
        aria-hidden="true"
      ><defs v-html="CLASSIC_DEFS" /></svg>
      <!-- eslint-enable vue/no-v-html -->
      <canvas
        ref="roomEl"
        class="cl-room"
        aria-hidden="true"
      />
      <canvas
        ref="liveEl"
        class="cl-live"
        aria-hidden="true"
      />
      <SceneReact
        :spinning="spinning"
        :result="result"
      />
      <h1 class="cl-logo">
        <span>{{ name }}</span>
      </h1>
      <div class="cl-signs">
        <slot name="signs" />
      </div>
      <div class="cl-frame">
        <div class="cl-reels">
          <slot name="reels" />
        </div>
        <i
          class="cl-wear"
          aria-hidden="true"
        />
      </div>
      <slot :compact="compact" />
      <canvas
        ref="coinsEl"
        class="cl-live cl-coins"
        aria-hidden="true"
      />
      <div
        v-if="big"
        class="cl-big"
        aria-hidden="true"
      >
        <span>{{ big }}</span>
      </div>
      <div
        class="cl-how"
        role="status"
      >
        <p
          v-if="how"
          data-test="how-text"
        >
          {{ how }}
        </p>
      </div>
    </div>
  </CabinetStage>
</template>

<!-- Not scoped: the two machines dress their slots with the same classes. -->
<style>
.cl { position: absolute; inset: 0; color: #fff; --cell: 130px; }
.cl-defs, .cl-room, .cl-live { position: absolute; max-width: none; }
.cl-room { left: calc(50% - 1320px); top: -160px; width: 2640px; height: 1160px; }
.cl-live { left: calc(50% - 1040px); top: 0; width: 2080px; height: 860px; }
.cl-coins { z-index: 9; pointer-events: none; }

.cl-logo { position: absolute; inset: 8px 0 auto; text-align: center; font: 62px/1.05 Bungee, sans-serif; text-transform: uppercase; white-space: nowrap; }
.cl-logo span, .cl-big span { background: var(--logo); -webkit-background-clip: text; background-clip: text; color: transparent; filter: drop-shadow(0 4px 0 var(--logo-edge)) drop-shadow(0 0 16px var(--logo-glow)); }

.cl-signs { position: absolute; left: 240px; width: 800px; top: 86px; height: 98px; display: flex; gap: 14px; justify-content: center; }
.cl-sign { flex: 1; max-width: 270px; display: flex; flex-direction: column; justify-content: center; padding: 6px 10px; border: 4px solid var(--deck-edge); border-radius: 18px; text-align: center; background: var(--sign); box-shadow: 0 0 20px var(--glow), inset 0 3px 0 #fff5, inset 0 -10px 20px #0004; }
.cl-sign small { font: 700 15px/1.25 system-ui, sans-serif; }
.cl-sign b { font: 31px/1.1 Bungee, sans-serif; white-space: nowrap; text-shadow: 0 3px 0 #0008; }
.cl-sign.is-lit { background: var(--sign-lit); box-shadow: 0 0 40px 6px var(--glow), inset 0 3px 0 #fff8; }
.cl-sign.is-lit b { color: #fff27a; }

.cl-frame { position: absolute; left: 240px; top: 200px; width: 800px; height: calc(var(--cell) * 3 + 28px); padding: 14px; border-radius: 28px; background: var(--trim); box-shadow: 0 20px 50px #000a, 0 0 60px var(--glow), inset 0 0 0 3px #fff7; }
.cl-reels { position: relative; display: flex; gap: 8px; height: 100%; padding: 0 5px; overflow: hidden; border-radius: 15px; background: #0b0614; }
.cl-reel { position: relative; flex: 1; overflow: hidden; background: var(--paper); }
/* a drum: round, lit from the middle */
.cl-reel::after { content: ""; position: absolute; inset: 0; z-index: 3; pointer-events: none; background: linear-gradient(#0a0618d0, #0a061866 13%, #0a061800 34%, #ffffff44 50%, #0a061800 66%, #0a061866 87%, #0a0618d0); }
.cl-reel .cr-cell { border-bottom: 0; }
.cl-reel .is-hit svg { filter: drop-shadow(0 0 9px var(--logo-glow)); }
.cl-line { position: absolute; left: 0; right: 0; z-index: 4; height: 4px; margin-top: -2px; background: var(--line); box-shadow: 0 0 10px var(--line); opacity: .42; pointer-events: none; }
.cl-wear { position: absolute; inset: 0; z-index: 5; border-radius: 28px; pointer-events: none; opacity: .3; background: linear-gradient(115deg, #fff9 0, #fff3 14%, #0000 15% 42%, #fff3 43% 48%, #0000 49%), var(--wear); }
.cl-deck { position: absolute; left: 170px; right: 170px; top: 648px; z-index: 7; }
.cl-truth { position: absolute; left: 200px; right: 200px; bottom: 8px; z-index: 8; text-align: center; font-size: 14px; font-weight: 700; text-shadow: 0 0 4px #000, 0 0 4px #000, 0 0 8px #000, 0 0 12px #000; text-wrap: balance; }

.cl-big { position: absolute; inset: 300px -80px auto; z-index: 10; text-align: center; pointer-events: none; font: 104px/1 Bungee, sans-serif; white-space: nowrap; }
.cl-how { position: absolute; left: 240px; width: 800px; top: 80px; z-index: 11; }
.cl-how p { min-height: 108px; display: grid; place-items: center; padding: 10px 24px; border: 3px solid var(--deck-edge); border-radius: 18px; background: #10062a; text-align: center; font-size: 17px; font-weight: 600; line-height: 1.4; text-wrap: balance; }

@media (prefers-reduced-motion: no-preference) {
  .cl-big { animation: cl-big 2.8s both; }
  .cl-flame { animation: cl-flame .9s ease-in-out infinite alternate; transform-box: fill-box; transform-origin: 50% 100%; }
}
@keyframes cl-big { 0% { opacity: 0; transform: scale(.2); } 14% { opacity: 1; transform: scale(1.12); } 22%, 84% { opacity: 1; transform: scale(1); } 100% { opacity: 0; } }
@keyframes cl-flame { from { scale: 1 .92; } to { scale: 1.05 1.1; } }

/* phones: 480 wide, everything stacked */
.cl.is-compact .cl-logo { top: 12px; font-size: 40px; }
.cl.is-compact .cl-signs { left: 8px; width: 464px; top: 66px; height: 90px; gap: 6px; }
.cl.is-compact .cl-sign { padding: 4px 3px; border-width: 3px; border-radius: 12px; }
.cl.is-compact .cl-sign small { font-size: 14px; line-height: 1.15; }
.cl.is-compact .cl-sign b { font-size: 24px; }
.cl.is-compact .cl-frame { left: 8px; top: 168px; width: 580px; transform: scale(.8); transform-origin: 0 0; }
.cl.is-compact .cl-deck { left: 6px; right: 6px; top: auto; bottom: 62px; height: 204px; --spin-size: 118px; }
.cl.is-compact .cl-truth { left: 12px; right: 12px; bottom: 9px; font-size: 14.5px; line-height: 1.3; }
.cl.is-compact .cl-big { inset: 290px 0 auto; font-size: 60px; }
.cl.is-compact .cl-how { left: 8px; width: 464px; top: 6px; }
.cl.is-compact .cl-how p { min-height: 154px; padding: 8px 14px; font-size: 16px; line-height: 1.3; }
</style>
