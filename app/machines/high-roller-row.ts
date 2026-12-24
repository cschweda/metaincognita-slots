import type { SymbolId, VideoMachineDef } from '../engine/types'
import { LINES25 } from '../engine/videoAwards'

const reel = (s: string): SymbolId[] => s.split(' ')

/**
 * Board-game archetype (the big-board slots of the 2010s and 2020s): a 25-line
 * base game, and dice that send you round a neon Strip. Three dice buy 5 rolls,
 * four buy 8, and doubles roll again. The two dice are fair and drawn fresh each
 * time, so a space you have missed all day is no more likely next.
 *
 * Frozen exact math: see tests/highRollerRow.test.ts.
 */
export const HIGH_ROLLER_ROW: VideoMachineDef = {
  id: 'high-roller-row',
  name: 'High Roller Row',
  family: 'video',
  denominationCents: 1,
  maxCoins: 25,
  topAwardEntryId: 'fl5',
  symbols: {
    WD: { label: 'Neon Wild', icon: 'neon-wild' },
    FL: { label: 'Flamingo', icon: 'flamingo' },
    CA: { label: 'Pink Convertible', icon: 'convertible' },
    CP: { label: 'Stack of Chips', icon: 'chips' },
    MA: { label: 'Martini', icon: 'martini' },
    AA: { label: 'Ace', icon: 'ace' },
    KK: { label: 'King', icon: 'king' },
    QQ: { label: 'Queen', icon: 'queen' },
    DI: { label: 'Lucky Dice', icon: 'dice' },
    EM: { label: 'Board', icon: 'blank' }
  },
  strips: [
    reel('FL QQ CP AA MA KK CA QQ AA MA KK CP QQ AA FL KK MA QQ CA AA CP KK QQ MA'),
    reel('DI KK CP QQ WD MA AA CA KK QQ CP AA MA FL QQ KK CA AA MA CP KK QQ AA MA'),
    reel('CA AA QQ DI KK MA CP WD QQ AA FL KK CP MA QQ WD AA KK CA QQ MA CP AA KK'),
    reel('MA QQ AA CP KK FL DI QQ CA MA AA WD KK QQ CP AA MA KK CA QQ CP AA KK MA'),
    reel('QQ KK MA AA CP WD QQ CA KK DI AA MA QQ CP FL KK AA QQ MA CA CP AA KK QQ')
  ],
  betMode: { kind: 'lines', lines: LINES25 },
  fixedBet: true,
  wildSymbol: 'WD',
  scatter: null,
  freeSpins: null,
  holdAndSpin: null,
  boardBonus: {
    symbol: 'DI',
    rolls: { 3: 5, 4: 8 },
    passCredits: 100,
    spaces: [
      { name: 'Welcome Sign', credits: 0 },
      { name: 'Lucky Motel', credits: 25 },
      { name: 'Buffet', credits: 40 },
      { name: 'Pawn Shop', credits: 25 },
      { name: 'Wedding Chapel', credits: 75 },
      { name: 'Neon Diner', credits: 50 },
      { name: 'Fountains', credits: 200 },
      { name: 'Magic Show', credits: 75 },
      { name: 'Showgirls', credits: 100 },
      { name: 'Arcade', credits: 40 },
      { name: 'Pyramid', credits: 300 },
      { name: 'Car Wash', credits: 25 },
      { name: 'Steakhouse', credits: 75 },
      { name: 'Volcano', credits: 150 },
      { name: 'Pool Party', credits: 60 },
      { name: 'Comedy Club', credits: 50 },
      { name: 'Vault', credits: 500 },
      { name: 'Limo Ride', credits: 75 },
      { name: 'Rooftop Bar', credits: 100 },
      { name: 'Penthouse', credits: 1000 }
    ],
    emptySymbol: 'EM'
  },
  paytable: [
    { id: 'fl3', symbol: 'FL', length: 3, pay: 50 },
    { id: 'fl4', symbol: 'FL', length: 4, pay: 200 },
    { id: 'fl5', symbol: 'FL', length: 5, pay: 1000 },
    { id: 'ca3', symbol: 'CA', length: 3, pay: 25 },
    { id: 'ca4', symbol: 'CA', length: 4, pay: 100 },
    { id: 'ca5', symbol: 'CA', length: 5, pay: 400 },
    { id: 'cp3', symbol: 'CP', length: 3, pay: 15 },
    { id: 'cp4', symbol: 'CP', length: 4, pay: 50 },
    { id: 'cp5', symbol: 'CP', length: 5, pay: 200 },
    { id: 'ma3', symbol: 'MA', length: 3, pay: 12 },
    { id: 'ma4', symbol: 'MA', length: 4, pay: 35 },
    { id: 'ma5', symbol: 'MA', length: 5, pay: 125 },
    { id: 'aa3', symbol: 'AA', length: 3, pay: 5 },
    { id: 'aa4', symbol: 'AA', length: 4, pay: 20 },
    { id: 'aa5', symbol: 'AA', length: 5, pay: 50 },
    { id: 'kk3', symbol: 'KK', length: 3, pay: 5 },
    { id: 'kk4', symbol: 'KK', length: 4, pay: 12 },
    { id: 'kk5', symbol: 'KK', length: 5, pay: 40 },
    { id: 'qq3', symbol: 'QQ', length: 3, pay: 5 },
    { id: 'qq4', symbol: 'QQ', length: 4, pay: 12 },
    { id: 'qq5', symbol: 'QQ', length: 5, pay: 40 }
  ],
  progressive: null,
  history: 'Board-game slots turned a bonus round into a trip: roll the dice, walk the board, collect '
    + 'what you land on. It feels like getting somewhere. The dice don\'t know where you are, though. '
    + 'A seven comes up 6 times in 36 on every throw, and the Penthouse you keep missing is never due.'
}
