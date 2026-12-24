import type { BallyEmMachineDef, SymbolId } from '../engine/types'

/**
 * Modelled on Super Bertha, the 1973 giant: 8 reels x 20 uniform physical stops,
 * one $10 coin, one line, $1,000,000 for eight of a kind. One Lulu per reel, so
 * P(8 x LU) = 1/20^8 = 1 in 25,600,000,000, and the million adds only 0.0004
 * points to the payback. Only the middle row counts and every stop is equally
 * likely, so the order of a strip changes the view and never the odds.
 */
const reel = (s: string): SymbolId[] => s.split(' ')

export const BIG_LULU: BallyEmMachineDef = {
  id: 'big-lulu',
  name: 'Big Lulu',
  family: 'bally-em',
  denominationCents: 1000,
  maxCoins: 1,
  topAwardEntryId: 'lu8',
  symbols: {
    LU: { label: 'Lulu', icon: 'crown' },
    S7: { label: 'Seven', icon: 'seven' },
    BE: { label: 'Bell', icon: 'bell' },
    PL: { label: 'Plum', icon: 'plum' },
    OR: { label: 'Orange', icon: 'orange' },
    CH: { label: 'Cherry', icon: 'cherry' },
    BL: { label: 'Blank', icon: 'blank' }
  },
  stops: 20,
  // reel 1 trades its blank for a third cherry; the rest hold the same symbols
  strips: [
    reel('LU OR PL BE OR CH PL S7 OR PL CH BE OR PL S7 OR CH PL BE OR'),
    reel('PL OR S7 PL OR BE CH OR PL LU OR BL PL OR BE S7 OR PL CH BE'),
    reel('OR BE PL CH OR PL S7 OR BE OR PL LU OR PL BL OR CH PL BE S7'),
    reel('S7 PL OR BE OR PL LU PL OR CH BE OR PL BL OR S7 PL OR BE CH'),
    reel('OR PL CH OR BE PL OR S7 BL OR PL BE OR CH PL OR LU BE PL S7'),
    reel('BE OR LU PL OR S7 PL OR CH PL BE OR PL S7 OR BL PL CH OR BE'),
    reel('PL S7 OR PL BE OR CH BL OR PL BE OR LU PL OR CH PL BE OR S7'),
    reel('OR CH PL OR S7 BE PL OR PL BL OR BE PL OR CH S7 PL OR BE LU')
  ],
  payMode: 'multiplier',
  paytable: [
    { id: 'lu8', kind: 'run', symbol: 'LU', length: 8, pay: 100_000 },
    { id: 'lu7', kind: 'run', symbol: 'LU', length: 7, pay: 50_000 },
    { id: 'lu6', kind: 'run', symbol: 'LU', length: 6, pay: 20_000 },
    { id: 'lu5', kind: 'run', symbol: 'LU', length: 5, pay: 5000 },
    { id: 'lu4', kind: 'run', symbol: 'LU', length: 4, pay: 1000 },
    { id: 'lu3', kind: 'run', symbol: 'LU', length: 3, pay: 200 },
    { id: 's7x6', kind: 'run', symbol: 'S7', length: 6, orMore: true, pay: 5000 },
    { id: 's7x5', kind: 'run', symbol: 'S7', length: 5, pay: 1000 },
    { id: 's7x4', kind: 'run', symbol: 'S7', length: 4, pay: 200 },
    { id: 's7x3', kind: 'run', symbol: 'S7', length: 3, pay: 50 },
    { id: 'bex5', kind: 'run', symbol: 'BE', length: 5, orMore: true, pay: 200 },
    { id: 'bex4', kind: 'run', symbol: 'BE', length: 4, pay: 50 },
    { id: 'bex3', kind: 'run', symbol: 'BE', length: 3, pay: 15 },
    { id: 'plx5', kind: 'run', symbol: 'PL', length: 5, orMore: true, pay: 50 },
    { id: 'plx4', kind: 'run', symbol: 'PL', length: 4, pay: 15 },
    { id: 'plx3', kind: 'run', symbol: 'PL', length: 3, pay: 5 },
    { id: 'orx5', kind: 'run', symbol: 'OR', length: 5, orMore: true, pay: 20 },
    { id: 'orx4', kind: 'run', symbol: 'OR', length: 4, pay: 8 },
    { id: 'orx3', kind: 'run', symbol: 'OR', length: 3, pay: 4 },
    { id: 'chx3', kind: 'run', symbol: 'CH', length: 3, orMore: true, pay: 10 },
    { id: 'chx2', kind: 'run', symbol: 'CH', length: 2, pay: 5 },
    { id: 'chx1', kind: 'run', symbol: 'CH', length: 1, pay: 2 }
  ],
  progressive: null,
  history: 'Modelled on Super Bertha, a giant built in 1973 to stop people at the casino door. '
    + 'Eight reels of 20 honest stops, ten dollars a pull, and a million dollars for eight of a kind. '
    + 'That lands once in 25.6 billion pulls. At one pull a second, day and night, it would take about '
    + '811 years on average. The million on the sign is real, and worth almost nothing to each pull.'
}
