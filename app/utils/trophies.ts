// app/utils/trophies.ts
// The trophies. Every one is for trying or learning something: none needs a bigger
// bet, a long session or a big win, because those would teach people to chase.
import { FLOOR } from '~/machines'
import { eraOf } from '~/utils/era'

export type Tier = 'bronze' | 'silver' | 'gold' | 'platinum'
export interface Trophy { id: string, name: string, how: string, tier: Tier }

export const TROPHIES: readonly Trophy[] = [
  { id: 'tour', name: 'Shown Around', how: 'Finish Lulu\'s tour', tier: 'bronze' },
  { id: 'first-pull', name: 'First Pull', how: 'Spin any machine', tier: 'bronze' },
  { id: 'xray', name: 'X-Ray Eyes', how: 'Open an X-ray', tier: 'bronze' },
  { id: 'par', name: 'Fine Print', how: 'Read a PAR sheet, the maker\'s own math', tier: 'bronze' },
  { id: 'story', name: 'Story Time', how: 'Read the story behind a machine', tier: 'bronze' },
  { id: 'lesson', name: 'Night School', how: 'Read a lesson to the end', tier: 'bronze' },
  { id: 'guess', name: 'Take a Guess', how: 'Guess what a machine pays back', tier: 'bronze' },
  { id: 'beads', name: 'Behind the Beads', how: 'Find the back room', tier: 'bronze' },
  { id: 'night-owl', name: 'Night Owl', how: 'Finish a night out, win or lose', tier: 'silver' },
  { id: 'short-pay', name: 'Not Really a Win', how: 'Get a “win” that paid less than your bet', tier: 'silver' },
  { id: 'eras', name: 'Time Traveler', how: 'Play a vintage, a classic and a modern machine', tier: 'silver' },
  { id: 'lulu', name: 'Lulu\'s Guest', how: 'Pull Big Lulu\'s handle', tier: 'silver' },
  { id: 'lab', name: 'Head Count', how: 'Send a crowd to a machine in the count room', tier: 'silver' },
  { id: 'compare', name: 'Side by Side', how: 'Compare two machines in the count room', tier: 'silver' },
  { id: 'passport', name: 'Full Passport', how: `Play all ${FLOOR.length} machines`, tier: 'gold' },
  { id: 'answers', name: 'Seen Them All', how: `See the payback answer on all ${FLOOR.length} machines, guessed or not`, tier: 'gold' },
  { id: 'professor', name: 'Professor', how: 'Read every lesson to the end', tier: 'gold' },
  { id: 'legend', name: 'Floor Legend', how: 'Earn every other trophy', tier: 'platinum' }
]

/** The pages that count as lessons. The glossary is for looking things up. */
export const LESSONS: readonly string[] = [
  'house-edge', 'telnaes-reels', 'hold-and-spin', 'gargoyles-eye', 'cascade-tumble', 'pachislo', 'ldw-near-miss',
  'myths', 'psychology', 'volatility', 'big-jackpot', 'dice', 'up-to'
].map(p => `/learn/${p}`)

/** Per machine: your guess and the real payback, both per $100 bet; null if you saw the answer first. */
export type Answers = Record<string, { guess: number, real: number } | null>

/** The lowest and highest payback you can guess, per $100 bet. */
export const GUESS_MIN = 50
export const GUESS_MAX = 125

/** The trophies that follow from what's stamped, read and answered. */
export function followsFrom(stamps: readonly string[], lessons: readonly string[], earned: readonly string[], answers: Answers = {}): string[] {
  const out: string[] = []
  if (stamps.length > 0) out.push('first-pull')
  if (stamps.includes('big-lulu')) out.push('lulu')
  if (new Set(stamps.map(eraOf)).size === 3) out.push('eras')
  if (FLOOR.every(d => stamps.includes(d.id))) out.push('passport')
  if (lessons.length > 0) out.push('lesson')
  if (LESSONS.every(l => lessons.includes(l))) out.push('professor')
  if (Object.values(answers).some(a => a !== null)) out.push('guess')
  if (FLOOR.every(d => answers[d.id] !== undefined)) out.push('answers')
  const all = new Set([...earned, ...out])
  if (TROPHIES.every(t => t.id === 'legend' || all.has(t.id))) out.push('legend')
  return out
}
