// app/composables/useOrbBoard.ts
// What the lock board may show right now. The engine locks new orbs the moment
// Spin is pressed; the board keeps the previous picture until the reels stop,
// and keeps the final one after the bonus ends, until the next paid spin.
import { ref, shallowRef, watch } from 'vue'
import type { BuildLevel, PotEffect, VideoMachineDef } from '~/engine'
import { useSlotsStore } from '~/stores/slots'
import { diceRoll, type DiceRoll } from '~/utils/boardBonus'
import { withNewOrbs, type Board } from '~/utils/orbBoard'

/** The building bonus: every lot, and what each building paid once they open. */
export interface Street { levels: BuildLevel[], prizes: number[] | null }

/** The dice bonus: where you are, what you have collected, and the roll that got you there. */
export interface Trip { position: number, won: number, roll: DiceRoll | null }

export function useOrbBoard() {
  const store = useSlotsStore()
  const board = shallowRef<Board | null>(null)
  /** null once the bonus is over */
  const tries = ref<number | null>(null)
  const rows = ref(3)
  /** pots that boiled, for as long as their board is up */
  const boiled = shallowRef<PotEffect[]>([])
  const street = shallowRef<Street | null>(null)
  const trip = shallowRef<Trip | null>(null)
  /** the Grand meter, also held until the reels stop */
  const grand = ref(0)

  function sync(): void {
    const out = store.lastOutcome
    if (store.spinning) {
      if (out?.gameKind !== 'respin') {
        board.value = street.value = trip.value = tries.value = null
        boiled.value = []
        rows.value = 3
      }
      return
    }
    const progressive = store.currentState?.progressive
    grand.value = progressive?.kind === 'percent' ? Math.floor(progressive.value) : 0
    const feature = store.currentState?.videoFeature
    if (feature?.kind === 'holdAndSpin') {
      board.value = [...feature.locked]
      tries.value = feature.respins
    } else if (feature?.kind === 'potBonus') {
      board.value = feature.locked.map(v => v === null ? null : { credits: v })
      tries.value = feature.tries
      boiled.value = [...feature.boiled]
      rows.value = feature.rows
    } else if (feature?.kind === 'build') {
      street.value = { levels: [...feature.lots], prizes: null }
      tries.value = feature.tries
    } else if (feature?.kind === 'board') {
      trip.value = { position: feature.position, won: feature.won, roll: diceRoll(out) }
      tries.value = feature.rolls
    } else if (trip.value !== null && diceRoll(out) !== null) {
      const roll = diceRoll(out)!
      trip.value = { position: roll.to, won: roll.won, roll }
      tries.value = null
    } else if (street.value !== null && out?.gameKind === 'respin') {
      const opened = out.featureEvents.find(e => e.type === 'build-opened')
      if (opened?.type === 'build-opened') street.value = { levels: opened.levels, prizes: opened.prizes }
      tries.value = null
    } else if (board.value !== null && out?.gameKind === 'respin') {
      board.value = withNewOrbs(board.value, out, store.currentDef as VideoMachineDef)
      tries.value = null
    }
  }
  watch([() => store.spinning, () => store.lastOutcome, () => store.currentState?.videoFeature], sync, { immediate: true })
  return { board, street, trip, tries, grand, rows, boiled }
}
