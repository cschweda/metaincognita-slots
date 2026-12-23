# Cabinets by era: design

Status: approved by the owner, 2026-12-23.

## Why

The cabinets read as a dark dashboard with small flat icons in it. The owner
wants the vintage machines to look vintage ("faded colors, scratches") and the
modern ones "to look more like video games (which they essentially are these
days)". A playable mockup of both ends was shown on 2026-12-23 and approved
("those look fantastic"). **That mockup is the visual contract.** Source:
`.superpowers/brainstorm/vegas-look/` (gitignored, local only).

## Goals

- Each machine is recognizable at a glance and looks like its era.
- The whole cabinet is the machine: screen, signs, meters, message and buttons.
- The honest message stays: "Paid 2 on a 25 bet. You're down 23."

## Not changing

- Engine, reels, odds, pay tables, RTP, saved sessions.
- X-ray, PAR sheet, session panel, theater mode and its peek layer.
- The rule that a result is not revealed before the reels stop.

## This would be a failure if

- Signs promise a prize the machine doesn't have. Dragon's Hoard has no jackpot,
  so its signs show real pay table values and features.
- Art copies a real casino machine. All of it is original.
- Decoration makes text hard to read, or a phone stutters.

## Approaches considered

1. **A cabinet component per machine on a shared kit (chosen).** Each has its own
   scene, art and controls; the kit holds the common parts. More code, but it
   is what the mockup is, and Temple of Gold already works this way.
2. **Restyle the current frames only.** Cheapest, but the gray panels and small
   boxes stay, and those are the problem.
3. **A game engine such as Phaser.** Good effects, but it adds a large library and
   puts the reels where screen readers and the current tests can't see them.

Art is drawn in code (SVG and canvas). A symbol can later point to an image file
instead, without changing the cabinet.

## The three looks

| Look | Machines | Character |
|---|---|---|
| Video game | Dragon's Hoard, Canal Royale, Thunder Vault, Ruby of Gargoyle, Temple of Gold, Wonder Wheel | Painted moving scene, a character that reacts, big glossy symbols, coin fountains |
| In between | Diamond Doubler, Sevens Ablaze, Stock Rush | Bright backlit glass, chrome, light wear |
| Vintage | Series E 3-Line, Series E Multiplier | Faded glass, printed paper reels, scratches, rust, dead bulbs, a handle to pull |

Worlds: Canal Royale, Venice at carnival. Thunder Vault, a bank vault in a
lightning storm. Ruby of Gargoyle, a gothic cathedral at night. Temple of Gold,
a torchlit jungle temple. Wonder Wheel, a neon fairground. The Bally handle
starts a normal spin; the Spin button stays.

## Showing how a machine pays

| Machines | How they pay | Shown as |
|---|---|---|
| Series E 3-Line | 3 straight lines | Always printed on the glass |
| Series E Multiplier, Diamond Doubler, Sevens Ablaze, Wonder Wheel | 1 center line | Always visible |
| Stock Rush | 3 straight lines, 2 diagonals | Always visible |
| Canal Royale, Thunder Vault, Ruby of Gargoyle | 25 zigzag lines | Winning lines light up, with their number |
| Dragon's Hoard | 243 ways | Winning symbols pulse, the rest dim |
| Temple of Gold | 8+ matching anywhere | Winning symbols pulse and shatter |

Every cabinet has a **How this pays** button. It briefly draws the machine's
lines on its own reels, or demonstrates "ways" or "anywhere", with one plain
sentence. It is only a demonstration: it never spins, bets or changes a result,
it is off while the reels turn, and any spin closes it. With reduced motion it
shows still pictures. The sentence is announced to screen readers.

## How it fits the code

- The kit: scaled stage, particle layer, sign row, button deck, wear overlay.
  Effects run only while visible and stop when the page is left.
- Cabinets use the existing store, `useReelSpin` and `summariseWins`. No cabinet
  works out a win itself; the mockup's own spin logic is thrown away.
- A converted machine replaces the marquee, credit panel, frame, result bar and
  bet controls with its own. Unconverted machines keep today's layout, so the
  site is shippable after every step.
- Symbol art is per machine, so a Dragon's Hoard king can differ from a Canal
  Royale king. Every symbol keeps its text label.
- Cabinet code and art load only when that machine is opened.

## Also fixed along the way

- The hold & spin board places locked orbs in the wrong boxes (it fills across
  instead of down). The new board matches the reels.
- Temple of Gold's "Gold Bar" is drawn as a silver coin.

## Quality bar

- WCAG AA, checked with axecap; art is hidden from screen readers.
- Reduced motion: no particles, no moving scene, no pulsing, instant reels.
- Nothing flashes more than three times a second.
- Works from 360 px wide. On phones the controls stack under the reels.
- 60 fps on the owner's Mac; particles are capped.
- Passes the production security policy with no new exceptions.
- Production is seen in a real browser for each machine before its PR.

## Order

Changed by the owner on 2026-12-23: the modern machines come first ("I want the
look to feel like you're walking into a casino and seeing all the weird,
brightly lit, flashy slots"), and vintage stays vintage.

1. The kit and Dragon's Hoard. Built.
2. Wonder Wheel: a neon fairground at night, with the big wheel always on show.
   Built.
3. Canal Royale (built), Thunder Vault (built), Ruby of Gargoyle (built, with the new hold & spin board).
4. Temple of Gold (built).
5. The floor: a walk into the casino, each machine lit up in its own art. Built
   early, at the owner's request.
6. Three new machines, each with its own design and exact math first: collection
   pots, a building game, a giant character.
7. Diamond Doubler, Sevens Ablaze, Stock Rush.
8. Series E 3-Line, Series E Multiplier (vintage).

One PR into `staging` per step. The owner sees each on its free preview.
`main` moves only on "ship".

## Builder's calls

Exact colors, scene details, characters, animation timing. Sound stays as it is.
