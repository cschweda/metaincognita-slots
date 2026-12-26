// app/composables/useNight.ts
// Coming and going: walking in with $200, and going home with a postcard.
import { clearTicket } from '~/composables/useVisit'
import { useSlotsStore } from '~/stores/slots'
import { useTrophyStore } from '~/stores/trophies'
import { FLOOR } from '~/machines'
import { postcardFrom } from '~/utils/nightOut'
import type { Postcard } from '~/utils/nightOut'
import type { Goal } from '~/utils/nightGoal'
import { nightsAsync } from '~/utils/rtpClient'
import { averageKeep } from '~/utils/visitTicket'

export async function walkIn(goalCents: Goal | null = null): Promise<void> {
  useSlotsStore().startNight(goalCents)
  clearTicket()
  await navigateTo('/')
  document.querySelector('main')?.scrollTo({ top: 0 }) // you may have been standing at the door already
}

/** Go home. A night without a single spin leaves nothing to write about. */
export async function goHome(): Promise<void> {
  const store = useSlotsStore()
  const trophies = useTrophyStore()
  if (store.night === null || store.spinning) return
  const card = store.night.spins === 0 ? null : postcardFrom(store.night, store.bankrollCents, Date.now())
  if (card !== null) trophies.keepPostcard(card)
  // Leave first: the machine's page would otherwise be playing for a night that is over.
  await navigateTo(card === null ? '/' : { path: '/night', query: { card: card.id } })
  store.endNight()
  clearTicket()
  if (card !== null) trophies.earn('night-owl')
}

/** Works out the average cost and the other thousand nights, once per card. */
export async function finishCard(card: Postcard): Promise<void> {
  if (card.crowd !== null) return
  let averageCents: number | null = 0
  try {
    for (const s of card.stops) {
      const def = FLOOR.find(d => d.id === s.id)!
      averageCents += await averageKeep(def, [{ coins: s.coins, coinsInCents: s.betCents, payoutCents: 0 }], s.oddsLevel)
    }
  } catch {
    averageCents = null // the card reads fine without it
  }
  const crowd = await nightsAsync(card.stops, card.netCents, card.goalCents)
  useTrophyStore().finishPostcard(card.id, { averageCents, crowd })
}
