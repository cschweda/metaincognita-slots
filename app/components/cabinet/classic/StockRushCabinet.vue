<!-- app/components/cabinet/classic/StockRushCabinet.vue -->
<!-- Stock Rush, a Tokyo parlor machine: you stop each reel yourself. The lottery
     has already decided the game, and the cabinet says so. Display only: the
     store and engine decide everything. -->
<script setup lang="ts">
import { computed, onBeforeUnmount, ref } from 'vue'
import CabinetDeck from '~/components/cabinet/CabinetDeck.vue'
import GameOperatorKey from '~/components/game/OperatorKey.vue'
import { useHeldOutcome } from '~/composables/useHeldOutcome'
import { usePachisloKeys, usePachisloPress } from '~/composables/usePachisloPress'
import { usePayDemo } from '~/composables/usePayDemo'
import { useReelSymbols } from '~/composables/useReelSymbols'
import { useSpinControls } from '~/composables/useSpinControls'
import type { PachisloMachineDef, SpinOutcome } from '~/engine'
import { useSlotsStore } from '~/stores/slots'
import { cabinetMessage } from '~/utils/cabinetMessage'
import { formatCredits } from '~/utils/format'
import { howItPays } from '~/utils/howItPays'
import { pluralize } from '~/utils/winLines'
import ClassicShell from './ClassicShell.vue'
import StopReel from './StopReel.vue'
import { CLASSIC_THEMES } from './theme'

const CELL = 112
const ROWS = [0, 1, 2]
const store = useSlotsStore()
const def = computed(() => store.currentDef as PachisloMachineDef | null)
const theme = CLASSIC_THEMES['stock-rush']!
const { labelFor } = useReelSymbols(def)
const { costCredits } = useSpinControls()
const { armed, positions, pressed, arm, press, pressForMe, cancelPress, canArm } = usePachisloPress()
usePachisloKeys()
onBeforeUnmount(cancelPress)

const ps = computed(() => store.currentState?.pachislo ?? null)
const bonus = computed(() => ps.value?.bonus ?? null)
const waiting = computed(() => ps.value === null ? 0 : ps.value.smallQueue.length + ps.value.bonusQueue.length)
const keyOpen = ref(false)
const held = useHeldOutcome()
const shown = computed(() => armed.value ? null : held.value)

/** Where each reel stands, in stops. A stopped reel may slip up to 4 more. */
const stands = computed(() => [0, 1, 2].map((r) => {
  if (armed.value) return pressed.value[r] ?? positions.value[r]!
  const p = shown.value?.trace.presses?.[r]
  return p === undefined ? shown.value?.stops[r] ?? 0 : p.press + p.slipUsed
}))
const grid = computed(() => shown.value?.grid ?? def.value?.strips.map(s => s.slice(0, 3)) ?? [])

// ── How this pays ──
const paths = computed(() => def.value === null ? [] : howItPays(def.value)?.paths ?? [])
const { step: demoStep, toggle } = usePayDemo(() => paths.value.length)
const how = computed(() => demoStep.value === null || def.value === null ? null : howItPays(def.value)?.sentence ?? null)
const demo = computed(() => demoStep.value === null ? null : { path: paths.value[demoStep.value]!, symbols: theme.demo[demoStep.value]! })
function toggleDemo(): void {
  if (!armed.value) toggle()
}
function start(): void {
  if (demoStep.value !== null) toggle()
  arm()
}

/** Winning cells. Bonus wins are guaranteed even when the bells don't line up, so check. */
const winPath = (out: SpinOutcome): string[] => out.wins.flatMap((w) => {
  if (w.line.startsWith('row-')) return [`0:${w.line.slice(4)}`]
  return w.symbols.every((s, r) => out.grid[r]?.[1] === s) ? w.symbols.map((_, r) => `${r}:1`) : []
})
const hits = computed(() => {
  if (demo.value !== null) return new Set(demo.value.path.map((row, r) => `${r}:${row}`))
  return new Set(shown.value === null ? [] : winPath(shown.value))
})

const message = computed(() => {
  if (armed.value) return `Now stop ${pressed.value.every(p => p === null) ? 'the reels: press 1, 2 and 3' : 'the rest'}`
  if (demoStep.value !== null) return 'Just an example, not a spin'
  const out = shown.value
  const parts: string[] = []
  const has = (type: string): boolean => out?.featureEvents.some(e => e.type === type) ?? false
  if (has('bonus-started')) parts.push('Bonus! Keep playing to collect it.')
  if (has('replay-granted')) parts.push('Replay! The next game is free.')
  else if (out !== null) parts.push(cabinetMessage(out))
  if (has('bonus-ended')) parts.push('Bonus over.')
  if (!canArm.value) parts.push(store.nightClosed ? 'The night is over.' : 'Out of credits.')
  return parts.join(' ') || 'Press SPIN or the space bar, then stop each reel'
})
const winNames = computed(() => {
  if (demoStep.value !== null || armed.value) return ''
  const w = shown.value?.wins[0]
  if (w !== undefined && winPath(shown.value!).length > 0) {
    const names = w.symbols.map(labelFor)
    return names.length === 1 ? names[0]! : names.every(n => n === names[0]) ? `3 ${pluralize(names[0]!)}` : names.join(' · ')
  }
  return ''
})
const paid = computed(() => armed.value ? '…' : formatCredits(shown.value?.totalPayout ?? 0))
const progress = computed(() => {
  const b = bonus.value
  if (b === null) return ''
  if (b.interlude !== null) return `Between rounds: ${b.interlude.bells} ${b.interlude.bells === 1 ? 'bell' : 'bells'}`
  return `${b.type === 'big' ? `Round ${b.round} of ${def.value?.bigRounds ?? 1}: ` : ''}${b.jacLeft} wins to go`
})
</script>

<template>
  <ClassicShell
    v-if="def && ps"
    class="sr-cab"
    :name="def.name"
    :theme="theme"
    :spinning="armed"
    :result="held"
    :compact-height="860"
    :how="how"
  >
    <template #signs>
      <div
        class="cl-sign"
        :class="{ 'is-lit': bonus?.type === 'big' }"
        data-test="big-bonus"
      >
        <small>{{ bonus?.type === 'big' ? progress : 'Big bonus' }}</small>
        <b>7 7 7</b>
      </div>
      <div
        class="cl-sign"
        :class="{ 'is-lit': bonus?.type === 'reg' }"
      >
        <small>{{ bonus?.type === 'reg' ? progress : 'Regular bonus' }}</small>
        <b>7 7 BAR</b>
      </div>
      <div
        class="cl-sign"
        :class="{ 'is-lit': waiting > 0 && !armed }"
        data-test="stock"
      >
        <small>Wins saved up</small>
        <b>{{ armed ? '…' : waiting }}</b>
      </div>
      <button
        type="button"
        class="cl-sign cl-key"
        :disabled="armed || store.spinning || bonus !== null"
        data-test="operator-key"
        aria-haspopup="dialog"
        @click="keyOpen = true"
      >
        <small>Odds setting</small>
        <b>{{ ps.oddsLevel }} of {{ def.oddsLevels.length }}</b>
      </button>
    </template>

    <template #reels>
      <StopReel
        v-for="r in ROWS"
        :key="r"
        class="cl-reel"
        :reel="r"
        :strip="def.strips[r]!"
        :stand="stands[r]!"
        :turning="armed && pressed[r] === null"
        :cell-px="CELL"
        :art="theme.symbols"
        :hits="hits"
        :labels="(grid[r] ?? []).map(labelFor)"
        :demo="demo === null ? null : { row: demo.path[r]!, symbol: demo.symbols[r]! }"
      />
      <i
        v-for="row in ROWS"
        :key="row"
        class="cl-line"
        :style="{ top: `${(row + 0.5) * CELL}px` }"
        aria-hidden="true"
      />
      <svg
        class="cl-diagonals"
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
        aria-hidden="true"
      ><path d="M0 0L100 100M100 0L0 100" /></svg>
    </template>

    <template #default="{ compact }">
      <div class="cl-stops">
        <button
          v-for="r in ROWS"
          :key="r"
          type="button"
          :class="{ 'is-ready': armed && pressed[r] === null }"
          :disabled="!armed || pressed[r] !== null"
          :aria-label="`Stop reel ${r + 1} (key ${r + 1})`"
          :data-test="`stop-${r + 1}`"
          @click="press(r as 0 | 1 | 2)"
        >
          {{ r + 1 }}
        </button>
        <button
          type="button"
          class="cl-forme"
          :disabled="!armed"
          data-test="press-for-me"
          @click="pressForMe"
        >
          Stop them for me
        </button>
      </div>
      <CabinetDeck
        class="cl-deck"
        :compact="compact"
        :message="message"
        :names="winNames"
        :paid="paid"
        :free="ps.replayNext && !armed"
        :bet="bonus === null ? undefined : costCredits"
        :ready="canArm"
        :spin-label="bonus === null ? 'SPIN' : 'PLAY'"
        :demo-open="demoStep !== null"
        @how="toggleDemo"
        @spin="start"
      />
      <p
        class="cl-truth"
        data-test="truth"
      >
        A lottery picks each win before the reels move. Your timing only decides when it lands.
      </p>
      <GameOperatorKey v-model:open="keyOpen" />
    </template>
  </ClassicShell>
</template>

<style scoped>
.sr-cab :deep(.cl) { --cell: 112px; }
.cl-key { color: #fff; }
.cl-key:not(:disabled) { cursor: pointer; }
.cl-key:not(:disabled):hover { background: var(--sign-lit); }
.cl-key:focus-visible, .cl-stops button:focus-visible { outline: 4px solid #fff; outline-offset: 3px; }
.cl-diagonals { position: absolute; inset: 0; z-index: 4; width: 100%; height: 100%; pointer-events: none; }
.cl-diagonals path { fill: none; stroke: #ff3ab0; stroke-width: 4; vector-effect: non-scaling-stroke; opacity: .4; }
.cl-stops { position: absolute; left: 240px; width: 800px; top: 572px; z-index: 6; display: flex; justify-content: space-around; padding: 0 19px; }
.cl-stops button { width: 68px; height: 68px; border: 5px solid #fff; border-radius: 50%; font: 28px/1 Bungee, sans-serif; background: radial-gradient(circle at 35% 25%, #ff8aa8, #d8124a 45%, #8a0030); color: #fff; box-shadow: 0 5px 0 #4a0018; }
.cl-stops button:disabled { filter: saturate(.55) brightness(.75); }
.cl-stops button:not(:disabled) { cursor: pointer; }
.cl-stops .is-ready { box-shadow: 0 5px 0 #4a0018, 0 0 26px 6px #ff4a8a; }
.cl-stops .is-ready:active { transform: translateY(4px); box-shadow: 0 1px 0 #4a0018; }
.cl-stops .cl-forme { position: absolute; left: 818px; top: 10px; width: 150px; height: 48px; border-width: 3px; border-radius: 99px; font: 700 15px/1.1 system-ui, sans-serif; background: #38107a; }
.is-compact .cl-signs { display: grid; grid-template-columns: 1fr 1fr; }
.is-compact .cl-stops { left: 8px; width: 464px; top: 497px; justify-content: flex-start; gap: 14px; padding: 0 4px; }
.is-compact .cl-stops button { width: 74px; height: 74px; }
.is-compact .cl-stops .cl-forme { position: static; flex: 1; width: auto; height: 56px; align-self: center; font-size: 16px; }
</style>
