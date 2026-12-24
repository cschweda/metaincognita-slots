import type { Histogram, SimLabResult } from '~/engine/sessions'
import { FLOOR } from '~/machines'
import { formatCents, formatPercent } from '~/utils/format'

/** What a "How do I read this?" pop-up says about one Sim Lab graph. */
export interface ChartHelp {
  /** the plain question the graph answers */
  question: string
  across: string
  up: string
  /** colours, lines and other marks, when the graph has any */
  marks?: string
  /** the same graph in this run's own numbers */
  yourRun: string
  /** the easiest way to misread it */
  mixUp: string
}
export type ChartId = 'survival' | 'ending' | 'samples' | 'drawdown'

const whole = (n: number): string => Math.round(n).toLocaleString('en-US')

/** Credits as money on the machine this run was for. */
export function runMoney(r: SimLabResult): (credits: number) => string {
  const denom = FLOOR.find(m => m.id === r.machineId)?.denominationCents ?? 1
  return credits => formatCents(Math.round(credits * denom))
}

export function chartHelp(id: ChartId, r: SimLabResult): ChartHelp {
  const money = runMoney(r)
  const start = money(r.startCredits)
  const top = (h: Histogram): string => `${money(h.binEdges.at(-1) ?? 0)} on the right.`
    + (h.beyond === undefined ? '' : ` The last bar also takes everyone above that, up to ${money(h.beyond)}.`)
  const players = `${whole(r.sessions)} pretend players`
  const bust = r.endHistogram.bustCount
  const bustShare = formatPercent(r.riskOfRuin, 1)

  switch (id) {
    case 'survival':
      return {
        question: 'If a crowd of people played this machine, how many would still be playing after each spin?',
        across: `Spins played, from the first spin on the left to spin ${whole(r.spinCap)} on the right. Read it like a clock.`,
        up: 'How much of the crowd is still playing. The top is everybody; the bottom is nobody.',
        yourRun: `${players} each started with ${start}. ${formatPercent(r.survival.at(-1)?.fraction ?? 0, 1)} of them made it to spin ${whole(r.spinCap)}. The other ${bustShare} went bust: they ran too low to pay for another spin.`,
        mixUp: 'A line that stays high does not mean people are winning. It only means they have not run out yet. Most of them can be losing slowly the whole way.'
      }
    case 'ending':
      return {
        question: 'How much money did each player walk away with?',
        across: `Money left at the end, from $0 on the left to ${top(r.endHistogram)} This is not time.`,
        up: 'How many players finished with about that much, as a share of everyone. A taller bar means more players.',
        marks: 'Pink is players who went bust. If the first bar is part gold, those players finished with very little but could still bet. The dashed gold line is the average the math predicts and the grey line is the average that happened. They usually sit almost on top of each other.',
        yourRun: `${whole(bust)} of ${players} went bust. The player in the middle of the pack left with ${money(r.medianEnd)}, and ${formatPercent(r.pctAhead, 1)} left with more than the ${start} they started with.`,
        mixUp: 'Pink on the left does not mean you went bust first and then kept playing. Every player is counted once, in one bar. The bars further right are different players, who finished with more.'
      }
    case 'samples':
      return {
        question: 'What does a visit to this machine look like, spin by spin?',
        across: `Spins played, from the first on the left to spin ${whole(r.spinCap)} on the right.`,
        up: 'Money in hand. Higher is richer.',
        marks: `Each line is one player. They all start at ${start}, the dashed line: above it they are ahead, below it they are behind. A slow slide is losing bets adding up, and a sudden jump is a good win. Pink lines went bust, and stop where the money ran out. Green lines lasted to the end.`,
        yourRun: `This graph shows ${r.sampleTrajectories.length} of the ${players}.`,
        mixUp: `Do not count the lines to judge your chances. They are a few examples of each ending. In the whole run, ${bustShare} of players went bust.`
      }
    case 'drawdown':
      return {
        question: 'How bad did the worst losing stretch get?',
        across: `The size of each player's worst slide, from $0 on the left to ${top(r.drawdownHistogram)} Further right is more painful.`,
        up: 'How many players had a worst slide of about that size, as a share of everyone. A taller bar means more players.',
        marks: 'A slide is measured from a high point down to a later low point. Say you start with $50, climb to $80, then sink to $30. Your worst slide, or "max drawdown", is $50, even though you are only $20 down overall.',
        yourRun: `The average player's worst slide was ${money(r.avgMaxDrawdown)}, after starting with ${start}.`
          + (bust > 0 ? ` Players who went bust without ever getting ahead slid by about their whole ${start}, so there can be a tall bar near that amount.` : ''),
        mixUp: 'This is not how much people lost in the end. Someone can slide a long way and win it back. A slide can also be bigger than the starting money, when a player wins first and then gives it all back.'
      }
  }
}
