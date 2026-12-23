// app/components/floor/featuredCopy.ts
// Per-machine copy for the FEATURED headliner card. The spotlight REVOLVES by
// curation: point machines/index.ts FEATURED_ID at any id here (one line) —
// past headliners keep their entry so they can return.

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
  }
}
