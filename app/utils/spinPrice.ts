// app/utils/spinPrice.ts
// What one spin costs, in money. A "1¢ machine" that takes 40 credits a spin is a 40¢ machine.
import { requiredBet } from '~/engine/betRules'
import type { MachineDef } from '~/engine'
import { formatCents } from '~/utils/format'
import { isFreePlay } from '~/utils/freePlay'

const money = (cents: number): string => cents < 100 ? `${cents}¢` : formatCents(cents)

export function spinPrice(def: MachineDef): string {
  if (isFreePlay(def)) return 'Free'
  const most = def.maxCoins * def.denominationCents
  const least = requiredBet(def) === null ? def.denominationCents : most
  return `${least === most ? '' : `${money(least)} to `}${money(most)} a spin`
}
