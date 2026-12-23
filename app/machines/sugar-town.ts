import type { VideoMachineDef } from '../engine/types'
import { LINES25 } from '../engine/videoAwards'

const OUTER = ['BU', 'BU', 'QQ', 'CC', 'AA', 'QQ', 'KK', 'AA', 'QQ', 'CU', 'AA', 'LO', 'KK', 'CU', 'AA', 'KK', 'CC', 'QQ', 'KK', 'AA', 'CC', 'QQ', 'AA', 'KK']
const INNER = ['BU', 'BU', 'LO', 'KK', 'CU', 'CC', 'KK', 'BU', 'AA', 'KK', 'CU', 'LO', 'CC', 'CU', 'QQ', 'KK', 'CU', 'AA', 'KK', 'LO', 'WD', 'QQ', 'AA', 'KK']
const MIDDLE = ['BU', 'BU', 'AA', 'LO', 'CU', 'QQ', 'WD', 'CC', 'QQ', 'AA', 'KK', 'QQ', 'WD', 'LO', 'QQ', 'CU', 'KK', 'CC', 'QQ', 'AA', 'CC', 'LO', 'QQ', 'CC']

/**
 * Build-and-upgrade archetype (the house-building machines of the 2010s): a
 * 25-line base game with hammers. Six or more put up a street of huts; free
 * tries bring more hammers, each raising its lot one level. When the tries run
 * out every building opens. Lots never influence each other, so a street of
 * houses is no closer to castles than any other.
 *
 * Frozen exact math: see tests/sugarTown.test.ts.
 */
export const SUGAR_TOWN: VideoMachineDef = {
  id: 'sugar-town',
  name: 'Sugar Town',
  family: 'video',
  denominationCents: 1,
  maxCoins: 25,
  topAwardEntryId: 'lo5',
  symbols: {
    WD: { label: 'Gingerbread Wild', icon: 'gingerbread-wild' },
    LO: { label: 'Lollipop', icon: 'lollipop' },
    CU: { label: 'Cupcake', icon: 'cupcake' },
    CC: { label: 'Candy Cane', icon: 'candy-cane' },
    AA: { label: 'Ace', icon: 'ace' },
    KK: { label: 'King', icon: 'king' },
    QQ: { label: 'Queen', icon: 'queen' },
    BU: { label: 'Hammer', icon: 'hammer' },
    HU: { label: 'Hut', icon: 'candy-hut' },
    HO: { label: 'House', icon: 'candy-house' },
    CA: { label: 'Castle', icon: 'candy-castle' },
    EM: { label: 'Empty lot', icon: 'blank' }
  },
  strips: [OUTER, INNER, MIDDLE, INNER, OUTER],
  betMode: { kind: 'lines', lines: LINES25 },
  fixedBet: true,
  wildSymbol: 'WD',
  scatter: null,
  freeSpins: null,
  holdAndSpin: null,
  buildBonus: {
    symbol: 'BU',
    triggerCount: 6,
    tries: 3,
    landNumer: 1,
    landDenom: 24,
    buildings: [
      { symbol: 'HU', prizes: [{ credits: 25, weight: 6 }, { credits: 50, weight: 3 }, { credits: 75, weight: 1 }] },
      { symbol: 'HO', prizes: [{ credits: 100, weight: 6 }, { credits: 150, weight: 3 }, { credits: 250, weight: 1 }] },
      { symbol: 'CA', prizes: [{ credits: 500, weight: 14 }, { credits: 1000, weight: 5 }, { credits: 2500, weight: 1 }] }
    ],
    emptySymbol: 'EM'
  },
  paytable: [
    { id: 'lo3', symbol: 'LO', length: 3, pay: 50 },
    { id: 'lo4', symbol: 'LO', length: 4, pay: 200 },
    { id: 'lo5', symbol: 'LO', length: 5, pay: 1000 },
    { id: 'cu3', symbol: 'CU', length: 3, pay: 20 },
    { id: 'cu4', symbol: 'CU', length: 4, pay: 75 },
    { id: 'cu5', symbol: 'CU', length: 5, pay: 250 },
    { id: 'cc3', symbol: 'CC', length: 3, pay: 15 },
    { id: 'cc4', symbol: 'CC', length: 4, pay: 40 },
    { id: 'cc5', symbol: 'CC', length: 5, pay: 150 },
    { id: 'aa3', symbol: 'AA', length: 3, pay: 6 },
    { id: 'aa4', symbol: 'AA', length: 4, pay: 18 },
    { id: 'aa5', symbol: 'AA', length: 5, pay: 50 },
    { id: 'kk3', symbol: 'KK', length: 3, pay: 6 },
    { id: 'kk4', symbol: 'KK', length: 4, pay: 15 },
    { id: 'kk5', symbol: 'KK', length: 5, pay: 40 },
    { id: 'qq3', symbol: 'QQ', length: 3, pay: 5 },
    { id: 'qq4', symbol: 'QQ', length: 4, pay: 12 },
    { id: 'qq5', symbol: 'QQ', length: 5, pay: 40 }
  ],
  progressive: null,
  history: 'Building bonuses took over casino floors in the 2010s: hammers fall, straw turns to '
    + 'sticks and sticks to bricks, and everyone at the machine leans in. The street feels like a '
    + 'plan coming together. It isn\'t: every lot has the same small chance on every try, whatever '
    + 'stands next to it, and a street of houses is no closer to castles than a street of huts was '
    + 'to houses. The X-ray keeps that number in view while the hammers swing.'
}
