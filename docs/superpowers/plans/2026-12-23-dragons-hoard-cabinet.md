# Cabinet kit and Dragon's Hoard: implementation plan

**Goal:** Dragon's Hoard gets its own video-game cabinet, on parts the other machines will reuse.
**Spec:** `docs/superpowers/specs/2026-12-23-cabinets-by-era-design.md`. **Executed inline, in one session.**

## Global constraints

Engine, odds and saves untouched. No spoilers before the reels stop. Decorative art is `aria-hidden`.
Reduced motion: no loop, no pulse, instant reels. No new packages or security-policy exceptions.
Unconverted machines render exactly as before.

## Tasks

- [x] **Reels that fall.** `useReelSpin` gains `stride?: number` and `direction?: 'up' | 'down'` (default unchanged).
  Test: with `down`, the strip starts on the previous grid and settles exactly on the outcome.
- [x] **Shared logic.** `useSpinControls()` extracted from `BetControls` (`canSpin`, `inFeature`, `spin`);
  `useHeldOutcome(onLand)`; `cabinetMessage(outcome)`; `howItPays(def)`.
  Tests: up / down / even / no win / free game wording; ways paths stay on the grid.
- [x] **Kit.** `CabinetStage` (scaling, compact layout under 700 px), `CabinetReel`, `utils/particles.ts`
  (capped), `useStageLoop` (stops when hidden, off screen, or reduced motion).
  Tests: the particle cap holds and particles expire.
- [x] **Dragon's Hoard.** `cabinet/dragons-hoard/`: `art.ts`, `scene.ts`, `dragon.ts`, `DragonsHoardCabinet.vue`;
  `cabinet/registry.ts` `cabinetFor(id)`; `game.vue` branch.
  Tests: every symbol has art; no result text while spinning; signs match the pay table; How this pays never spins and closes on spin.
- [x] **Verify.** Full gate, production build under the real CSP, desktop / phone / theater screenshots, axecap, frame rate.

## Review focus

1. Spin pressed during the How this pays demo: demo closes, one spin happens.
2. Leaving mid-spin: loop and timers stop.
3. Free games: message and Spin button say the game is free.
4. Reload with a saved session: no celebration replays.
5. Out of credits: Spin disabled, with the reason shown.
