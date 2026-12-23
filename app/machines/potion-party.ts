import type { VideoMachineDef } from '../engine/types'

const R1 = ['JJ', 'RC', 'AA', 'KK', 'QQ', 'PO', 'JJ', 'GC', 'MU', 'KK', 'AA', 'QQ', 'BK', 'JJ', 'KK', 'BC', 'AA', 'QQ', 'MU', 'JJ', 'PO', 'KK', 'BK', 'QQ']
const R2 = ['WD', 'WD', 'QQ', 'RC', 'JJ', 'KK', 'PO', 'AA', 'GC', 'MU', 'JJ', 'QQ', 'KK', 'BK', 'AA', 'BC', 'JJ', 'KK', 'MU', 'QQ', 'PO', 'AA', 'BK', 'JJ']
const R3 = ['WD', 'WD', 'AA', 'GC', 'QQ', 'JJ', 'MU', 'KK', 'BC', 'PO', 'AA', 'JJ', 'QQ', 'BK', 'KK', 'RC', 'AA', 'QQ', 'PO', 'JJ', 'MU', 'KK', 'BK', 'AA']

/**
 * Three-pot archetype (the collection-pot machines of the 2020s): a 243-ways
 * base game where red, green and blue coins drop into cauldrons. Each coin
 * has the same fixed chance to boil its pot, so the "filling" pots are only a
 * picture. Any boiling pot opens a lock-and-collect coin bonus: red doubles
 * the total, green adds a row, blue adds a try.
 *
 * Frozen exact math: see tests/potionParty.test.ts.
 */
export const POTION_PARTY: VideoMachineDef = {
  id: 'potion-party',
  name: 'Potion Party',
  family: 'video',
  denominationCents: 1,
  maxCoins: 25,
  topAwardEntryId: 'po5',
  symbols: {
    WD: { label: 'Cat Wild', icon: 'cat-wild' },
    PO: { label: 'Potion', icon: 'potion' },
    MU: { label: 'Mushroom', icon: 'mushroom' },
    BK: { label: 'Spell Book', icon: 'spell-book' },
    AA: { label: 'Ace', icon: 'ace' },
    KK: { label: 'King', icon: 'king' },
    QQ: { label: 'Queen', icon: 'queen' },
    JJ: { label: 'Jack', icon: 'jack' },
    RC: { label: 'Red Coin', icon: 'coin-red' },
    GC: { label: 'Green Coin', icon: 'coin-green' },
    BC: { label: 'Blue Coin', icon: 'coin-blue' },
    PC: { label: 'Prize Coin', icon: 'coin-prize' },
    EM: { label: 'Empty', icon: 'blank' }
  },
  strips: [R1, R2, R3, R2, R1],
  betMode: { kind: 'ways' },
  fixedBet: true,
  wildSymbol: 'WD',
  scatter: null,
  freeSpins: null,
  holdAndSpin: null,
  potBonus: {
    pots: [
      { symbol: 'RC', effect: 'double' },
      { symbol: 'GC', effect: 'row' },
      { symbol: 'BC', effect: 'try' }
    ],
    boilDenom: 200,
    startCoins: 5,
    rows: 3,
    tries: 3,
    landNumer: 1,
    landDenom: 16,
    coinValues: [
      { credits: 25, weight: 40 },
      { credits: 50, weight: 30 },
      { credits: 75, weight: 16 },
      { credits: 125, weight: 9 },
      { credits: 250, weight: 4 },
      { credits: 1000, weight: 1 }
    ],
    coinSymbol: 'PC',
    emptySymbol: 'EM'
  },
  paytable: [
    { id: 'po3', symbol: 'PO', length: 3, pay: 18 },
    { id: 'po4', symbol: 'PO', length: 4, pay: 50 },
    { id: 'po5', symbol: 'PO', length: 5, pay: 200 },
    { id: 'mu3', symbol: 'MU', length: 3, pay: 10 },
    { id: 'mu4', symbol: 'MU', length: 4, pay: 30 },
    { id: 'mu5', symbol: 'MU', length: 5, pay: 100 },
    { id: 'bk3', symbol: 'BK', length: 3, pay: 7 },
    { id: 'bk4', symbol: 'BK', length: 4, pay: 20 },
    { id: 'bk5', symbol: 'BK', length: 5, pay: 70 },
    { id: 'aa3', symbol: 'AA', length: 3, pay: 3 },
    { id: 'aa4', symbol: 'AA', length: 4, pay: 9 },
    { id: 'aa5', symbol: 'AA', length: 5, pay: 35 },
    { id: 'kk3', symbol: 'KK', length: 3, pay: 2 },
    { id: 'kk4', symbol: 'KK', length: 4, pay: 7 },
    { id: 'kk5', symbol: 'KK', length: 5, pay: 25 },
    { id: 'qq3', symbol: 'QQ', length: 3, pay: 2 },
    { id: 'qq4', symbol: 'QQ', length: 4, pay: 6 },
    { id: 'qq5', symbol: 'QQ', length: 5, pay: 20 },
    { id: 'jj3', symbol: 'JJ', length: 3, pay: 1 },
    { id: 'jj4', symbol: 'JJ', length: 4, pay: 4 },
    { id: 'jj5', symbol: 'JJ', length: 5, pay: 15 }
  ],
  progressive: null,
  history: 'The three-pot machines are among the busiest games on today\'s casino floors. Coins fly '
    + 'into pots that swell and shake as if they were about to burst. They aren\'t filling up: each '
    + 'coin has one fixed chance to set off its pot, and that chance never changes. Here it is 1 in '
    + '200 per coin, and the X-ray says so while the cauldrons bubble.'
}
