// app/components/floor/featuredCopy.ts
// Per-machine copy for the FEATURED headliner card. Every machine listed here
// takes its turn (utils/featured.ts), so list modern machines only.

export interface FeaturedCopy {
  /** marquee title (the card renders it in the big bulb type) */
  title: string
  tagline: string
  facts: readonly string[]
  playLabel: string
  meta: string
}

export const FEATURED_COPY: Record<string, FeaturedCopy> = {
  'wonder-wheel': {
    title: 'WONDER WHEEL',
    tagline: 'The 1996 floor legend reborn: a giant prize wheel, with every wedge weight there for you to see.',
    facts: [
      'The big wheel is only in play when you bet all 3 coins',
      'Its wedges look equal, but they aren\'t: the X-ray shows the real odds',
      'Top prize, 2,500 credits: 1 spin in 55,872',
      'Pays back 92.49% over time at 3 coins, only 70.53% below that'
    ],
    playLabel: 'Play Wonder Wheel',
    meta: '$0.25/credit'
  },
  'temple-of-gold': {
    title: 'TEMPLE OF GOLD',
    tagline: 'A gaudy Aztec cascade — and the floor\'s honest, free-play trainer. Watch how the machine really works, loss-free.',
    facts: [
      'Tumbling reels — wins cascade, the multiplier climbs',
      'FREE PLAY — spin forever, lose nothing',
      'A trick-exposer X-rays every single spin',
      'Honest ledger · ~91% RTP shown, taken from no one'
    ],
    playLabel: 'Play Temple of Gold',
    meta: '$0.01/credit · free play · the honest machine'
  },
  'thunderhoof': {
    title: 'THUNDERHOOF',
    tagline: 'A herd of bison thunders across the prairie at sundown, four rows tall, with a storm right behind it.',
    facts: [
      'Four rows on five reels: 1,024 ways to win',
      'Three horseshoes start 8 free games: about 1 spin in 62',
      'Free game wilds multiply each other, up to ×27: 1 free game in 13,824',
      'Pays back 91.55% over time'
    ],
    playLabel: 'Play Thunderhoof',
    meta: '40¢ a spin'
  },
  'high-roller-row': {
    title: 'HIGH ROLLER ROW',
    tagline: 'Roll the dice, hop in a pink convertible, and drive a neon Strip from the Lucky Motel to the Penthouse.',
    facts: [
      'Three dice start the board bonus: about 1 spin in 141',
      'You get 5 rolls, and doubles roll again',
      'The dice are fair, and they remember nothing',
      'Pays back 91.05% over time'
    ],
    playLabel: 'Play High Roller Row',
    meta: '25¢ a spin'
  },
  'sugar-town': {
    title: 'SUGAR TOWN',
    tagline: 'Hammers fall, and a gingerbread street goes up lot by lot, from huts to candy castles.',
    facts: [
      'Six hammers start the building bonus: about 1 spin in 123',
      'Every lot has the same small chance on every try, whatever is next door',
      'The X-ray keeps the real odds in view while you build',
      'Pays back 91.09% over time'
    ],
    playLabel: 'Play Sugar Town',
    meta: '25¢ a spin'
  },
  'yeti-peak': {
    title: 'YETI PEAK',
    tagline: 'Three reels freeze together, and one picture the size of nine comes slamming down.',
    facts: [
      'Three snow globes start 8 free games: about 1 spin in 147',
      'The middle reels stay joined for every one of them',
      'A giant pays only when the first reel matches it',
      'Pays back 91.11% over time'
    ],
    playLabel: 'Play Yeti Peak',
    meta: '25¢ a spin'
  },
  'potion-party': {
    title: 'POTION PARTY',
    tagline: 'Coins splash into three bubbling cauldrons, and any one of them could boil over.',
    facts: [
      'A cauldron boils over about 1 spin in 107',
      'Red doubles the bonus, green adds a row, blue adds a try',
      'The pots look fuller and fuller, but the odds never change',
      'Pays back 91.17% over time'
    ],
    playLabel: 'Play Potion Party',
    meta: '25¢ a spin'
  },
  'canal-royale': {
    title: 'CANAL ROYALE',
    tagline: 'Masks, gondolas and moonlight on the water: a night in Venice on 25 lines.',
    facts: [
      'Three gondolas start 10 free spins: about 1 spin in 141',
      'Every free-spin win pays double',
      'The masks and lions pay the most: look for them from the left',
      'Pays back 92.46% over time'
    ],
    playLabel: 'Play Canal Royale',
    meta: '1¢ a line, up to 25 lines'
  },
  'dragons-hoard': {
    title: 'DRAGON\'S HOARD',
    tagline: 'No lines at all: 243 ways to win, and a dragon asleep on a mountain of gold.',
    facts: [
      'Matching symbols on neighboring reels pay wherever they land',
      'Three gold ingots start 8 free spins: about 1 spin in 141',
      'Free spins can win more free spins',
      'Pays back 94.00% over time, the best of the modern machines'
    ],
    playLabel: 'Play Dragon\'s Hoard',
    meta: '25¢ a spin'
  },
  'thunder-vault': {
    title: 'THUNDER VAULT',
    tagline: 'Storm orbs lock where they land, and the vault shakes harder with every one.',
    facts: [
      'Six orbs start the bonus: about 1 spin in 123',
      'Every new orb puts you back to three tries',
      'Fill all 15 spaces for the Grand: about 1 spin in 5,138',
      'Pays back 90.29% with the jackpot at its starting value'
    ],
    playLabel: 'Play Thunder Vault',
    meta: '25¢ a spin'
  },
  'ruby-of-gargoyle': {
    title: 'RUBY OF GARGOYLE',
    tagline: 'Stone gargoyles guard a cathedral full of rubies, and one glowing eye multiplies them.',
    facts: [
      'Six rubies start the bonus: about 1 spin in 123',
      'The Gargoyle\'s Eye multiplies everything you collect',
      'Fill all 15 perches for the Grand: about 1 spin in 5,138',
      'Pays back 90.08% with the jackpot at its starting value'
    ],
    playLabel: 'Play Ruby of Gargoyle',
    meta: '25¢ a spin'
  }
}
