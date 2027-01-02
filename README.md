<p align="center">
  <img src="public/og-image.png" alt="Slots Simulator: a neon casino floor with five of its machines. All the math the casino hides." width="800">
</p>

# Metaincognita Slots

![version](https://img.shields.io/badge/version-0.37.0-d4a847)
![tests](https://img.shields.io/badge/tests-1323%20passing-16a34a)
[![ci](https://github.com/cschweda/metaincognita-slots/actions/workflows/ci.yml/badge.svg)](https://github.com/cschweda/metaincognita-slots/actions/workflows/ci.yml)
![nuxt 4](https://img.shields.io/badge/nuxt-4-00dc82)
![typescript strict](https://img.shields.io/badge/typescript-strict-3178c6)
![WCAG 2.1 AA](https://img.shields.io/badge/WCAG-2.1%20AA-1f6feb)

An educational slot machine simulator — part of the
[Metaincognita](https://metaincognita.com) casino family (blackjack, hold'em,
craps, roulette, video poker, pachinko, flameout and the PAO speed trainer). Play authentic
machine archetypes, then see exactly what the casino never shows you: the
reel strips, the Telnaes virtual-reel weights, the near misses,
and the precise mathematics of the house edge.

**Status: v0.37.0.** Seventeen machines, X-ray mode, PAR sheets (each machine's
internal math card: pays, odds, reel maps), session history, a
count room that sends 1,000 pretend people to a machine, and a rack of fourteen
pamphlets on what the floor never tells you.

The machines are getting looks to match their era, one at a time: modern ones
look like today's bright video slots, vintage ones look faded and scratched.

- **0.37.0** adds **honest suspense**: the last reel takes longer only when it can still win something
  big, and the X-ray says how many of its stops would have.
- **0.36.0** turns the lessons into a **rack of casino pamphlets**, each answering a plain question,
  and the Sim Lab into **the count room**, where you watch what happens to 1,000 people.
- **0.35.0** adds **quick stop**: press Spin again and the reels land at once.
- **0.34.0** lets you **see the bonus** for free on ten machines, and starts the front page
  with the machines and what a spin really costs. It also keeps a **night out** apart from your usual money, so neither can lose the
  other, and says so plainly when your money runs out.
- **0.33.0** keeps **every postcard**, with a copy you can save and load, and makes the
  passport a way in: click a circle and you're at that machine.
- **0.32.0** gives a night out a **goal**, with the odds of making it, and of going
  broke trying, on every machine.
- **0.31.0** opens the **back room**, where the vintage machines now live, and adds a
  **night out**: $200, four hours, and a postcard of how it went.
- **0.30.0** lets you **spin your trophies** and **flip your passport
  stamps**: click one to see its back.
- **0.29.0** adds **automatic spinning with a cost meter**, and a game where you **guess what
  a machine pays back**.
- **0.28.0** prints a **cash-out ticket** when you leave a machine, gives newcomers a
  **two-minute tour** with Lulu, and adds a **passport and fourteen trophies**.
- **0.27.1** makes the two 1979 Ballys **sound their age**, each in its own way, and gives five
  modern machines reel sounds to match their themes. Sugar Town and High Roller Row now say
  what starts their bonus.
- **0.27.0** compares **two machines on the same money** in the Sim Lab, and adds three
  lessons: the million-dollar jackpot, dice that have no memory, and what "up to ×27" means.
  The Lab's graphs have real scales, and you can point at them to read any value.
- **0.26.0** adds **Big Lulu**, a $10 giant with a $1,000,000 prize; **High Roller
  Row**, where dice send you round a neon Strip; **Thunderhoof**, 1,024 ways and wilds
  that multiply each other; a Story button on every machine; and
  a way to start over with a copy of the old session.
- **0.24.0** added two new machines: **Sugar Town**, where hammers turn huts into
  houses and houses into castles, and **Yeti Peak**, where three reels join and
  drop one giant symbol.
- **0.23.0** gave Diamond Doubler, Sevens Ablaze and Stock Rush cabinets of their
  own, so every machine now has one, and made every win pour out in coins.
- **0.22.0** added a new machine, **Potion Party**; turned the two 1979 Ballys
  into real old-school cabinets, handle and all, in front of photographs of 1972
  Las Vegas; made every machine **loud**, in the middle of a casino crowd; and
  put the **X-ray** in an overlay.
- **0.21.0** gave **Temple of Gold** its jungle temple, and corrected what a
  review of all the math found.
- **0.20.0** gave **Ruby of Gargoyle** its gothic cathedral.
- **0.19.0** turned the start page into a **casino floor**, and gave **Canal
  Royale** (Venice on carnival night) and **Thunder Vault** (a bank in a
  thunderstorm) full cabinets.
- **0.18.0** did the same for **Dragon's Hoard** and **Wonder Wheel**.

Older releases are in the [changelog](CHANGELOG.md).

> **★ Featured (revolving): Wonder Wheel** — the Wheel-of-Fortune 1996
> archetype: a 3-reel Telnaes stepper whose reel-3 WHEEL symbol, at MAX COINS
> only, arms a giant 24-wedge topper. The wedges are **drawn equal-sized and
> weighted unequal** — the visual share is 1-in-24 each, the true odds are the
> published integer weights (MEGA 2,500 credits at 1-in-55,872 spins) — and
> unlike any real cabinet, the X-ray prints the whole weight table. RTP
> 92.4880% at max coins; 70.5271% below it (the authentic gating, with the
> per-coin cliff on the PAR sheet).
>
> **The Featured spot** changes on every page load and every new session. The eleven
> modern machines take turns (`utils/featured.ts`, with words in `featuredCopy.ts`).
>
> **The free-play trainer: Temple of Gold** — the gaudy Aztec cascade is the one
> machine you cannot lose money on: it runs the real exact math but never debits
> a balance, with an honest House Ledger and a per-spin trick-exposer. It rides
> the grid like any other machine and you can walk up to it off a cold floor,
> no bankroll required. The spectacle and the lesson, loss-free.

> **Parked (two from-scratch experiments):** *Flameout 21* (a blackjack-meets-crash
> game) and *Stop & Lock 777* (a stop-the-reels hold-and-spin cash-collect) were each
> built, exact-RTP-verified, and then pulled from the floor — neither felt *fun* enough
> as a slot at a real house edge. That's the honest, recurring lesson: inventing a
> genuinely fun *new* slot is hard when the math must favor the house (a cashable crash
> can't pay off its risk; a sound stop-and-collect still didn't feel sticky). Both are
> kept — resolvable, tested, off the floor — with their code and specs preserved (a Stop
> & Lock spins-economy redesign on `lock-reel-kitsch`, a Flameout crash rework on
> `flameout-21-parked`).

## What it looks like

<img src="docs/screenshots/casino-floor.webp" alt="The casino floor: lit cabinets for Temple of Gold, Sugar Town, Yeti Peak, Potion Party, Canal Royale and Dragon's Hoard">

<table>
<tr>
<td width="50%"><img src="docs/screenshots/sugar-town.webp" alt="Sugar Town: hammers turn huts into houses, and houses into castles"><br><b>Sugar Town</b>: hammers turn huts into houses, and houses into castles</td>
<td width="50%"><img src="docs/screenshots/yeti-peak.webp" alt="Yeti Peak: one giant symbol fills the three middle reels"><br><b>Yeti Peak</b>: a giant is one draw, and pays only if reel 1 matches</td>
</tr>
<tr>
<td width="50%"><img src="docs/screenshots/dragons-hoard.webp" alt="Dragon's Hoard: a dragon circles the reels, 243 ways to win"><br><b>Dragon's Hoard</b>: a dragon circles the reels, 243 ways to win</td>
<td width="50%"><img src="docs/screenshots/wonder-wheel.webp" alt="Wonder Wheel: the big wheel, with its real odds in print"><br><b>Wonder Wheel</b>: the big wheel, with its real odds in print</td>
</tr>
<tr>
<td width="50%"><img src="docs/screenshots/canal-royale.webp" alt="Canal Royale: Venice on carnival night"><br><b>Canal Royale</b>: Venice on carnival night</td>
<td width="50%"><img src="docs/screenshots/thunder-vault.webp" alt="Thunder Vault: the bonus: orbs lock where they land"><br><b>Thunder Vault</b>: the bonus: orbs lock where they land</td>
</tr>
<tr>
<td width="50%"><img src="docs/screenshots/ruby-of-gargoyle.webp" alt="Ruby of Gargoyle: Eye gems multiply everything you lock"><br><b>Ruby of Gargoyle</b>: Eye gems multiply everything you lock</td>
<td width="50%"><img src="docs/screenshots/temple-of-gold.webp" alt="Temple of Gold: How this pays, shown on the board"><br><b>Temple of Gold</b>: How this pays, shown on the board</td>
</tr>
<tr>
<td width="50%"><img src="docs/screenshots/potion-party.webp" alt="Potion Party: any coin can boil its cauldron over"><br><b>Potion Party</b>: any coin can boil its cauldron over</td>
<td width="50%"><img src="docs/screenshots/series-e-3line.webp" alt="Series E 3-Line: a 1979 Bally, in front of 1972 Las Vegas"><br><b>Series E 3-Line</b>: a 1979 Bally, in front of 1972 Las Vegas</td>
</tr>
<tr>
<td width="50%"><img src="docs/screenshots/sevens-ablaze.webp" alt="Sevens Ablaze: a wall of fire behind three reels"><br><b>Sevens Ablaze</b>: the jackpot needs both coins, and says so</td>
<td width="50%"><img src="docs/screenshots/stock-rush.webp" alt="Stock Rush: a Tokyo parlor at night, with a stop button for each reel"><br><b>Stock Rush</b>: stop each reel yourself</td>
</tr>
<tr>
<td width="50%"><img src="docs/screenshots/thunderhoof.webp" alt="Thunderhoof: four rows of prairie animals at sundown, with a bison on each side"><br><b>Thunderhoof</b>: ×27 is real, and 1 free game in 13,824</td>
<td width="50%"><img src="docs/screenshots/high-roller-row.webp" alt="High Roller Row: a pink convertible drives round a board of neon spaces, two dice in the middle"><br><b>High Roller Row</b>: two fair dice, and they remember nothing</td>
</tr>
<tr>
<td colspan="2"><img src="docs/screenshots/big-lulu.webp" alt="Big Lulu: a giant eight-reel machine under a circus tent, with a million dollars on the counter in her crown"><br><b>Big Lulu</b>: $10 a pull for $1,000,000, at 1 in 25.6 billion</td>
</tr>
</table>

### The pamphlet rack

Each lesson answers the question on its cover in everyday words, and keeps the casino's own
terms in a fold at the end:

<img src="docs/screenshots/pamphlets.webp" alt="A wooden rack of colorful casino pamphlets with questions on their covers: How much does the casino keep? Is a machine ever due to pay? Did I win, or just hear bells?">

### The count room

The same $50 on two machines, up to 500 spins each, 1,000 pretend people apiece:

<img src="docs/screenshots/count-room.webp" alt="The count room: two crowds of 1,000 little people, colored by whether they ran out of money, left with less or left with more, on Wonder Wheel and Sugar Town">

### The back room and a night out

<img src="docs/screenshots/back-room.webp" alt="The back room: Big Lulu between two 1979 Ballys, under a neon sign, eight photographs of 1972 Las Vegas, a broken keno board and an old buffet sign">

A night out starts with $200 and a goal: go home with $220, $250 or $300. Before you walk in
you see how many people in 100 make it on each machine, and how many go broke trying. It ends
at midnight, or when the money's gone.

<img src="docs/screenshots/night-goal.webp" alt="The invitation to a night out: $200, a choice of three goals or none, and a table of how many people in 100 make the goal and how many go broke on each machine">

Then you get a postcard:

<img src="docs/screenshots/postcard.webp" alt="A postcard, Greetings from Metaincognita Casino: what the night cost, the best moment, and a bar chart of how 1,000 other people did with the same bets">

### The ticket, the passport and the trophies

Leave a machine after ten spins or more and it prints how you really did. Vintage
machines print on old paper:

<img src="docs/screenshots/ticket.webp" alt="A stained paper ticket from Series E 3-Line: ahead $15 after 10 spins, with 3 spins that paid the bet or more, 3 that paid less, and 4 that paid nothing">

Every machine stamps your passport, and trophies reward trying and learning things:

<img src="docs/screenshots/passport.webp" alt="The passport page: 5 of 17 machines stamped, and a shelf of bronze, silver, gold and platinum trophies">

Click a trophy and it spins one way to show its engraved back, then the other way
home. Point at a stamp and it turns over to show the machine's era; click it, or an empty
circle, and you're at that machine.

Every night out leaves a postcard, and all of them are kept, with a running total. To start
again from nothing you have to type *clear all postcards*. They live in your browser, so
*Save a copy* and *Load a copy* move them between devices, and the page warns you if the
browser's storage is running out.

### The cost meter and the guessing game

Let a machine spin by itself, 50 spins at most, and a taxi meter shows what the ride costs:

<img src="docs/screenshots/cost-meter.webp" alt="Thunderhoof spinning by itself, with a meter below it: bet $1.60, paid back $0.10, down $1.50, the average cost of that much play, the cost per hour, and a Stop button">

After 25 spins, guess how much of every $100 the machine gives back. Then see why nobody
could tell from playing:

<img src="docs/screenshots/guess-payback.webp" alt="The answer card for Diamond Doubler: really $94.74, guessed $88, and 33 spins that gave back $239, above a bar chart of what 100 short visits got back">

### Credits for the pictures

All the art is original and drawn in code, except the photographs behind the two
1979 Ballys: public-domain pictures of Las Vegas in May 1972 by Charles O'Rear,
from the U.S. National Archives ([credits](public/photos/CREDITS.md)).

## Playing it

```bash
pnpm install
pnpm dev        # open http://localhost:3000
```

1. **Floor** — a neon casino where every machine is a lit cabinet showing its
   own world. The Featured headliner is at the top; the rest are grouped by look:
   the bright lights (modern video slots), and classics with a shine. The
   three from the 1970s are behind a bead curtain, in the **back room**. Turn on **X-ray** during a session to see each machine's exact RTP, hit
   frequency, volatility and top-award odds. Dial a bankroll and
   walking into a betting cabinet opens the session on entry; Temple of Gold,
   the free-play trainer, needs no bankroll at all. New here? **Start here** has Lulu
   show you round one machine in about two minutes.
2. **Machine** — spin, adjust your bet and watch the reels. Every machine
   has a full cabinet with its own scene, and a **How this pays** button that shows
   the rules on the reels.
   Turn your speakers down first: every machine has its own music, reel noise and
   coins, and there is a casino crowd around you. Two big switches turn either one
   off. Hit **X-ray** to see, over the machine, how the last spin was decided: the
   random numbers behind it, near misses, what the machine pays back in the long
   run, and how your session compares.
   Hit **Story** for the real machines behind each game and a short history of slots.
   **Start over**, on every page, clears everything for a new session, and offers a
   spreadsheet copy of the old one first.
   Hit **Stats** for every spin so far: what hit, the bet, what it paid, and what
   you won or lost.
3. **PAR sheet** — click the spreadsheet icon for the full pay-table with
   the exact-math derivation: enumerated cycle counts, hit frequency (how
   often *any* win lands), and variance.
4. **Pachislo keys** — on Stock Rush press **1/2/3** to stop reels manually, or the
   space bar to start and then stop them one by one;
   the slip (≤ 4 stops) is visible in X-ray.
5. **The count room** — fill in one sentence (how many people, which machine, how much money,
   how many spins) and see them as a crowd: who ran out of money, who left with less, who left
   with more. Pick a second machine to see the same money on both. It runs in a Web Worker, so
   the page stays quick. A fold underneath has the charts and the math: who is still playing
   after each spin, what people left with, the worst losing stretch, and what the math expected
   beside what happened. Every graph has a "How do I read this?" button that explains it using
   your own run's numbers.
6. **History** — every game logged in plain English: machine names, awards
   like "5× Winged Lion" instead of paytable ids, and a takeaway line
   comparing what your wagering *should* have cost at the machines' exact
   edges against what it actually did (the export log keeps raw ids).
7. **Learn** — fourteen explainer pages: house edge (live floor-wide table),
   Telnaes virtual-reel mechanics, hold-and-spin as an absorbing Markov chain,
   the Gargoyle's Eye additive multiplier, cascade/tumble math (Temple of
   Gold's branching process), the pachislo flag lottery + operator key
   (exact RTP at all six settings), losses-disguised-as-wins and
   near misses (a 10,000-spin experiment run live in your browser), slot
   **myths** — due jackpots, hot and cold streaks — refuted by a 250,000-spin
   seeded experiment with streak-conditioned hit rates, the **psychology of
   the floor** (LDW parties, variable-ratio reinforcement, credits-not-dollars,
   the illusion of control — each demonstrated on this app's own machinery),
   **volatility** (same edge, different ride: live sd/coin and N₀ for the whole
   floor, ranked by wildness), what a **1 in 25.6 billion** jackpot is worth, why
   **dice have no memory** (200,000 throws of High Roller Row's own pair), how to
   read **"up to ×27"**, and a 39-term plain-English glossary with
   deep-link anchors. Each page
   layers intuition first, then a collapsible rigorous derivation with live
   numbers, and every cabinet links to its own explainer.
8. **Ticket** — when you leave a machine, the floor shows what you bet, what came back,
   how many "wins" paid less than the bet, and what the machine keeps on average from
   that much play. Free games count toward the spin that set them off.
9. **Passport and trophies** — a stamp for each machine, your payback guesses, and
   eighteen trophies. None needs a
   bigger bet, a long session or a big win. They survive **Start over**, and have their
   own reset.
10. **Auto** — pick 10, 25 or 50 spins, and stop early if you're down 5 or 10 bets. A meter
    shows the bets, what came back, the average cost of that much play and the cost per
    hour at the machine's real speed. It pauses when a window covers the machine or you
    leave the tab. Stock Rush, whose reels you stop by hand, and Temple of Gold, which is
    free, don't have it.
11. **A night out** — $200, a goal and four hours, about a minute a spin, with your usual bankroll
    put away untouched. It ends in a postcard: what the night cost, what that much betting
    costs on average, and how 1,000 other people did with the same stops and the same bets,
    played by the real engine in a background worker.
12. **Guess the payback** — after 25 spins on a machine, one guess at how much of every $100
    comes back. The answer comes with 4,000 pretend visits of 25 spins, played by the same
    engine. If you have already seen the payback in the X-ray, the PAR sheet or Machine
    intel, it goes straight to the answer.
13. Everything persists in **localStorage** — reload mid-feature and your
    free spins are still waiting exactly where you left them.
14. **A way out, always.** The gold **METAINCOGNITA** wordmark at the far left of
   the top bar is on every page — floor, cabinet, count room, Learn — and leaves for
   [metaincognita.com](https://metaincognita.com), the floor where all nine
   Metaincognita games live. It never hides and never asks you to confirm: your
   session is saved, so walking out costs you nothing. It is deliberately *not*
   the **Floor** link beside it, which only goes back to this app's own machine
   index.
15. **Theater mode.** Hit **⛶ Theater** on any cabinet to throw the machine
    full-screen — the big icons and colour fill the glass, the chrome falls away.
    It stays honest: **hold `` ` ``** (or press-and-hold the glass) for a
    translucent truth layer — winning lines, pays, and the full X-ray — and **tap**
    `` ` `` to pin it. A slim ghost bar wakes on movement with the way out; Esc
    leaves. Respects reduced motion.

> **Single-player, play money only.** This is an educational simulator: no
> real money is involved, bankrolls are fictitious, and nothing here can be
> wagered, won or cashed out.

## The floor

| Machine | Family | Format | Exact RTP |
|---|---|---|---|
| **Wonder Wheel** ★ *Featured* | Wheel (1996 topper lineage) | 3-reel Telnaes base + 24-wedge weighted topper at max coins, fixed-credit wedges, MEGA 2,500 | 92.4880% @ max coins / 70.5271% under |
| Temple of Gold — *free-play trainer* | Cascade (tumble) | 5×4 pay-anywhere (8+), ×1/2/3/5/8 cascade ladder, percent Grand — **free play** | 90.8961% |
| Diamond Doubler | Telnaes stepper | 3 reels, wild 2x/4x multiplier | 94.7442% |
| Sevens Ablaze | Telnaes stepper | 3 reels, 2-coin, percent-fed progressive | 94.4881% @ reset + 1%/coin-in feed |
| Series E 3-Line | Vintage Bally (E-1202 replica) | 5 reels x 22 uniform stops, 3 lines, dual toggling progressive | 89.0351% per line |
| Series E Multiplier | Vintage Bally (E-1203 replica) | 4 reels x 25 uniform stops, 1-3 coin multiplier | 89.1264% @ 3 coins / 85.0304% @ 1 |
| Big Lulu | Vintage giant (after Super Bertha, 1973) | 8 reels x 20 uniform stops, $10 a pull, $1,000,000 at 1 in 25.6 billion | 86.1671% |
| Canal Royale | Video (lines) | 5 reels x 24 stops, 25-line, free spins | 92.4559% |
| Dragon's Hoard | Video (ways) | 5 reels x 24 stops, 243-ways, free spins w/ retriggers | 93.9950% |
| Thunderhoof | Video (ways) | 5 reels x 24 stops, 4 rows, 1,024 ways, free games whose ×2 and ×3 wilds multiply each other | 91.5491% |
| High Roller Row | Video (lines) | 5 reels x 24 stops, 25 lines, dice bonus round a 20-space board, doubles roll again | 91.0518% |
| Sugar Town | Video (lines) | 5 reels x 24 stops, 25 lines, hammer bonus that builds huts into houses and castles | 91.0938% |
| Yeti Peak | Video (lines) | 5 reels x 24 stops, 25 lines, 3 x 3 giant symbols, free games that are all giants | 91.1075% |
| Potion Party | Video (ways) | 5 reels x 24 stops, 243-ways, three pot coins with their own coin bonuses | 91.1658% |
| Thunder Vault | Video (lines) | 5 reels x 24 stops, 25-line, hold & spin, Grand progressive | 90.2948% @ Grand reset |
| Ruby of Gargoyle | Video (lines) | 5 reels x 24 stops, 25-line, hold & spin, Gargoyle's Eye ×N multiplier, Grand progressive | 90.0802% @ Grand reset |
| Stock Rush | Pachislo (skill-stop) | 3 reels x 21 stops, flag lottery, stock queue | 66.0012%–120.0028% by operator level (L4 default 91.5013%) |

*Reading the table:* **RTP** (return to player) is the long-run share of
wagers paid back — 90% RTP means a 10% house edge. **Lines** are fixed paths a
win must land along; **ways** pay any left-to-right run of adjacent reels
(243 = 3⁵, and 1,024 = 4⁵ on a machine with four rows). A *"1%/coin-in feed"* means 1% of every wager tops up the
progressive jackpot meter.

Every RTP shown is **computed** from the machine definition by exact
enumeration (`exactRtp`) — never asserted — and verified by seeded
multi-million-spin simulation.

## Future variants

Planned machines (see `docs/superpowers/specs/2026-06-14-future-games-roadmap.md`):

- **Galactic Crash** — a pure crash / cash-out machine: four "climb" reels plus
  a separate fifth multiplier reel and two buttons (Spin / Cash Out). Each spin
  either survives and grows the running payout or crashes and forfeits the lot;
  your winnings stay fully at risk until you cash out, and the multiplier reel is
  the big-but-riskiest score. RTP computed under optimal cash-out timing.
  **Caveat from the parked Flameout 21:** a freely cashable climb at a real
  (sub-100%) RTP forces low payoff for high risk — a crash machine only feels
  Vegas-y if it runs player-favorable or leans on a high-variance jackpot chase.
  The stop-the-reels dynamic itself is fine (pachislo proves it), but pairing it
  with a *collecting* payoff — the now-parked **Stop & Lock 777** — still didn't feel
  fun enough at a real RTP. Inventing a genuinely fun *new* slot is the hard part;
  revisit Galactic Crash with that in mind.
- **Authentic 4-tier progressives** — Mini/Minor/Major/Grand as scaling pools,
  generalizing the single-meter progressive system.

## Stepper (Telnaes virtual-reel)

Classic 3-reel cabinets with Telnaes virtual reels: each physical stop maps
to one or more virtual stops, giving the designer precise RTP control without
increasing the physical reel size. Diamond Doubler uses a wild symbol that
multiplies 2x/4x. Sevens Ablaze adds a percent-fed progressive whose meter
grows with every coin wagered.

## Bally E-series (electromechanical)

Uniform-stop mechanical reels with no virtual layer — the math is pure
combinatorics. The E-1202 pays three independent lines; the E-1203 uses a
1-3 coin multiplier. The E-1202 alternates two jackpot meters, as the FO-5140
Double Progressive controller in the Bally service manuals does; the E-1203 has
one meter, paid only at three coins (89.13% with it at reset, 90.87% long-run).

## Video (lines / ways / hold-and-spin)

24-cell strips so the full 24⁵ cycle is exactly enumerable; line and ways
evaluation anchored on reel 1; free-spin EV via Wald/branching identities;
hold-and-spin via an absorbing Markov chain; Thunder Vault's Grand is a
percentage-fed progressive.

## Pachislo (skill-stop)

The lottery decides, the reels obey: flags stock and wait, control slips ≤ 4
stops, and an exhaustive 21³ check proves no win can land without a flag. In the
long run your timing changes *when*, not *how much*; on a short visit, bonuses
still waiting when you walk away are lost to you. Six operator odds
levels straight from the manual's bands (65–67% up to 115–125%).

## Wheel (the 1996 topper)

Wonder Wheel is the Wheel-of-Fortune architecture: an ordinary weighted
stepper carrying the floor's biggest lie-by-geometry. The topper's 24 wedges
render as equal 15° slices while an integer weight table (2/1164 for the MEGA,
112/1164 for the 25) decides the draw — the exact enumeration folds
P(WHEEL on reel 3) × E[wedge] into the max-coins RTP and prints every wedge as
its own PAR row. The wheel arms at max coins only (the original's quietest
trick): bet under it and the WHEEL symbol fires a `wheel-wasted` event the
result line announces out loud. The engine models the topper as a pending FREE
spin consumed through the ordinary `spin()` path, so the simulator, session
drivers, and verify all play it with no special cases.

## Cascade (tumble) — and the first free-play trainer

Temple of Gold is a **scatter / pay-anywhere tumble**: a symbol landing 8+ times
anywhere on the 5×4 grid pays, shatters, and the survivors fall while fresh
symbols drop in — chaining up a ×1/×2/×3/×5/×8 ladder, all inside one bet. The
exact RTP is the hard part (a tumble is a branching process), so the engine
models the grid as a multinomial count vector and solves an **absorbing-Markov
DP** over states — exact per-spin mean *and* variance, the percent Grand folded
at the meter, an admissible probability-bound prune and a `maxTumbles` cap for
tractability, **no Monte-Carlo in the exact path**. `pnpm verify` confirms it
against 5M spins within 3.5σ.

It is also the floor's first **free-play** machine: the cabinet runs that real
engine but never debits a balance. An honest **House Ledger** shows, in real
dollars, what a $1/spin player *would* have fed, won, and lost (settling toward
the true RTP), and a per-spin **trick-exposer** names the result —
loss-disguised-as-a-win, near miss, clean loss, genuine win, and the
Grand as the carrot funded by everyone's losses. The house edge is shown as a
fact, inflicted on no one; Temple is walk-up (no session needed). Its sound
is made by the same Web Audio synth as every other machine's.

## The cabinets

Every machine has a full cabinet that looks like its era: its own scene, symbols,
signs and buttons, all original art drawn in code (`app/components/cabinet/`), and
a **How this pays** button that demonstrates its rules on the reels. They share
their parts:

- five-reel video machines share `VideoCabinet` and each supply a theme;
  hold-and-spin machines also share `OrbBoard`, which keeps every locked orb in the
  box it landed in, and High Roller Row has its own `DiceBoard`
- the two 1979 Ballys and Big Lulu share `BallyCabinet`, with its handle and photographs
- Diamond Doubler, Sevens Ablaze and Stock Rush share `ClassicShell`

The floor's cards reuse the same art (`app/components/floor/floorArt.ts`). Scenes are
hidden from screen readers, and hold still when you ask for reduced motion.

## The floor has a voice

It is loud on purpose, like standing in front of the real thing. Nearly all of it
is made in the browser by a CSP-clean Web Audio synth: each machine has a tune
that runs while the reels turn, a count-up when it pays, and a call when it sits
idle. Every reel makes its own noise until it stops, so the racket thins out reel
by reel. (The 1979 Ballys have no tune; the real ones had only motors and bells.) In the back
room you hear the crowd through the wall, old reels, coins and an out-of-tune organ.
The audio files in `public/audio/` are a looped casino crowd and three recorded
stings: two feature-arming hits and a jackpot. Four period-authentic voices: steppers thunk
mechanically and rattle coins into the tray, the 1979 Bally EMs hum and ring
a true struck bell, the video slots chime digital arpeggios, and Stock Rush
beeps like a Japanese parlor. Reveals scale with the **payout** — which means
a loss disguised as a win throws the same party a real machine would, while
the result bar and History keep telling the net truth beside it; that
deliberate contrast is a teaching device (see `/learn/psychology`). Clean
losses stay silent, a stocked pachislo flag stays *deliberately* silent (real
machines hide it — the X-ray shows it), and the
machine and the crowd each have their own switch, on every machine and in the nav.

## Verification

```bash
pnpm install
pnpm test          # unit + frozen-calibration + convergence suites
pnpm verify        # headless floor verification report (5M cycles/machine)
pnpm generate && pnpm smoke:csp   # boot dist/ under the REAL production CSP
```

`smoke:csp` is the deploy guard for the silent failure class: it serves the
generated site with the real `dist/_headers`, boots it in a headless Chrome,
and fails on any CSP violation, page error, or a page that never renders —
including proof that the `rtp.worker` loads and answers under `worker-src`.
CI runs it on every push (`CSP_SMOKE_REQUIRE=1`); locally it skips loudly if
no Chrome is found.

`pnpm verify` covers all seventeen floor machines, each at every bet level
that changes its math (22 rows: max-coin gates and multi-line play included),
and prints a jackpot-column
footnote distinguishing progressive meter hits (the Bally meters, Sevens
Ablaze, and the Thunder Vault / Ruby of Gargoyle / Temple of Gold Grands)
from pachislo bonus flags. Convergence tests include video cycle-SE cases and
pachislo block-SE at levels 1/4/6.

CI also enforces engine purity: a grep over `app/engine/` confirms no UI
framework imports (`vue`, `nuxt`, `pinia`) have leaked into the headless
engine layer.

Full-run table (5M cycles/machine, seed 20260612; **HF** = hit frequency,
the share of spins that pay anything):

```
machine               coins   exact RTP    sim RTP      Δ           HF exact     HF sim      jackpots  σ-band
wonder-wheel            3     92.4880%    93.0539%     0.5659%    18.5989%    18.6439%         0  PASS
temple-of-gold        100     90.8961%    91.1337%     0.2376%    35.5257%    35.5358%        94  PASS
canal-royale           25     92.4559%    92.5456%     0.0897%    55.5343%    55.5314%         0  PASS
dragons-hoard          25     93.9950%    93.9435%     0.0515%    53.5534%    53.5837%         0  PASS
thunder-vault          25     90.2948%    90.1893%     0.1054%    41.2899%    41.2619%       961  PASS
ruby-of-gargoyle       25     90.0802%    90.1894%     0.1092%    41.2899%    41.2978%       997  PASS
diamond-doubler         3     94.7442%    94.4666%     0.2776%    14.6675%    14.6832%         0  PASS
sevens-ablaze           2     94.4881%    94.6204%     0.1322%    15.7193%    15.7302%       358  PASS
series-e-3line          1     89.0351%    88.8997%     0.1354%    11.8144%    11.8115%         1  PASS
series-e-multiplier     3     89.1264%    89.1411%     0.0147%    14.2559%    14.2380%       216  PASS
stock-rush              3     91.5013%    91.2110%     0.2903%    21.2341%    21.2048%         0  PASS
```

## Tech

Nuxt 4 SPA (ssr:false) - Vue 3 - TypeScript strict - @nuxt/ui 4 + Tailwind 4 -
Pinia 3 - Vitest 4 - two Web Workers (`sim.worker` for the count room's
Monte-Carlo runs; a long-lived `rtp.worker` for exact math and the seeded
learn-page experiments, so the UI thread never runs a 24⁵ enumeration) -
pnpm. The engine (`app/engine/`) is
pure TypeScript with no framework imports; machines (`app/machines/`) are
pure data.

## Sources

Machine behavior is grounded in period documentation: the Bally Series E
service manual (Fey, 1995), Bally Manual 7050 parts catalog (1981, models
E-1202/E-1203), the Bally FO-5140 Double Progressive instructions (1989),
Bally Manual 6000 (1979, electromechanical), the Massachusetts Gaming
Commission Slot Machine Activity Manual v8 (2022), and a pachislo owner's
manual (2006). The scanned manuals are kept local-only under `docs/` and are
deliberately **not** committed or redistributed (they remain their publishers'
copyright); only original specs and plans are tracked. Weighted virtual reels
follow the Telnaes patent (US 4,448,419, 1984). Reel strips and weights are
original designs calibrated to documented real-world targets.

## License

MIT — see [LICENSE](LICENSE). The historical manuals referenced above are not
part of this repository or its license.

---

Part of the **Metaincognita** suite — one floor, nine games, all at
[metaincognita.com](https://metaincognita.com):
[Blackjack](https://blackjack.metaincognita.com) ·
[Hold'em](https://holdem.metaincognita.com) ·
[Craps](https://craps.metaincognita.com) ·
[Roulette](https://roulette.metaincognita.com) ·
**Slots** ·
[Video Poker](https://videopoker.metaincognita.com) ·
[Pachinko](https://pachinko.metaincognita.com) ·
[Flameout](https://flameout.metaincognita.com) ·
[PAO Speed Trainer](https://pao.metaincognita.com).
Built to the shared [Metaincognita guidelines](docs/METAINCOGNITA-GUIDELINES-v1.2.md).
