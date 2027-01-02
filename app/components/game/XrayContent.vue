<script setup lang="ts">
import { computed } from 'vue'
import { useSlotsStore } from '~/stores/slots'
import { nearMisses } from '~/engine'
import { BIG_WIN, lastReelOdds, reelsStartBonus } from '~/engine/lastReel'
import { useExactRtp } from '~/composables/useExactRtp'
import { edgeOpts } from '~/utils/floorIntel'
import { formatOdds, formatPercent } from '~/utils/format'
import type { WheelMachineDef } from '~/engine/types'
import { topWildMult } from '~/engine/wildMults'
import { throwsTo } from '~/utils/boardBonus'

const store = useSlotsStore()
const def = computed(() => store.currentDef)
/** This machine's last spin; nothing while the reels turn, so it can't spoil one. */
const out = computed(() =>
  !store.spinning && store.lastOutcome?.machineId === def.value?.id ? store.lastOutcome : null)

const callouts = computed(() => {
  if (def.value === null || out.value === null) return []
  return nearMisses(def.value, out.value)
})

/** why the last reel took its time, when it did */
const suspense = computed(() => def.value === null || out.value === null ? null : lastReelOdds(def.value, out.value))

const draws = computed(() => out.value?.trace.draws.slice(0, 24) ?? [])
const presses = computed(() => out.value?.trace.presses ?? null)
const virtualStops = computed(() => out.value?.trace.virtualStops ?? null)

const oddsLevel = computed(() =>
  def.value?.family === 'pachislo' ? store.currentState?.pachislo?.oddsLevel : undefined)
// Off-thread via the rtp.worker; the sparkline v-if absorbs the brief pending
// state on a cold video machine.
// Keyed by the bet: Wonder Wheel returns 70.5% below max coins, 92.5% at it.
const rtpReport = useExactRtp(() => def.value, () => ({
  oddsLevel: oddsLevel.value,
  ...(def.value === null ? {} : edgeOpts(def.value, store.currentBet))
}))
const exactRtpValue = computed(() => rtpReport.value === null ? null : rtpReport.value.rtpPerCoin)
const samples = computed(() => def.value === null ? [] : store.perMachine[def.value.id]?.samples ?? [])
const sessionRtp = computed(() => {
  const d = def.value
  if (d === null) return null
  const t = store.perMachine[d.id]
  return t === undefined || t.inCents === 0 ? null : t.outCents / t.inCents
})

/** inline sparkline: samples vs the exact line. Each dot is one 10-cycle sample,
 *  green while the session is running ABOVE the machine's true RTP and rose while
 *  it is below. It settles onto the line because averages do (it comes DOWN to it
 *  and UP to it alike); the edge is the gap between the line and 100%. */
const sparkline = computed(() => {
  const exact = exactRtpValue.value
  if (exact === null || samples.value.length < 2) return null
  const w = 280
  const h = 44
  const lo = Math.min(...samples.value, exact) - 0.02
  const hi = Math.max(...samples.value, exact) + 0.02
  const y = (v: number) => h - ((v - lo) / (hi - lo)) * h
  const step = w / (samples.value.length - 1)
  const dots = samples.value.map((v, i) => ({
    x: i * step,
    y: y(v),
    above: v >= exact
  }))
  const ahead = dots.filter(d => d.above).length
  return {
    w,
    h,
    exactY: y(exact),
    dots,
    points: dots.map(d => `${d.x.toFixed(1)},${d.y.toFixed(1)}`).join(' '),
    label: `Session RTP across ${dots.length} samples: ${ahead} above the machine's exact RTP, `
      + `${dots.length - ahead} below it.`
  }
})

const internals = computed(() => {
  const d = def.value
  const s = d === null ? null : store.machineStates[d.id]
  // Temple of Gold plays from its own state, not the session's: its meter is on the cabinet.
  if (d === null || s === null || s === undefined || d.family === 'cascade') return []
  const rows: { k: string, v: string }[] = []
  const prog = s.progressive
  if (prog?.kind === 'percent') rows.push({ k: 'meter', v: prog.value.toFixed(2) })
  if (prog?.kind === 'single') rows.push({ k: 'meter', v: `${prog.value.toFixed(2)} (coins ${prog.coins})` })
  if (prog?.kind === 'dual') {
    rows.push({ k: 'upper', v: `${prog.upper} ${prog.live === 'upper' ? '· LIVE' : ''}` })
    rows.push({ k: 'lower', v: `${prog.lower} ${prog.live === 'lower' ? '· LIVE' : ''}` })
    rows.push({ k: 'toggle in', v: `${prog.coinsTowardToggle} coins` })
  }
  const f = s.videoFeature
  if (f?.kind === 'freeSpins') rows.push({ k: 'free spins', v: `${f.remaining} left ×${f.multiplier}` })
  if (f?.kind === 'holdAndSpin') rows.push({ k: 'hold & spin', v: `${f.locked.filter(c => c !== null).length}/15 locked, ${f.respins} respins` })
  if (f?.kind === 'potBonus') rows.push({ k: 'coin bonus', v: `${f.locked.filter(c => c !== null).length}/${f.locked.length} locked, ${f.tries} tries, pots: ${f.boiled.join(', ')}` })
  if (d.family === 'video' && d.potBonus !== undefined) {
    rows.push({ k: 'pot odds', v: `1 in ${d.potBonus.boilDenom} per coin, always` })
    rows.push({ k: 'pot fill', v: 'picture only' })
  }
  if (f?.kind === 'build') rows.push({ k: 'building', v: `${[1, 2, 3].map(l => f.lots.filter(x => x === l).length).join('/')} huts/houses/castles, ${f.tries} tries` })
  if (d.family === 'video' && d.buildBonus !== undefined) rows.push({ k: 'hammer odds', v: `${d.buildBonus.landNumer} in ${d.buildBonus.landDenom} per lot, every try` })
  if (d.family === 'video' && d.boardBonus !== undefined) {
    const b = d.boardBonus
    const best = b.spaces.reduce((top, s, i) => s.credits > b.spaces[top]!.credits ? i : top, 0)
    if (f?.kind === 'board') {
      rows.push({ k: 'board', v: `on ${b.spaces[f.position]!.name}, ${f.rolls} rolls left` })
      rows.push({ k: `${b.spaces[best]!.name} next`, v: `${throwsTo(b, f.position, best)} of 36 throws` })
    }
    rows.push({ k: 'dice', v: 'fair and fresh: 7 is 6 in 36, every throw' })
  }
  const top = d.family === 'video' ? topWildMult(d) : null
  if (top !== null) rows.push({ k: `wilds at ×${top.mult}`, v: `1 in ${Math.round(1 / top.chance).toLocaleString('en-US')} free games, before anything else has to line up` })
  if (d.family === 'video' && d.giant !== undefined) rows.push({ k: 'giant odds', v: `${d.giant.numer} in ${d.giant.denom} spins; one draw, not nine` })
  const p = s.pachislo
  if (p !== null) {
    rows.push({ k: 'small queue', v: p.smallQueue.join(', ') || '—' })
    rows.push({ k: 'bonus queue', v: p.bonusQueue.join(', ') || '—' })
    if (p.replayNext) rows.push({ k: 'replay', v: 'next game free' })
  }
  return rows
})

// The parked families' sections (Flameout live EV, Stop & Lock strip truth)
// live in LazyGameXrayParkedPanel so their DP modules stay off the /game route.
const isParked = computed(() =>
  def.value?.family === 'blackjack-reel' || def.value?.family === 'lock-reel')

/**
 * Wonder Wheel wedge TRUTH table — the machine's central lesson. The topper
 * draws the 24 wedges at equal 15° slices (a visual 1-in-24 each) while the
 * real odds are the def's integer weights. Pure def data, no solver needed;
 * arm odds come from the reel-3 virtual map.
 */
const wheelTruth = computed(() => {
  const d = def.value
  if (d === null || d.family !== 'wheel') return null
  const w = d as WheelMachineDef
  const W = w.wedges.reduce((s, x) => s + x.weight, 0)
  const vmap3 = w.virtualMaps[2]!
  const strip3 = w.physicalStrips[2]!
  const armWeight = vmap3.filter(idx => strip3[idx] === w.wheelSymbol).length
  const pArm = armWeight / vmap3.length
  return {
    pArm,
    maxCoins: w.maxCoins,
    atMax: store.currentBet === w.maxCoins,
    rows: w.wedges.map(x => ({
      credits: x.credits,
      truePct: x.weight / W,
      spinOdds: pArm * (x.weight / W)
    }))
  }
})
</script>

<template>
  <div
    class="space-y-5 text-sm"
    data-test="xray-content"
  >
    <div
      v-if="exactRtpValue !== null"
      class="rounded-lg bg-neutral-950 px-4 py-3"
      data-test="xray-payback"
    >
      <p class="text-lg font-semibold text-amber-300">
        Pays back {{ formatPercent(exactRtpValue, 2) }} in the long run
      </p>
      <p class="text-neutral-300">
        For every $100 bet at your current setting, players get back about
        ${{ (exactRtpValue * 100).toFixed(2) }} on average.
        <template v-if="def && 'progressive' in def && def.progressive">
          That's with the jackpot at its starting value; the PAR sheet has the figure with it growing.
        </template>
        Short visits swing far above and below that.
      </p>
    </div>
    <p
      v-else
      class="text-neutral-300"
    >
      Working out exactly what this machine pays back…
    </p>
    <p
      v-if="def && def.family !== 'cascade' && out === null"
      class="text-neutral-300"
    >
      {{ store.spinning ? 'The reels are still turning. The details appear when they stop.' : 'Take a spin, then open this again to see how it was decided.' }}
    </p>

    <p
      v-if="suspense !== null"
      data-test="xray-suspense"
      class="rounded-lg border border-amber-500/30 bg-amber-500/5 px-2.5 py-1.5 text-amber-200/90 leading-snug"
    >
      The last reel could still win big: {{ suspense.good }} of its {{ suspense.of }} stops would have added at
      least {{ BIG_WIN }} times the bet{{ def !== null && reelsStartBonus(def) ? ' or started a bonus' : '' }}. That's the only time it slows down here.
    </p>

    <div
      v-if="callouts.length"
      class="space-y-1.5"
    >
      <div
        v-for="(c, i) in callouts"
        :key="i"
        class="rounded-lg border border-amber-500/30 bg-amber-500/5 px-2.5 py-1.5 text-amber-200/90 leading-snug"
      >
        {{ c.message }}
      </div>
    </div>

    <div
      v-if="sparkline"
      class="space-y-1"
    >
      <div class="flex items-center justify-between text-xs text-neutral-400">
        <span>Your session against the long run</span>
        <span
          v-if="sessionRtp !== null"
          class="font-mono"
        >
          {{ formatPercent(sessionRtp, 2) }} vs {{ formatPercent(exactRtpValue!, 2) }}
        </span>
      </div>
      <svg
        :viewBox="`0 0 ${sparkline.w} ${sparkline.h}`"
        class="w-full h-11"
        role="img"
        :aria-label="sparkline.label"
      >
        <line
          x1="0"
          :y1="sparkline.exactY"
          :x2="sparkline.w"
          :y2="sparkline.exactY"
          stroke="rgb(251 191 36 / 0.5)"
          stroke-dasharray="4 3"
          stroke-width="1"
        />
        <polyline
          :points="sparkline.points"
          fill="none"
          stroke="rgb(148 163 184)"
          stroke-width="1.5"
          opacity="0.6"
        />
        <circle
          v-for="(d, i) in sparkline.dots"
          :key="i"
          data-test="rtp-dot"
          :data-above="d.above"
          :cx="d.x"
          :cy="d.y"
          r="2.4"
          :fill="d.above ? '#34d399' : '#fb7185'"
          stroke="#05070d"
          stroke-width="0.7"
        ><title>{{ d.above ? 'running above the true RTP' : 'running below the true RTP' }}</title></circle>
      </svg>
      <!-- neutral-400, not 500: at 9px this is normal-size text and needs 4.5:1
           against the panel — neutral-500 lands at 3.7:1 there. -->
      <p class="text-xs leading-snug text-neutral-400">
        <span class="font-bold text-emerald-400">Green</span> = you're running above this
        machine's true payback; <span class="font-bold text-rose-400">rose</span> = below it. The
        more you play, the closer your average settles to the dashed line, from above or
        below. The house edge is how far that line sits under 100%.
      </p>
    </div>

    <div
      v-if="presses"
      class="space-y-1"
    >
      <h3 class="font-semibold text-amber-300">
        Your button presses
      </h3>
      <p class="text-xs text-neutral-300">
        “Slip” is how many symbols the reel slid on after you pressed. The machine uses it to land, or avoid, a win.
      </p>
      <table class="w-full font-mono text-sm">
        <tbody class="divide-y divide-neutral-800/50">
          <tr
            v-for="p in presses"
            :key="p.reel"
          >
            <th
              scope="row"
              class="py-0.5 text-left font-normal text-neutral-400"
            >
              reel {{ p.reel + 1 }}
            </th>
            <td class="py-0.5 text-right">
              press {{ p.press }}
            </td>
            <td
              class="py-0.5 text-right"
              :class="p.slipUsed > 0 ? 'text-amber-300' : 'text-neutral-400'"
            >
              slip {{ p.slipUsed }}
            </td>
            <td class="py-0.5 text-right text-neutral-300">
              stop {{ p.stop }}
            </td>
            <td class="py-0.5 text-right text-neutral-400">
              {{ p.target ?? 'avoid wins' }}
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <div
      v-if="virtualStops"
      class="space-y-1"
    >
      <h3 class="font-semibold text-amber-300">
        Where each reel really stopped
      </h3>
      <p class="text-xs text-neutral-300">
        The computer picks from a longer, hidden reel, then shows the matching stop. “Weight” is how many hidden places lead to that stop: a low weight is rare, however often you see the symbol go by.
      </p>
      <table class="w-full font-mono text-sm">
        <tbody class="divide-y divide-neutral-800/50">
          <tr
            v-for="v in virtualStops"
            :key="v.reel"
          >
            <th
              scope="row"
              class="py-0.5 text-left font-normal text-neutral-400"
            >
              reel {{ v.reel + 1 }}
            </th>
            <td class="py-0.5 text-right">
              virtual {{ v.virtualIndex }}/{{ v.virtualSize }}
            </td>
            <td class="py-0.5 text-right text-neutral-300">
              stop {{ v.physicalStop }}
            </td>
            <td class="py-0.5 text-right text-amber-300/90">
              weight {{ v.weight }}
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <div
      v-if="draws.length"
      class="space-y-1"
    >
      <h3 class="font-semibold text-amber-300">
        The random numbers behind the last spin
      </h3>
      <p class="text-xs text-neutral-300">
        Drawn the instant you pressed Spin, each out of the number after the slash. The turning reels only reveal them.
      </p>
      <div
        class="max-h-36 overflow-y-auto font-mono text-sm divide-y divide-neutral-800/50"
        tabindex="0"
        role="region"
        aria-label="The random numbers behind the last spin"
      >
        <div
          v-for="(d, i) in draws"
          :key="i"
          class="flex justify-between py-0.5"
        >
          <span class="text-neutral-400">{{ d.label.replace(/^reel(\d+).*/, 'Reel $1') }}</span>
          <span class="text-neutral-300">{{ d.value }} <span class="text-neutral-400">/ {{ d.range }}</span></span>
        </div>
      </div>
    </div>

    <div
      v-if="internals.length"
      class="space-y-1"
    >
      <h3 class="font-semibold text-amber-300">
        What the machine is keeping track of
      </h3>
      <table class="w-full font-mono text-sm">
        <tbody class="divide-y divide-neutral-800/50">
          <tr
            v-for="row in internals"
            :key="row.k"
          >
            <th
              scope="row"
              class="py-0.5 text-left font-normal text-neutral-400"
            >
              {{ row.k }}
            </th>
            <td class="py-0.5 text-right text-neutral-300">
              {{ row.v }}
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- Wonder Wheel: the wedge-weight truth table (drawn equal, weighted unequal) -->
    <div
      v-if="wheelTruth"
      class="space-y-1"
      data-test="wheel-truth-panel"
    >
      <h3 class="font-semibold text-amber-300">
        The wheel's wedges are NOT what they look like
      </h3>
      <p class="text-xs text-neutral-400">
        Every wedge is drawn at 1/24 of the circle ({{ formatPercent(1 / 24, 2) }} by eye).
        The real odds are the weights below. WHEEL lands
        {{ formatOdds(wheelTruth.pArm) }} spins —
        <span :class="wheelTruth.atMax ? 'text-emerald-400' : 'text-rose-300'">
          {{ wheelTruth.atMax ? 'armed at your bet' : `wasted below ${wheelTruth.maxCoins} coins` }}</span>.
      </p>
      <div class="max-h-40 overflow-y-auto">
        <table class="w-full font-mono text-sm">
          <thead>
            <tr class="text-neutral-400 text-left">
              <th class="py-0.5 font-normal">
                wedge
              </th>
              <th class="py-0.5 text-right font-normal">
                looks like
              </th>
              <th class="py-0.5 text-right font-normal">
                really is
              </th>
              <th class="py-0.5 text-right font-normal">
                per spin
              </th>
            </tr>
          </thead>
          <tbody class="divide-y divide-neutral-800/50">
            <tr
              v-for="r in wheelTruth.rows"
              :key="r.credits"
            >
              <th
                scope="row"
                class="py-0.5 text-left font-normal"
                :class="r.credits === 2500 ? 'text-amber-300' : 'text-neutral-300'"
              >
                {{ r.credits === 2500 ? 'MEGA 2500' : r.credits }}
              </th>
              <td class="py-0.5 text-right text-neutral-400">
                {{ formatPercent(1 / 24, 2) }}
              </td>
              <td
                class="py-0.5 text-right"
                :class="r.truePct < 1 / 24 ? 'text-rose-300' : 'text-emerald-400'"
              >
                {{ formatPercent(r.truePct, 2) }}
              </td>
              <td class="py-0.5 text-right text-neutral-400">
                {{ formatOdds(r.spinOdds) }}
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <LazyGameXrayParkedPanel v-if="isParked" />
  </div>
</template>
