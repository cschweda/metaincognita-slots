// The Learn rack: what each pamphlet asks, and what its cover looks like.
export interface Pamphlet {
  to: string
  question: string
  /** the machine whose star is on the cover */
  art: string
  paper: string
  ink: string
}

const DARK = '#33130a'
const WHITE = '#ffffff'

export const SHELVES: readonly { name: string, pamphlets: readonly Pamphlet[] }[] = [
  {
    name: 'Start here',
    pamphlets: [
      { to: '/learn/house-edge', question: 'How much does the casino keep?', art: 'dragons-hoard', paper: '#ffc93c', ink: DARK },
      { to: '/learn/myths', question: 'Is a machine ever due to pay?', art: 'sevens-ablaze', paper: '#1d4f91', ink: WHITE },
      { to: '/learn/ldw-near-miss', question: 'Did I win, or just hear bells?', art: 'diamond-doubler', paper: '#f2857d', ink: DARK },
      { to: '/learn/glossary', question: 'What do all these words mean?', art: 'wonder-wheel', paper: '#4a2464', ink: WHITE }
    ]
  },
  {
    name: 'Tricks of the trade',
    pamphlets: [
      { to: '/learn/telnaes-reels', question: 'Why do I keep almost winning?', art: 'series-e-3line', paper: '#1f7a6d', ink: WHITE },
      { to: '/learn/psychology', question: 'Why is it so hard to stop?', art: 'potion-party', paper: '#ffe3a1', ink: DARK },
      { to: '/learn/up-to', question: 'What does “up to ×27” mean?', art: 'thunderhoof', paper: '#a8321f', ink: WHITE },
      { to: '/learn/volatility', question: 'Why do some machines go quiet for so long?', art: 'yeti-peak', paper: '#9ad0e0', ink: '#10273a' },
      { to: '/learn/big-jackpot', question: 'Could I ever win the million?', art: 'big-lulu', paper: '#23366e', ink: WHITE }
    ]
  },
  {
    name: 'How the bonuses work',
    pamphlets: [
      { to: '/learn/hold-and-spin', question: 'How often does the whole board fill?', art: 'thunder-vault', paper: '#f09a3e', ink: DARK },
      { to: '/learn/cascade-tumble', question: 'What happens when symbols fall?', art: 'temple-of-gold', paper: '#0f5c50', ink: WHITE },
      { to: '/learn/dice', question: 'Do dice remember?', art: 'high-roller-row', paper: '#f7b6cf', ink: '#3a0a2a' },
      { to: '/learn/pachislo', question: 'Am I really stopping the reels?', art: 'stock-rush', paper: '#fff6e0', ink: DARK },
      { to: '/learn/gargoyles-eye', question: 'What is a ×3 gem worth?', art: 'ruby-of-gargoyle', paper: '#7c1f3f', ink: WHITE }
    ]
  }
]

export const PAMPHLETS: readonly Pamphlet[] = SHELVES.flatMap(s => s.pamphlets)
