// Each machine's exact figures at its full bet, kept so a page can show the whole floor at
// once: working them all out takes a browser about ten seconds. Written by pnpm floor-facts;
// tests/floorFacts.test.ts works them out again and fails if one is wrong.
export interface FloorFacts {
  rtp: number
  variance: number
  /** share of spins that pay anything */
  hits: number
}

export const FLOOR_FACTS: Readonly<Record<string, FloorFacts>> = {
  'wonder-wheel': { rtp: 0.924880132763777, variance: 38.04977476266852, hits: 0.18598894032921812 },
  'temple-of-gold': { rtp: 0.9089610606416634, variance: 6.507747013666387, hits: 0.3552570019909152 },
  'thunderhoof': { rtp: 0.9154908765668095, variance: 47.7159356387661, hits: 0.5974874614197531 },
  'high-roller-row': { rtp: 0.9105181198672609, variance: 17.301972535327682, hits: 0.645538330078125 },
  'sugar-town': { rtp: 0.9109377901711363, variance: 40.86297351315514, hits: 0.5480936937371399 },
  'yeti-peak': { rtp: 0.9110751440731051, variance: 32.18884577835567, hits: 0.5199381510416673 },
  'potion-party': { rtp: 0.9116578295615426, variance: 19.612125290264203, hits: 0.5230886108461238 },
  'canal-royale': { rtp: 0.9245594239529268, variance: 8.792462952077198, hits: 0.5553430627893519 },
  'dragons-hoard': { rtp: 0.9399503968253968, variance: 10.696425651436769, hits: 0.5355337637442129 },
  'thunder-vault': { rtp: 0.9029475348716722, variance: 29.25996153806948, hits: 0.41289906442901236 },
  'ruby-of-gargoyle': { rtp: 0.900802220736255, variance: 34.479037403702755, hits: 0.41289906442901236 },
  'diamond-doubler': { rtp: 0.9474424511316872, variance: 70.93849659894722, hits: 0.14667459705075445 },
  'sevens-ablaze': { rtp: 0.9448811514060357, variance: 102.4254357422622, hits: 0.15719307270233196 },
  'series-e-3line': { rtp: 0.89035072740933, variance: 14.40147295170299, hits: 0.3396887864713662 },
  'series-e-multiplier': { rtp: 0.891264, variance: 187.156624482304, hits: 0.14255872 },
  'big-lulu': { rtp: 0.861671328125, variance: 76.2175759597873, hits: 0.197125 },
  'stock-rush': { rtp: 0.9150131165863137, variance: 79.37037871179804, hits: 0.21234130859375 }
}
