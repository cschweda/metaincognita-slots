import type { SymbolId, VideoMachineDef } from '../engine/types'

const reel = (s: string): SymbolId[] => s.split(' ')

/**
 * Stampede archetype (the 1,024-ways buffalo games of the late 2000s on): four
 * rows on five reels, bison in herds down every strip, and free games where each
 * sunset wild carries x2 or x3. Wilds on different reels multiply each other, so
 * three of them reach x27.
 *
 * Frozen exact math: see tests/thunderhoof.test.ts.
 */
export const THUNDERHOOF: VideoMachineDef = {
  id: 'thunderhoof',
  name: 'Thunderhoof',
  family: 'video',
  denominationCents: 1,
  maxCoins: 40,
  topAwardEntryId: 'bi5',
  symbols: {
    WD: { label: 'Sunset Wild', icon: 'sunset' },
    W2: { label: 'Sunset Wild ×2', icon: 'sunset' },
    W3: { label: 'Sunset Wild ×3', icon: 'sunset' },
    SC: { label: 'Lightning Horseshoe', icon: 'lucky-shoe' },
    BI: { label: 'Bison', icon: 'bison' },
    EA: { label: 'Eagle', icon: 'eagle' },
    WO: { label: 'Wolf', icon: 'wolf' },
    HO: { label: 'Mustang', icon: 'mustang' },
    AA: { label: 'Ace', icon: 'ace' },
    KK: { label: 'King', icon: 'king' },
    QQ: { label: 'Queen', icon: 'queen' },
    JJ: { label: 'Jack', icon: 'jack' },
    TT: { label: 'Ten', icon: 'ten' }
  },
  strips: [
    reel('BI BI BI BI QQ EA JJ TT SC AA WO QQ HO TT KK QQ AA EA JJ TT WO KK HO JJ'),
    reel('BI BI BI AA JJ WD TT HO KK EA AA TT SC WO QQ KK HO JJ QQ EA AA KK TT WO'),
    reel('BI BI BI KK QQ EA AA TT WD WO KK QQ HO AA JJ TT KK EA JJ HO AA QQ TT WO'),
    reel('BI BI BI QQ AA WO TT KK SC HO QQ EA JJ AA WD KK TT QQ WO AA HO JJ KK EA'),
    reel('BI BI BI BI JJ KK WO AA QQ SC HO TT EA KK AA QQ JJ TT WO KK HO JJ EA TT')
  ],
  betMode: { kind: 'ways' },
  rows: 4,
  fixedBet: true,
  wildSymbol: 'WD',
  scatter: { symbol: 'SC', pays: { 3: 2, 4: 10 }, triggerCount: 3 },
  freeSpins: {
    count: 8,
    multiplier: 1,
    retrigger: true,
    wildMults: [{ symbol: 'W2', mult: 2, weight: 3 }, { symbol: 'W3', mult: 3, weight: 1 }]
  },
  holdAndSpin: null,
  paytable: [
    { id: 'bi3', symbol: 'BI', length: 3, pay: 12 },
    { id: 'bi4', symbol: 'BI', length: 4, pay: 25 },
    { id: 'bi5', symbol: 'BI', length: 5, pay: 70 },
    { id: 'ea3', symbol: 'EA', length: 3, pay: 10 },
    { id: 'ea4', symbol: 'EA', length: 4, pay: 22 },
    { id: 'ea5', symbol: 'EA', length: 5, pay: 55 },
    { id: 'wo3', symbol: 'WO', length: 3, pay: 8 },
    { id: 'wo4', symbol: 'WO', length: 4, pay: 20 },
    { id: 'wo5', symbol: 'WO', length: 5, pay: 50 },
    { id: 'ho3', symbol: 'HO', length: 3, pay: 6 },
    { id: 'ho4', symbol: 'HO', length: 4, pay: 16 },
    { id: 'ho5', symbol: 'HO', length: 5, pay: 45 },
    { id: 'aa3', symbol: 'AA', length: 3, pay: 4 },
    { id: 'aa4', symbol: 'AA', length: 4, pay: 9 },
    { id: 'aa5', symbol: 'AA', length: 5, pay: 25 },
    { id: 'kk3', symbol: 'KK', length: 3, pay: 3 },
    { id: 'kk4', symbol: 'KK', length: 4, pay: 8 },
    { id: 'kk5', symbol: 'KK', length: 5, pay: 20 },
    { id: 'qq3', symbol: 'QQ', length: 3, pay: 3 },
    { id: 'qq4', symbol: 'QQ', length: 4, pay: 6 },
    { id: 'qq5', symbol: 'QQ', length: 5, pay: 16 },
    { id: 'jj3', symbol: 'JJ', length: 3, pay: 2 },
    { id: 'jj4', symbol: 'JJ', length: 4, pay: 5 },
    { id: 'jj5', symbol: 'JJ', length: 5, pay: 14 },
    { id: 'tt3', symbol: 'TT', length: 3, pay: 2 },
    { id: 'tt4', symbol: 'TT', length: 4, pay: 5 },
    { id: 'tt5', symbol: 'TT', length: 5, pay: 12 }
  ],
  progressive: null,
  history: 'Herd games filled whole reels with one animal and let wilds multiply each other. '
    + 'The biggest win on the glass needs a full herd and every wild at its best, in the same free '
    + 'game. Each piece is common enough to see often. All of them together is what almost never happens.'
}
