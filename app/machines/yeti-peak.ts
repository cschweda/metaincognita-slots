import type { VideoMachineDef } from '../engine/types'
import { LINES25 } from '../engine/videoAwards'

const R1 = ['SK', 'AA', 'JJ', 'KK', 'AA', 'QQ', 'SK', 'KK', 'AA', 'JJ', 'KK', 'QQ', 'PE', 'CO', 'JJ', 'KK', 'CO', 'JJ', 'QQ', 'AA', 'JJ', 'KK', 'AA', 'QQ']
const R2 = ['WD', 'AA', 'QQ', 'KK', 'SK', 'SG', 'KK', 'PE', 'AA', 'CO', 'PE', 'JJ', 'KK', 'QQ', 'JJ', 'SK', 'KK', 'CO', 'JJ', 'AA', 'PE', 'CO', 'JJ', 'KK']
const R3 = ['CO', 'JJ', 'QQ', 'KK', 'JJ', 'AA', 'KK', 'SK', 'PE', 'AA', 'SK', 'QQ', 'CO', 'WD', 'AA', 'QQ', 'PE', 'JJ', 'QQ', 'AA', 'PE', 'QQ', 'SG', 'SK']
const R5 = ['AA', 'KK', 'PE', 'JJ', 'KK', 'QQ', 'JJ', 'AA', 'KK', 'CO', 'AA', 'QQ', 'PE', 'AA', 'QQ', 'SK', 'CO', 'JJ', 'WD', 'KK', 'JJ', 'QQ', 'SK', 'SG']

/**
 * Giant-symbol archetype (colossal and "mega" reels, from about 2010): now and
 * then the three middle reels join and drop one 3x3 symbol. It fills nine boxes
 * but it is one draw, and it pays only when reel 1 agrees. Three snow globes
 * start free games in which the middle reels stay joined.
 *
 * Frozen exact math: see tests/yetiPeak.test.ts.
 */
export const YETI_PEAK: VideoMachineDef = {
  id: 'yeti-peak',
  name: 'Yeti Peak',
  family: 'video',
  denominationCents: 1,
  maxCoins: 25,
  topAwardEntryId: 'pe5',
  symbols: {
    WD: { label: 'Yeti Wild', icon: 'yeti-wild' },
    PE: { label: 'Penguin', icon: 'penguin' },
    CO: { label: 'Cocoa', icon: 'cocoa' },
    SK: { label: 'Skis', icon: 'skis' },
    AA: { label: 'Ace', icon: 'ace' },
    KK: { label: 'King', icon: 'king' },
    QQ: { label: 'Queen', icon: 'queen' },
    JJ: { label: 'Jack', icon: 'jack' },
    SG: { label: 'Snow Globe', icon: 'snow-globe' }
  },
  strips: [R1, R2, R3, R2, R5],
  betMode: { kind: 'lines', lines: LINES25 },
  fixedBet: true,
  wildSymbol: 'WD',
  scatter: { symbol: 'SG', pays: { 3: 2, 4: 10 }, triggerCount: 3 },
  freeSpins: { count: 8, multiplier: 1, retrigger: false },
  holdAndSpin: null,
  giant: {
    numer: 1,
    denom: 25,
    symbols: [
      { symbol: 'WD', weight: 2 },
      { symbol: 'PE', weight: 3 },
      { symbol: 'CO', weight: 4 },
      { symbol: 'SK', weight: 5 },
      { symbol: 'AA', weight: 6 },
      { symbol: 'KK', weight: 6 },
      { symbol: 'QQ', weight: 7 },
      { symbol: 'JJ', weight: 7 }
    ]
  },
  paytable: [
    { id: 'pe3', symbol: 'PE', length: 3, pay: 30 },
    { id: 'pe4', symbol: 'PE', length: 4, pay: 120 },
    { id: 'pe5', symbol: 'PE', length: 5, pay: 500 },
    { id: 'co3', symbol: 'CO', length: 3, pay: 20 },
    { id: 'co4', symbol: 'CO', length: 4, pay: 60 },
    { id: 'co5', symbol: 'CO', length: 5, pay: 200 },
    { id: 'sk3', symbol: 'SK', length: 3, pay: 15 },
    { id: 'sk4', symbol: 'SK', length: 4, pay: 45 },
    { id: 'sk5', symbol: 'SK', length: 5, pay: 150 },
    { id: 'aa3', symbol: 'AA', length: 3, pay: 7 },
    { id: 'aa4', symbol: 'AA', length: 4, pay: 16 },
    { id: 'aa5', symbol: 'AA', length: 5, pay: 60 },
    { id: 'kk3', symbol: 'KK', length: 3, pay: 6 },
    { id: 'kk4', symbol: 'KK', length: 4, pay: 15 },
    { id: 'kk5', symbol: 'KK', length: 5, pay: 40 },
    { id: 'qq3', symbol: 'QQ', length: 3, pay: 5 },
    { id: 'qq4', symbol: 'QQ', length: 4, pay: 12 },
    { id: 'qq5', symbol: 'QQ', length: 5, pay: 30 },
    { id: 'jj3', symbol: 'JJ', length: 3, pay: 5 },
    { id: 'jj4', symbol: 'JJ', length: 4, pay: 10 },
    { id: 'jj5', symbol: 'JJ', length: 5, pay: 25 }
  ],
  progressive: null,
  history: 'Giant symbols arrived around 2010 and never left: reels lock together and one picture the '
    + 'size of nine slams down. It looks like nine lucky hits at once. It is a single draw, and it '
    + 'pays only if the first reel shows a match; when it doesn\'t, the biggest thing on the screen '
    + 'is worth nothing, and this machine tells you so.'
}
