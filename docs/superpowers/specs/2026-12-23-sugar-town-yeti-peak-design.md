# Sugar Town and Yeti Peak

The second and third of the three new modern machines. The mockups were approved
on 2026-12-23 and are the contract for how they play and look.

## Sugar Town

- 25 credits a spin, 25 lines, gingerbread wild on reels 2 to 4.
- Six or more hammers put up a hut under each one and start the bonus: 3 tries.
- On each try every lot below a castle has the same 1 in 24 chance of a hammer.
  A hammer raises the lot one level (empty, hut, house, castle) and restores the
  3 tries.
- When the tries run out, or all 15 are castles, every building opens and pays a
  prize drawn from its own list: hut 25 to 75, house 100 to 250, castle 500 to 2,500.
- **Teaches:** a street of houses isn't nearly a street of castles. Lots never
  influence each other.
- **Exact figures:** payback 91.0938%, some win on 54.8% of spins, bonus once in
  about 123 spins, bonus share 37.6 points. A bonus that starts with six huts
  averages 1,137 credits, and 39% of those see at least one castle.
- **How it is computed:** every street is a count of huts, houses and castles.
  Hammers only ever raise it, so one pass in that order gives the exact odds of
  every final street (`engine/buildBonus.ts`).

## Yeti Peak

- 25 credits a spin, 25 lines, yeti wild on reels 2 to 5.
- On 1 paid spin in 25 the three middle reels join and show one symbol on all
  nine boxes, drawn once from a weighted list. Giants are never snow globes.
- Three snow globes pay and start 8 free games. Every free game is a giant, so no
  globes can land and they can't be extended.
- **Teaches:** a giant looks like nine hits but is one draw. It pays only if reel
  1 matches, and the machine says so when it doesn't.
- **Exact figures:** payback 91.1075%, some win on 52.0% of spins, free games
  once in about 147 spins, worth 31.5 points.
- **How it is computed:** giant spins are a second, small cycle (both outer reels
  by every giant), mixed with the ordinary one at the giant's own chance.

## Approaches considered

- **Buildings that help their neighbors**: more to watch, but it would make the
  "almost there" feeling true, which is the opposite of the lesson.
- **Giants that can be scatters**: as on some real machines. It ties free games to
  giants and makes both harder to explain for little gain.
- **Independent lots, giants from their own list** (chosen).
