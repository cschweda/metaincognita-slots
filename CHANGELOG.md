# Changelog

All notable changes to this project will be documented in this file.
Format: [Keep a Changelog](https://keepachangelog.com/en/1.1.0/).

## [0.37.0] - 2027-01-01

### Added
- **Honest suspense.** When the last reel can still finish a win of 15 times the bet or more, or
  start a bonus, it glows and takes a little longer. It never does when it couldn't, and it never
  hints at the result. The X-ray says how many of its stops would have done it. Quick stop skips
  it, and it stays off if your device asks for less motion.

## [0.36.0] - 2027-01-01

### Changed
- **Learn is a rack of casino pamphlets.** Each of the fourteen has a plain question on its cover
  and answers it in everyday words. The casino's own terms and the detailed tables are in folds.
- **The Sim Lab is now the count room.** Fill in one sentence and watch 1,000 people play: who ran
  out of money, who left with less, who left with more. Change a word and they play again. The
  charts are still there, in a fold, with plainer names.

### Fixed
- "How much does the casino keep?" answers at once. It used to take about ten seconds, and showed
  an average of only some of the machines until then.

## [0.35.0] - 2027-01-01

### Added
- **Quick stop**: press Spin again, or the space bar, and the reels land at once. It can't change
  the result, which is picked when you first press. The glossary says what it does change.

### Fixed
- The PAR sheet shows all five reels, and wide tables in two lessons scroll inside themselves on
  a small phone.
- Passport stamps say aloud the same words they show.
- The long math check looks twice before calling a machine broken.

### Security
- The build checks run pinned versions with read-only access, and a new package release has to be
  three days old before it is used.

## [0.34.0] - 2027-01-01

### Added
- **See the bonus**: ten machines play their bonus for you, free. It's a demonstration on a copy of
  the machine, so your money, records and trophies don't change. The odds are the real ones, and
  at the end it says how many spins the bonus took and what they cost.
- When your money is gone, the floor and the machine say so: what you bet, what came back, and a
  button to start over.

### Changed
- The machines come much sooner on the front page. The night out is now a button there, and the
  starting money is set below the machines.
- Every machine's card says what a spin really costs ("40¢ a spin"), not what a credit does.
- The night's odds say what they count: people who go home the moment they reach their goal. The
  postcard now counts other people the same way.
- The two Ballys are described as modeled on the real machines. Their reels and lines follow
  Bally's catalog; the symbol order and the pays are our own.
- Plainer, more careful wording about near misses, growing jackpots and the patent lesson.

### Fixed
- A night out is saved on its own, so your usual money can't be lost to it: not with two tabs
  open, and not when the browser's storage is full. Nights already under way carry over.
- One night makes one postcard, whatever you click. Free games are credited to the machine that
  gave them.
- Going home, starting over or clearing everything in one tab is followed by the others.
- Loading a saved copy never pushes out your own postcards, and a large copy can be loaded again.
- With reduced motion on, automatic spinning plays every spin and Lulu's tour moves along.
- A link to a machine opens it for a first-time visitor too.
- Lessons opened by their address are ticked when you finish them.
- Holding the space bar no longer scrolls the machine away.
- The X-ray no longer tells a jackpot winner that the symbol means nothing.
- The cost meter keeps the bet the spins were played at. A short night's average cost isn't $0.
- The top bar fits on the smallest phones. Below 400 px the two sound switches show their pictures only.

## [0.33.0] - 2026-12-26

### Added
- Every circle in the passport, stamped or empty, takes you to its machine. Point at one and it
  still turns over.
- A clear way back to the floor: a big button at the end of the trophies page, and *Floor* first
  in the bottom bar on every page.

- *Save a copy* and *Load a copy* for your postcards, passport and trophies, to keep them safe or
  move them to another device. Loading adds to what is here and never takes anything away.
- A warning when the browser's storage is nearly full, and another if it fills up and new
  postcards can't be saved. Both offer to save a copy.
- Your nights add up. With two postcards or more, the page says how many nights you came home
  ahead from, and how much you're up or down altogether.

### Changed
- Every postcard is kept. Before, the oldest made way after 24.
- Clearing now resets everything: postcards, passport, trophies, guesses, bankroll and records.
  It's a small link below a line, away from the other buttons. It lists what you'd lose, and
  you have to type *clear all postcards* before it does anything.

### Fixed
- With the game open in two tabs, one could wipe a postcard or trophy the other had just saved.

## [0.32.0] - 2026-12-26

### Added
- A goal for your night out. You bring $200 and pick what you'd like to go home with: $220,
  $250, $300, or no goal at all.
- The odds, before you walk in. For every machine: how many people in 100 make the goal, and
  right beside it how many go broke trying.
- The postcard says whether you made it, and how many of the 1,000 other people did.

### Changed
- Your money is the biggest thing in the night's bar, with how far up or down you are and how
  far the goal is. Wins roll up. Once you have your goal, the bar turns green and offers to
  let you take it home.
- The invitation to a night out is the first thing on the floor, above the featured machine.

## [0.31.0] - 2026-12-24

### Added
- The back room. A bead curtain on the floor leads to a paneled, orange-carpeted room with
  nobody in it: Big Lulu, the two 1979 Ballys, eight photographs of Las Vegas in 1972, a
  keno board that died years ago and the sign from a buffet that closed. Click a machine
  and you pull its handle, so the first click is the first spin.
- The room has its own sound: the casino's crowd through the wall, old reels, coins, and a
  lounge organ nobody has tuned.
- A night out. Walk in with $200 at 8 o'clock and wander until midnight; each spin takes
  about a minute, and there is no cash machine. Your usual bankroll, records and jackpots
  are put away and come back untouched. A bonus you've already paid for always plays to the
  end, even past midnight.
- A postcard from every night: what it cost, your best moment, what that much betting costs
  on average, and how a thousand other people did with the same stops and the same bets.
  They're kept with your passport.
- Two trophies: Behind the Beads, for finding the room, and Night Owl, for finishing a night.
- Every page and machine has its own title, description and canonical address for search
  engines and link previews. Also new: a sitemap, robots.txt, structured data (schema.org)
  with the author and dates, and an llms.txt guide for AI assistants.

### Changed
- The three vintage machines live only in the back room. Links straight to them work as before.
- All three have new cabinets. The 3-Line is square and brass, the Multiplier taller and
  framed in silver, both after the drawings in Bally's own parts catalog. Big Lulu wears a
  crown with the million on a counter, under a circus tent. Odds and prizes are the same.
- The street and the passers-by behind Big Lulu are gone. She stands in the back room now.

## [0.30.0] - 2026-12-24

### Added
- Click a passport stamp and it lifts off the page, turns over to show whether the machine is
  vintage, classic or modern, then slams back down with a thump and a splash of ink.
- Click a trophy and it spins one way to show its engraved back, stops, then spins the other
  way home, with a chime and sparkles if you've earned it. If your device asks for less
  motion, it shows the back for a moment without spinning.

### Changed
- The casino crowd keeps playing on the Trophies page, with its own on/off switch there.

### Fixed
- Sound that went missing on iPhones after a call, a locked screen or a switch to another app.
  Any tap now brings it back, however long the page has been open.

## [0.29.0] - 2026-12-24

### Added
- Automatic spinning, with a meter like a taxi's. Pick 10, 25 or 50 spins, and stop early if
  you're down 5 or 10 bets. The meter shows what you bet, what came back, the average cost of
  that much play, and the cost per hour at the machine's real speed. There is no endless
  setting. It pauses when a window covers the machine or you leave the tab, and plays any
  free games to the end. Stock Rush and Temple of Gold don't have it.
- Guess the payback. After 25 spins on a machine you get one guess at how much of every $100
  comes back, then the real answer, and a graph of 4,000 short visits that shows why playing
  can't tell you. Your guesses are listed on the Trophies page. Until you have guessed, the
  meter keeps the average cost to itself unless you ask for it.
- Two trophies: Take a Guess, and Seen Them All for seeing the answer on every machine.

## [0.28.0] - 2026-12-24

### Added
- A cash-out ticket. Leave a machine after ten spins or more and the floor shows how you did:
  the money in and out, how many "wins" paid less than the bet, and what the machine keeps on
  average from that much play. Vintage machines print on old, coffee-stained paper.
- A tour for newcomers. Lulu walks you through one machine: a few spins, a look at the X-ray,
  and your first ticket. It never starts by itself, and you can skip it at any time.
- A passport with a stamp for each machine, and fourteen trophies that pop up once the reels
  stop. All of them are for trying or learning something; none needs a bigger bet, a long
  session or a big win. Start over keeps them, and they have their own reset.
- Lessons you have read to the end are ticked on the Learn page.

### Fixed
- The loudest moments no longer crackle. The first instant of a big win could go over full
  volume; those peaks are now rounded off, and everything else sounds exactly as it did.

## [0.27.1] - 2026-12-24

### Changed
- The two 1979 Ballys sound old and used, each in its own way. Series E 3-Line is loose and
  tinny: a fast rattle, a buzzing panel, a chirping bearing and a small cracked bell. Series E
  Multiplier is heavy and tired: slow knocks, a slipping belt that groans, and a deep bell
  whose clapper bounces.
- Five modern machines have reels of their own: hoofbeats on Thunderhoof, ice on Yeti Peak,
  a live wire on Thunder Vault, bubbles on Sugar Town and shuffled cards on High Roller Row.
- Sugar Town and High Roller Row say what starts their bonus, on the frame above the reels:
  6 hammers in one spin, or 3 dice in one spin.
- The small graph under a machine shows your money on that machine only, with a title, dollar
  amounts and a dashed line where you started. Big bets on another machine used to flatten it.

### Fixed
- "3 Stacks of Chips", not "3 Stack of Chipses"; the same for dice and skis.

## [0.27.0] - 2026-12-24

### Added
- Compare two machines in the Sim Lab: pick a second one and the same bankroll, spin cap
  and number of sessions run on both. The results come side by side in plain words, a
  table, how the visits ended, and who is still playing after each spin.
- Point at any Sim Lab graph, tap it, or use the arrow keys to read the exact values there.
- Every Sim Lab graph has numbers and names on both axes, the question it answers under its
  title, a key with the run's own figures, and a table of its numbers in "How do I read this?".
- Three lessons for the three newest machines, each linked from its machine:
  - The million-dollar jackpot: what 1 in 25.6 billion means in years and dollars, and why
    even a $1 billion prize would hardly change what Big Lulu pays back.
  - Dice have no memory: all 36 throws, and 200,000 throws of High Roller Row's own dice
    that show a seven is never due.
  - What "up to ×27" means: every multiplier Thunderhoof's wilds can make, and how often.

### Changed
- The lobby sounds bigger and louder than the room around a machine: a deeper second crowd,
  and other machines playing across the floor, with a jackpot bell now and then. The Crowd
  switch turns all of it off.
- Big Lulu sounds her age: reels that clatter unevenly and squeak, a grinding motor, and a
  cracked, rattling bell for every win.
- The Sim Lab's math panel names its machine.

### Fixed
- On a phone, sound starts at the first tap even if you scrolled first. It used to stay silent.
- One lucky visit no longer squashes the Ending bankroll and Max drawdown graphs into a
  single bar. The last bar takes the rare big winners, and a note says how far they went.

## [0.26.0] - 2026-12-24

### Added
- Big Lulu, the fifteenth machine: the 1970s giant by the casino door. Eight reels,
  $10 a pull, and $1,000,000 for eight Lulus, at the honest odds of 1 in 25.6 billion.
  It pays back 86.1671%, and about one pull in five pays something.
- High Roller Row, the sixteenth machine: three dice on the reels send you round a neon
  Strip in a pink convertible, collecting from the Lucky Motel to the Penthouse. Doubles
  roll again. The dice are fair, the X-ray shows how many of the 36 throws reach the
  Penthouse next, and it pays back 91.0518%.
- Thunderhoof, the seventeenth machine: four rows, 1,024 ways, and a herd of bison at
  sundown. In its free games every wild carries ×2 or ×3, and wilds on different reels
  multiply each other, up to ×27. The X-ray shows how rare that is: 1 free game in
  13,824. It pays back 91.5491%.
- Big Lulu looks and sounds like nothing else on the floor: a $1,000,000 sign in lights, a
  chorus line, brass trim, passers-by a quarter of her height, a card as wide as the row,
  and her own crank, siren, booms and fire bell.
- Start over, on every page: clears the bankroll, records and machines for a completely
  new session. It always asks first, and offers a copy of the old session to keep.
- Saved sessions are spreadsheet files (CSV) with totals, each machine and every spin.
- A Story button on every machine: the real machines behind it, what they changed, and
  a short history of slots from the 1890s to today.
- The featured machine changes on every page load and every new session. All eleven modern
  machines take a turn.
- Every Sim Lab graph has a "How do I read this?" button: what the graph asks, what
  each direction means, your own run in plain words, and the easiest way to misread it.
- The Sim Lab says how many spins a run really played, and why sessions stop short of the
  spin cap.
- Dollar amounts under the Ending bankroll and Max drawdown graphs, with a mark at the
  money you started with.

### Fixed
- The Sim Lab keeps your settings after a reload or a visit to another page. They used to
  go back to Wonder Wheel and 500 spins.
- Running the Sim Lab again with the same settings gives a new result. It used to repeat
  the last one to the cent.
- The Story and X-ray pop-ups can be scrolled with the keyboard alone.
- So can the row of winning lines under the reels, when it is wider than the screen.
- History calls five Bars on a five-reel Bally "5× Bar", not "3× Bar".
- The Telnaes patent was granted in 1984, not filed then.
- Temple of Gold pays are exact cents. Some carried a stray sliver of a cent from
  floating-point arithmetic, which also made a test fail now and then.
- A test that failed whenever Temple of Gold was the featured machine, about 1 run in 11.
- The faintest small print in the Sim Lab is larger and easier to read.

## [0.25.2] - 2026-12-24

### Added
- Sim Lab results say which machine, bankroll, bet, spin cap and number of sessions
  they are for, and tell you when the settings above have changed since.

### Fixed
- The bottom bar slid up the screen in the Sim Lab after a run: hidden chart
  descriptions made the whole window scroll.

## [0.25.1] - 2026-12-23

### Security
- Every dependency moved to its newest release within the same major version
  (happy-dom, used only by the tests, went to 21). Vite is now 8.4.5. Known issues
  in the dependency tree fell from 142 to 28, none critical.
- The Content-Security-Policy allows one inline script fewer: Nuxt UI no longer
  adds one while the page starts.

### Changed
- The machine is a little louder than the casino crowd, as it is when you stand in
  front of one: the crowd drops slightly, and the reels turning and stopping and
  Temple of Gold's falling symbols are louder. Reel stops on the modern machines
  could barely be heard before.

### Fixed
- The CSP smoke test fails when the site has no policy header. It used to pass,
  because with no policy there was nothing to break.

## [0.25.0] - 2026-12-23

### Added
- A **Stats** button beside X-ray and PAR sheet on every machine. It lists every
  spin: what hit, the bet, what it paid, and what you won or lost, with totals on
  top. A pay smaller than the bet counts as lost, and it tells you how many of
  those there were. Temple of Gold's free spins are counted too.

## [0.24.1] - 2026-12-23

### Changed
- Every machine now grows to fill a big screen, not only the newest ones.
- On computers and tablets, every machine leaves a margin, so its background
  always shows around it. The two 1979 Ballys no longer run off the bottom.

## [0.24.0] - 2026-12-23

### Added
- **Sugar Town**, a new machine like today's "build it up" slots. Six hammers put
  up six gingerbread huts. Each new hammer makes a hut a house, or a house a
  castle, and gives you your three tries back; then every building opens and
  pays. Every lot has the same 1 in 24 chance on every try, however the street
  looks, and the machine says so. Pays back 91.09%.
- **Yeti Peak**, a new machine like today's "colossal" slots. On 1 spin in 25 the
  three middle reels join and drop one symbol the size of nine. Three snow globes
  start eight free games where every spin is a giant. A giant is one draw, not
  nine lucky hits, and it pays only if the first reel matches; when it doesn't,
  the machine tells you. Pays back 91.11%.

### Changed
- Every video machine opens on a picture where nothing lines up, found by one
  rule instead of a setting for each machine.

## [0.23.0] - 2026-12-23

### Added
- **Diamond Doubler, Sevens Ablaze and Stock Rush have cabinets of their own**: a
  vault of floating diamonds, a wall of fire, and a Tokyo parlor at night. Every
  machine on the floor now has its own room. Each has **How this pays**, and says
  the quiet part out loud: the two reel machines show 22 stops a reel but pick
  from 72, and Stock Rush's lottery decides before the reels move.
- **Coins**: your bet drops into the machine, and a win pours into the tray, one
  coin for each credit up to a good handful. Dollar tokens ring low, the parlor's
  small medals ring high.
- **Stock Rush plays from the space bar**: once to start, then once for each reel.

### Changed
- The X-ray on the casino floor starts switched off on every visit.

## [0.22.0] - 2026-12-23

### Added
- **Potion Party**, a new machine like today's "three pots" slots. Red, green and
  blue coins drop into their cauldrons, and any coin can boil its pot over and
  start the bonus: red doubles every coin, green adds a row, blue adds a try. The
  pots look fuller as you play, but the chance is always 1 in 200 per coin, and
  the machine says so. Pays back 91.17%.
- **Series E 3-Line and Series E Multiplier look like real 1979 machines**: wood
  and chrome, painted glass lit from behind, number drums for the jackpots, a
  handle you can pull, a coin tray, and forty years of scratches. Behind them
  hang public-domain photographs of Las Vegas in 1972. Both have **How this pays**.
- **Loud sound on every machine**: its own music while the reels turn, coins and a
  count-up when it pays, and a call across the room when it sits idle.
- **Reel noise**: every spinning reel makes its own, and they drop out one by one.
- **A casino crowd** around you, on the floor and at every machine.
- **Two big switches** at every machine, for its sound and for the crowd.
- The scenes behind the machines answer the reels: they speed up during a spin,
  light up when you come out ahead, and go dim when you don't.

### Changed
- **X-ray opens over the machine** instead of below it, with plain-English
  explanations and what the machine pays back for every $100.
- The gold **METAINCOGNITA** button goes straight to the casino games on
  metaincognita.com.
- New machines fill the screen from edge to edge.

### Fixed
- The X-ray no longer shows a spin's result while the reels are still turning.
- Stock Rush's sound stops even when a spin is refused.

## [0.21.0] - 2026-12-23

### Added
- **Temple of Gold has a full cabinet**: a jungle temple at sunset, with torches,
  macaws and golden idols. Winning treasures shatter, the rest really fall, and a
  stone tablet says what happened in plain words. It has its own **How this pays**.
- Screenshots in the README.
- The PAR sheet of every machine with a growing jackpot now also gives its
  long-run payback, with the jackpot growing between hits (up to 1.7 points higher).

### Changed
- Live play uses a stronger random number generator. Odds are the same.
- The picture shown when someone shares a link is now the real casino floor.
  `scripts/og-image.mjs` builds it from the site's own art.

### Fixed
- Temple of Gold no longer gives the result away: what a spin paid back shows
  after the last piece lands, not when you press Spin.
- Its near-miss message no longer says they are engineered. Here they are chance.
- The Gold Bar is gold.
- A Play link on a Learn page opens the machine it names, even if you were at another.

A review of all the math found the paybacks right and these wrong:
- **Sim Lab** blamed the gap between model and result on busted sessions, even
  when it was luck. It now compares the result with the money really bet, and
  says how far luck alone moves it.
- **Sim Lab** charts: sessions that survived with little left were coloured as
  busts, and a session that busted early was drawn as long as a full one.
- **Sim Lab** charged Stock Rush's 1-token bonus games as if they cost 3.
- **Series E 3-Line** gave its award odds for one line whatever the bet. With
  three lines the five sevens are 1 in 1,717,877 spins, not 1 in 5,153,632.
- The floor's X-ray always showed Stock Rush at the default operator setting.
- **Stock Rush**: your aim does matter on a short visit, because bonuses still
  waiting when you leave stay behind. The text said it never did.
- Near misses are no longer called engineered on machines where they are chance,
  and the lesson shows which weighted reels make them more common.
- A pay of exactly the bet no longer counts as a profit.
- Smaller corrections on the cascade, Gargoyle's Eye and psychology pages.

## [0.20.0] - 2026-12-23

### Added
- **Ruby of Gargoyle has a full cabinet**: a gothic cathedral under a blood moon,
  with stained glass, bats and two gargoyles who beat their wings on a win.
  During the bonus the machine shows the sum, multiplier included.

### Fixed
- Ruby of Gargoyle's locked gems now sit in the boxes they landed in.

## [0.19.0] - 2026-12-23

### Changed
- **The floor is a casino now**: neon signs, moving lights and patterned carpet,
  with every machine a lit cabinet showing its own world and star. Machines are
  grouped by look: the bright lights, classics with a shine, the vintage corner.
- Blank stops on Wonder Wheel read NO PRIZE instead of showing a small diamond,
  and How this pays explains them.

### Fixed
- Hold & spin on Thunder Vault: locked orbs now sit in the boxes they landed in
  (the old board filled across the rows instead of down the reels), and neither
  a new orb nor a Grand hit shows before the reels stop.

### Added
- **Thunder Vault has a full cabinet**: a great bank in a thunderstorm, with a
  storm king and a turning vault wheel. During the bonus, the reels keep spinning
  around the locked orbs, and the machine counts the tries left.
- **Canal Royale has a full cabinet**: Venice on carnival night, with gondolas,
  swinging lanterns and two masked hosts who throw confetti on a win. Winning
  lines light up together, then one at a time with their number and pay.
- Free games are announced ("10 FREE GAMES") and light up the whole scene, here
  and on Dragon's Hoard.

## [0.18.0] - 2026-12-23

The first two machines get cabinets that look the part, and the Series E
Multiplier gets its house edge back.

### Added
- **Dragon's Hoard has a full cabinet of its own**, styled like a current video
  slot: a night valley with a moving dragon, glossy original symbols, coin
  showers, and signs that quote its real pay table. It only celebrates when the
  spin at least returns its cost, and always says what a spin did: "Paid 2 on a
  25 bet. You're down 23." First of the cabinets redrawn to look like their era;
  no odds or pays changed.
- **Wonder Wheel has a full cabinet too**: a fairground at night with a turning
  Ferris wheel, a running roller coaster and fireworks. The 24-wedge wheel is
  always on show, and swings to center stage when a spin wins a turn. A line
  beside it says what the equal-looking wedges hide: MEGA is 1 in 582 turns.
- **How this pays**, a button that demonstrates how each of these machines pays on
  its own reels, without spinning or betting.
- A test that every progressive on the floor keeps a house edge with its meter
  growing, not just at reset.
- PAR-sheet paytables list video scatters, free spins, orb values and the Grand.
- A favicon.

### Changed
- On these two machines the reels now fall from the top.
- **Series E Multiplier's jackpot meter grows more slowly**: 1 credit per 50
  coins up to 8,000, then 1 per 100 (was 1 per 4, then 1 per 8). At the old
  rate the machine returned about 101% over the long run. It now returns
  90.87%. The 89.13% figure with the meter at reset is unchanged.
- The PAR sheet's break-even box states the long-run RTP with a growing meter
  and how often the meter is above break-even, instead of "briefly".

### Fixed
- Pages open at the top. A machine picked from low on the floor used to open
  scrolled past its own title.
- Wonder Wheel's prize fanfare plays when the wheel stops; it had gone silent.
- History keeps its expected-vs-actual line after a Wonder Wheel bonus.
- The X-ray compares the session to the exact RTP at the current bet.
- PAR sheet: Wonder Wheel's strips are described as virtual reels, and the
  Series E jackpots show their meters instead of a placeholder pay.
- `pnpm smoke` listens on this computer only and survives a malformed URL.

### Security
- `@nuxt/devtools` 3.4.5 (GHSA-279x-mwfv-vcqv: a web page could run commands on
  a developer's machine while the dev server was up). Development only.

## [0.17.1] - 2026-12-18

A correctness release: an assessment of the whole app, and everything it found
that could be fixed without a design decision. No machine's math or RTP changed.

### Added
- **Break-even meter on the PAR sheet.** For the single-meter progressives
  (Sevens Ablaze, Series E Multiplier) the Exact math tab now states the meter
  value at which a max-coin bet returns exactly 100%, where the meter resets
  and caps, and how far the live meter is from break-even. Sevens Ablaze's
  history has always said this was computable; now the cabinet computes it.
- **End session asks first.** The button turns into "End and clear this
  session? End it / Keep playing" in the same place, so a session is never
  destroyed by a stray click.
- The bottom bar carries the version string and a "play money only — bankrolls
  are fictitious" line.
- README: badges under the share image, the play-money disclaimer as a
  blockquote, and a family footer linking the whole suite.

### Changed
- The Bally Series E machines are dated 1979 throughout. The sources disagree
  (the UI said 1979, the definitions carried the 1981 parts catalog's date);
  the older date is used and the catalog stays cited as a source.
- **`pnpm verify` checks every bet level that changes a machine's math**, not
  just the headline one: 21 rows instead of 11 (Wonder Wheel at 1, 2 and 3
  coins, the Bally three-liner at each line count, and so on). The bet rules
  live in one engine module the Sim Lab and verify both read.
- The CSP smoke test now boots a cabinet page from a cold deep link and runs a
  real Sim Lab simulation, so the simulation worker is proven under the
  production policy.

### Security
- Vite updated to 7.3.8 for the dev-server remote code execution advisory
  GHSA-p4f5-76q4-ffq7 (CVE-2026-140097). Dev-only; the deployed site was never
  affected.

### Fixed
- Money of $1,000 and over keeps its cents ("$1,000.50") instead of rounding
  to the nearest dollar, which could show a balance a dollar high.
- "Resume saved session" only appears when there is an open session to resume.
- After the Wonder Wheel pays, the reels keep showing the spin that armed it.
- **The credit meter no longer spoils the spin.** The balance was updated the
  instant Spin was pressed, win included, so the meter gave away the result
  while the reels were still turning. It now drops by the bet at the press and
  adds the win when the reels land, and the held result card keeps the balance
  that belongs to the result it is showing.
- **Wonder Wheel: the wheel no longer vanishes mid-spin.** The reel animation was
  ending the free topper spin after about 1.5 s, tearing the overlay down before
  the 4.2 s wheel landed, so "The wheel pays N credits" never appeared. The wheel
  now owns its own reveal. The overlay also waits for the arming spin's reels to
  land, so you see the WHEEL symbol arrive before the wheel takes the window.
- **Sim Lab respects each machine's bet rules.** Dragon's Hoard, Thunder Vault,
  Ruby of Gargoyle and Stock Rush only take their full bet and used to error at
  anything else; Temple of Gold is a flat-bet machine whose Grand pays the whole
  meter, so a 1-credit bet simulated a 110% game the cabinet never offers. The
  bet field now locks to the required bet on those machines and starts at max
  coins on the rest.
- **Wonder Wheel below max coins shows its real edge.** The Sim Lab's model
  panel and the History page's expected-loss line used the max-coin 92.49% for
  1- and 2-coin bets; the true figure there is 70.53%.
- **Canal Royale's ±1σ follows the line count.** The Sim Lab model used the
  25-line variance at every bet; one line is about 3.6× swingier per coin.
- The Sim Lab says why Stock Rush's short sessions measure below its long-run
  RTP (bonuses left in stock when the session ends), and caps spin cap and
  session count at one million each.
- **Keyboard:** Enter on a focused link follows the link instead of spinning,
  and Space no longer spins a paid game behind the open PAR sheet.
- Wheel spins are labelled "Wheel spin" in History (they reloaded as "Base").
- A free-spin win smaller than the bet no longer gets the biggest fanfare.
- Dragon's Hoard no longer links to the hold-and-spin explainer (it has no hold
  and spin), and is described as the loosest *video* machine.
- Copy brought in line with the code: Temple of Gold's ledger says ~91% / 9%
  (exact 90.90%), Sevens Ablaze no longer promises a break-even calculator, the
  glossary's "Stock" matches the engine, the "five million spins on every
  build" claims say what the pipelines run, and the README's status, verify
  count, Featured machine and audio notes are current.
- `/learn/myths`, `/learn/volatility`, `/learn/psychology` and `/history` are
  listed for prerender instead of relying on the link crawler.

## [0.17.0] - 2026-07-14

### Added
- **Theater mode — the cabinet, full-screen and gaudy.** A ⛶ Theater button on any
  betting or free-play cabinet throws the machine full-screen: the reels and their
  big icons fill the glass, the app chrome falls away, and it's pure spectacle — a
  video slot on the Venetian floor. The teaching isn't gone, it's one finger away:
  **hold the `` ` `` key** (or press-and-hold the glass on touch) and a translucent
  *truth layer* washes over the machine — the winning paylines, the pays, and the
  full X-ray (RNG trace, near-miss callouts, live-vs-exact RTP); **tap** `` ` `` to
  pin it open. Temple of Gold shows its own cascade X-ray there instead. The whole
  cabinet scales as one block (5-reel machines fill edge-to-edge; the narrow 3-reel
  steppers, Bally and Stock Rush are framed with lit gold side-towers so they read
  as lavish cabinets, not three lonely symbols). You're never trapped: a slim ghost
  bar wakes on any movement carrying the METAINCOGNITA hub exit and an ✕, and Esc
  leaves instantly. All of it respects `prefers-reduced-motion` and returns keyboard
  focus to the button you left from. Display only — the maths, the RNG, and the
  anti-spoiler result-hold are untouched. Built test-first across 8 reviewed steps;
  the browser smoke caught and fixed an invisible-drawer bug a green unit test missed.

### Fixed
- **The jackpot sting was quieter than the bonus sting.** The two recorded stings
  shipped with hand-guessed volumes, and the guess inverted the mix: a progressive
  hit — the loudest thing that can happen on the floor — landed **1.2 dB below** a
  mere feature arming. The volumes are now *measured* rather than chosen. Rendering
  the exact synth fanfares each sample replaces and running EBU R128 loudness over
  both shows the ear-tuned synth mix puts a jackpot **+3.8 dB above** a bonus; the
  stock stings are mastered ~10 dB hotter than the synth and needed very different
  trims to sit in that same relationship. `BONUS_VOL` 0.4 → **0.28**, `JACKPOT_VOL`
  0.45 → **0.55**, which level-matches each sample to its own fanfare within 0.1 dB.
  The reasoning and the numbers are recorded in `soundBank.ts` so nobody re-guesses.

## [0.16.0] - 2026-07-14

### Fixed
- **The PAR sheet's close button was one deleted line from vanishing.** Nuxt UI
  renders a modal's × from `appConfig.ui.icons.close` (`i-lucide-x`) — a name that
  appears nowhere in our templates, so the icon scanner cannot see it, and under
  `connect-src 'self'` the runtime fetch from the Iconify API is blocked and the
  glyph renders as *nothing*. It shipped only because `index.vue` happens to name
  `i-lucide-x` for something unrelated. It is now pinned explicitly in
  `icon.clientBundle.icons`. This exact bug **was live** in the Flameout simulator,
  which had no such lucky line — its modals had no close button at all.

### Added
- **A way out — every page now exits to the floor at metaincognita.com.** Nine
  games hang off the hub and not one of them linked home: once you were inside a
  cabinet, the only way back to the floor with all the games was the browser's
  back button. `AppHubLink` is the suite's exit door — a gold **METAINCOGNITA**
  wordmark pinned to the far left of the status bar, on **every** route, never
  hidden and never confirmed. It destroys nothing (the session is persisted to
  `localStorage`), and the point of the feature is that you can *always* get out.
  It stays deliberately distinct from the **Floor** link beside it, which still
  means *this app's own machine index* — two different floors in one 36px bar is
  the collision the design turns on. The accessible name contains the visible
  wordmark verbatim (WCAG 2.5.3 Label in Name — "Meta Incognita" would have
  failed on the space), there is no `target="_blank"` (an exit, not a side trip),
  and "Session active" goes `sr-only` below 640px so the bar still fits at 390.
- **The first recorded sounds in the app — bonus and jackpot stings.** Three
  Floraphonic samples (Pixabay; `public/audio/CREDITS.md`) take over from the
  synth at the two moments the spectacle peaks, and nowhere else: a **feature
  arming** (pachislo bonus, video free spins, the Wonder Wheel topper) fires an
  alternating bonus sting, and a **jackpot** — a progressive hit, a filled
  hold-and-spin Grand, or the wheel's MEGA wedge — fires the jackpot sting. Every
  other sound in every cabinet is still synthesized.
  They are fetched and decoded lazily, never on boot, and warmed on the first
  user gesture, so a sting is in memory before it is asked for. Both respect the
  existing mute toggle and the AudioContext unlock. **A missing or undecodable
  file can never mean silence:** `playSampleNow()` returns false and the caller
  sings its synth fanfare instead — the samples are a sweetener on a cabinet that
  can always speak for itself.
- `media-src 'self'` added to the CSP. The stings are actually authorized by
  `connect-src` (they arrive via fetch + decodeAudioData, not an `<audio>`
  element), but the directive is declared anyway: it costs nothing and documents
  that this origin now serves audio.
- **Win/loss dots on the bankroll sparkline — in three colours, not two.** Every
  point on the result card's sparkline is now a dot coloured by what that spin did
  to the BANKROLL, not by what the machine called it: **green** it rose, **rose**
  no pay at all, and **amber** for the one in between — the machine flashed WIN and
  the bankroll fell anyway (a pay under the bet, or the bet handed straight back).
  That amber is the loss-disguised-as-a-win /learn/ldw-near-miss exists to expose,
  and it now shows up on the glass, spin by spin, with a legend under the line.
  `spinKind()` in bankrollSeries.ts is the single definition.
- **Dots on the X-ray's RTP sparkline too** — green while the session runs above
  the machine's exact RTP, rose while it runs below. The drift back to the dashed
  line is the house edge, drawn.

### Fixed
- **The Spin button no longer moves out from under your finger.** The result card
  was `v-if`'d out of the DOM whenever `spinning` was true and grew a chips row on
  a win, so the button beneath it jumped twice per pull — brutal when you're
  rattling Spin. The card now holds a FIXED slot in every state (idle, spinning,
  resolved, win, no-win): reserved chips row, one row deep, never wraps.
  It also now does what its own label always promised — it HOLDS the previous
  result while the reels turn. That is load-bearing, not cosmetic: `spinOnce()`
  resolves the engine and books the outcome the instant you press Spin (the reels
  are only animation, `revealDone()` flips `spinning` later), so `lastOutcome`,
  the bankroll and the history are ALREADY the new result mid-spin. Rendering them
  live would spoil the landing, so the card snapshots on each settled beat.

## [0.15.1] - 2026-07-13

### Changed
- **The whole floor is visible on arrival.** The first-run screen used to show
  the free-play Featured card and the bankroll form *only* — the other ten
  machines lived behind the session gate and appeared after "Start session," so
  a new visitor's floor looked like a one-machine floor. The Featured headliner
  and the family-grouped grid now render whether or not a session is open, and
  the curated `FEATURED_ID` (Wonder Wheel) fronts both — the headliner is no
  longer invisible to a first-time visitor.
- **The bankroll is dialed on the way into a cabinet, not at the door.** A new
  `store.enterMachine` opens the session for a visitor who hasn't started one,
  at the bankroll dialed on the setup card (now `store.pendingBankrollCents`, so
  the slider and the grid share it) — so a cold click on a betting machine can't
  dead-end at the game page's session guard. Free play still walks up with no
  session at all: `isFreePlay` is now one shared predicate rather than
  `family === 'cascade'` spelled out at each call site.

### Fixed
- **Machine cards no longer trip WCAG 2.5.3 (label-in-name).** Each card carried
  an `aria-label="Play {name}"` while visibly showing the denomination, pay tag
  and jackpot, so its accessible name didn't contain its visible label — a
  *serious* axe finding on all ten cards, latent on the in-session floor and
  newly on the landing page now that the grid greets a cold visitor. The label
  is gone: the accessible name IS the visible content, the same stance
  `FeaturedMachine` already took. Floor is back to a11y 100/100, 0 issues.

## [0.15.0] - 2026-07-10

### Added
- **Wonder Wheel — the 11th machine, a new `wheel` engine family, and the new
  Featured headliner.** The Wheel-of-Fortune 1996 archetype: a 3-reel Telnaes
  stepper whose reel-3 WHEEL symbol at MAX COINS arms a giant 24-wedge topper
  overlay (chasing bulbs, decelerating ticker, payout-scaled fanfares, honest
  landing — the engine draws first and the animation obeys). Wedges are drawn
  equal-sized and weighted unequal: the X-ray prints the full weight table
  ("looks like 4.17% · really is …"), the PAR sheet carries every wedge as its
  own row, and betting under max fires a `wheel-wasted` event the result line
  announces (a real cabinet stays quiet). Frozen exact math: 92.4880%/coin at
  max (wheel term 21.9609%), 70.5271% under max — the authentic per-coin
  cliff; MEGA 2,500 credits at 1-in-55,872 spins; verify runs 11/11.
- **The Featured slot revolves.** `FEATURED_ID` + a per-machine copy record
  replace the hardcoded Temple card: Wonder Wheel headlines, Temple of Gold
  rejoins the grid under a Cascade group (and keeps anchoring the first-run
  screen as the free-play trainer). Rotating the spotlight is a one-line
  curation change; past headliners keep their copy.

### Fixed
- **The parked engines' X-ray sections no longer ride the /game route.** The
  backlog split missed one leak: `XrayPanel` statically imported both parked
  DP modules for its Flameout/Stop-&-Lock sections. Those sections moved to a
  lazily-loaded `XrayParkedPanel`, so the chunk only fetches inside a restored
  legacy parked session.

## [0.14.0] - 2026-07-10

### Added
- **The deploy gate now boots the site.** `pnpm smoke:csp` serves the generated
  `dist/` under the REAL production `_headers`, boots it in headless Chrome
  (system browser via puppeteer-core — nothing bundled), and fails on any CSP
  violation, page error, or never-rendering page — including proof the
  `rtp.worker` loads and answers under `worker-src`. GitHub CI runs it on every
  push with `CSP_SMOKE_REQUIRE=1`. This guards the silent white-screen class
  that has bitten twice — and its negative-control test immediately caught a
  real latent bug (below).
- **`/learn/volatility` — same edge, different ride.** The eleventh learn page:
  live sd/coin (√variance) and N₀ (variance ÷ edge²) for the whole floor,
  ranked by wildness, computed from the same exact reports the PAR sheets
  print. Sevens Ablaze vs Diamond Doubler is the nearly-equal-RTP pair (a
  quarter point apart on edge, 1.2× on the ride); the floor-wide spread runs
  5.4× (Series E Multiplier's sd 13.7 vs Temple of Gold's 2.6). Glossary
  volatility/sd entries now deep-link it.

### Fixed
- **`csp-hashes.mjs` is idempotent.** It blindly appended its generated block,
  so a re-run on an already-stamped `dist/` left a stale first-match CSP being
  served (Netlify and the smoke server both honor the FIRST `/*` rule) — the
  exact silent-white-screen failure the new smoke guards. Previous runs' blocks
  are now stripped by marker before the fresh one is written.
- **Steppers and the Bally cabinets no longer clip on phones.** Their
  fixed-pixel reel windows now fit-scale (the same `useFitScale` transform the
  video slots got) instead of overflowing on narrow viewports.

### Changed
- **The house-edge page's exact math moved off the main thread.** It was the
  last page computing the four 24⁵ video enumerations synchronously in render
  (it predates the worker tranche); it now shares `useFloorReports` (rtp.worker,
  cached, sync fallback in SSG/tests) with the volatility page.

### Performance
- **Parked engines are off the boot path.** Flameout 21's crash DP and Stop &
  Lock 777's collect DP (with `simulateMachine` and their solvers, a ~130KB
  chunk) no longer load on the floor — verified live against the built site.
  They fetch only behind a restored legacy parked session or a no-Worker PAR
  view, via the new `~/engine/parked` doorway + exactRtp solver registry. The
  machine defs stay resident (History still names retired machines instantly).
- Evaluated and deliberately skipped (recorded in the backlog-close spec):
  chrome gold-title/bulb primitives (the 11 frames are bespoke on purpose),
  machine-registry merge (would couple pure-data defs to component imports),
  `useStopReelCabinet` (only one stop-reel machine remains on the floor).

## [0.13.0] - 2026-07-10

### Fixed
- **The CASCADE! overlay no longer strobes.** The celebration's color wash was a
  hard `steps(1)` cycle at ~25 color switches/sec — far over WCAG 2.3.1's
  3-flashes/sec photosensitivity cap. It is now a smooth 1.2s hue-rotating wash
  on a `::before` layer (same tri-color spectacle, zero hard flashes, and the
  burst text/zaps are no longer hue-shifted with it); reduced-motion still shows
  the static beat.
- **Video reels no longer clip on phones.** The 556px reel window of the four
  video machines scales to fit (new `useFitScale`: ResizeObserver → transform
  with compensated height) instead of silently hiding reels 4–5 inside the
  overflow-hidden chrome on narrow viewports.
- **Ruby of Gargoyle's floor card shows its "Top award 1 in X" row again.** The
  hand-maintained per-machine map in `floorIntel` had drifted (Ruby was missing);
  the id now lives on each machine def (`topAwardEntryId`), the map is gone, and
  a floor-wide test asserts every machine resolves real odds. `LockReelMachineDef`
  now extends `MachineDefBase` so future base fields can't skip it.
- **Live-progressive parity.** `simulateSession` fed only video Grands, missing
  cascade (latent — the Sim Lab currently pins static mode). The
  feed-before/after-by-family rule now lives in one `feedProgressive()` engine
  helper used by live play, `simulateMachine`, `simulateSession`, and the
  free-play driver; every floor RTP verified bit-identical after the refactor.
- **The Temple sound toggle is honest and remembered.** Mute state is reactive
  (label + `aria-pressed` update the instant you click) and persists across
  visits.
- **Leaving Temple mid-spin goes quiet.** The tumble's awaited timer chain
  cancels on unmount — no more SFX or ledger updates bleeding onto the floor
  page after navigation.

### Added
- **`/learn/psychology` — the floor's persuasion toolkit, receipts on.** LDW
  celebrations (headlined by the live 63.34% share of celebrated "wins" that
  lost money — and the note that THIS floor's payout-scaled jingles do it too,
  deliberately, beside an honest result bar), variable-ratio reinforcement
  (live pay-rate vs beat-the-bet-rate pair), engineered near misses,
  credits-as-distance, the illusion of control (pachislo as the demonstration),
  and time on device — with the floor's built-in exits (History takeaway, Sim
  Lab N₀, End session). Tenth learn card.
- **Glossary completion — 39 terms.** Seven additions the app itself now
  surfaces: RNG, pachislo, REG/BIG/JAC (History prints them), N₀ (the Sim Lab
  panel computes it), variable-ratio reinforcement, illusion of control, and
  time on device.
- **`/learn/myths` — due, hot & cold, refuted live.** Gambler's fallacy, "due"
  jackpots, and hot/cold machines, each stated in its own voice and answered by
  a seeded 250,000-spin experiment through the real Sevens Ablaze engine (in the
  rtp.worker): hit rates conditioned on the preceding streak are identical, and
  the 1-in-13,824 jackpot's gaps (549 to 42,247 spins around an expected
  ~13,824) show no schedule. Ninth learn card; the glossary gains
  gambler's-fallacy and independence entries.
- **The Sim Lab shows the math before you spin.** A live model panel (per-spin
  EV, no-bust expected end, ±1σ of luck, spins-for-the-edge-to-outgrow-luck)
  updates as the form moves, every figure labeled model vs measured — and after
  a run the ending-bankroll histogram overlays the model expected end against
  the measured mean (guidelines §2.5).
- **History speaks English and draws the lesson.** Machine names instead of ids,
  awards as "5× Winged Lion" instead of `li5`, game kinds humanized (the export
  log keeps raw ids) — and a takeaway line comparing the expected net at the
  machines' exact edges against the actual net, with luck quantified
  (guidelines §2.3).
- **The floor has a voice — all ten machines now make sound.** Four
  period-authentic synthesized voices (no audio files, CSP-clean): steppers
  thunk mechanically and rattle coins into the tray, the 1979 Bally EMs hum
  and ring a true striking bell, the video slots chime in digital arpeggios,
  and Stock Rush beeps like a Japanese parlor (with the fever jingle on a
  bonus). Reveals scale with the payout — a loss disguised as a win throws
  the same party a real machine would, while the ResultBar's net line keeps
  telling the truth; clean losses stay silent; a stocked pachislo flag stays
  deliberately silent (real machines hide it — the X-ray shows it). Global
  mute lives in the top nav and shares Temple of Gold's persisted state.
- **The game→learn loop is closed.** Every betting cabinet's sidebar now links
  to the /learn explainer for its machine (Ruby → Gargoyle's Eye, the
  hold-and-spin videos → the fill math, steppers → Telnaes, Stock Rush → the
  flag lottery), and Temple of Gold's teaching panel points at the tumble-math
  page. One `learnLink()` map, tested against every machine.
- **Glossary grew from 19 to 30 headwords** — the 11 terms the UI already used
  but never defined (bankroll, drawdown, EV, flag/stock/slip, jackpot tiers,
  multiplier, risk of ruin, sd/coin, wild). Every entry now carries an anchor
  id (`/learn/glossary#rtp`), the bottom nav gained a Glossary link, and the
  sidebar's RTP / hit-frequency / volatility labels deep-link to their
  definitions.
- **Plain-English glosses at point of use.** Bet-control fixed-bet reasons say
  *why* in lay terms, the floor cards' RTP / hit-freq / volatility / top-award
  labels carry tooltip definitions, and every Sim Lab stat card explains
  itself on hover (plus a glossary footer link).
- **An incompatible saved session now explains itself.** A storage-version
  mismatch used to silently discard bankroll/history; the floor now shows a
  dismissible notice saying the old save couldn't be carried over.
- **Four new /learn pages — the mission's biggest gaps closed.**
  *Cascades (tumble math)*: scatter pays, the shatter-fall-refill chain, the
  multiplier ladder, closed-form first-drop and Grand-trigger odds computed at
  render, and an honest account of why exact tumble RTP needs an
  absorbing-Markov DP (with a pointer to the cabinet's PAR sheet for the full
  enumeration). *Pachislo: the flag lottery*: the lottery decides / the reels
  obey — flags, stock, the ≤4-stop slip, and a live exact-RTP table for all
  six operator-key settings (~66% to over 100%). *LDWs & near misses*: the
  floor's two best tricks defined and then MEASURED — a seeded 10,000-spin
  Canal Royale experiment runs in the reader's browser and reports how many
  "wins" were net losses and how many losing spins flashed an engineered near
  miss. *Glossary*: every floor term in plain English (guidelines §2.2),
  cross-linked to the deep-dive pages. The Learn hub now lists eight topics;
  all four new routes prerender.
- **`pnpm smoke`** — serves `dist/` with the generated `_headers` (real CSP,
  real 404s, first-match-wins like Netlify), closing the documented dev/preview
  gap that once hid two production CSP bugs.
- **CSP hash guard** — the build now *fails* if a pinned runtime-injected inline
  script no longer exists verbatim in the installed `@nuxt/ui`, instead of
  shipping a CSP that would block it after an upgrade.
- **Typecheck now covers tests + scripts** (`tsconfig.tests.json`): `pnpm
  typecheck` sees all suites and `verify-floor.ts` (it surfaced 8 latent fixture
  type errors on arrival — fixed).
- **`pnpm check`** — lint + typecheck + test + verify as one gate.
- **MIT LICENSE** (a public educational repo was all-rights-reserved by default).

### Changed
- **The heavy exact math moved off the main thread.** A long-lived `rtp.worker`
  now computes `exactRtp` for the floor's X-ray cards, the sidebar/X-ray intel,
  and the PAR sheet's Math tab (each video machine is a 24⁵-state enumeration
  ≈1s — the floor used to freeze ~4s with X-ray on), and runs the LDW lab's
  10,000 seeded spins (the learn page no longer blocks first paint). Identical
  numbers everywhere — same engine code, same seeds; environments without
  workers (SSG, tests) fall back to the same math computed synchronously.
- **Netlify's deploy gate now runs the full battery** — lint + typecheck +
  tests + a 250k-spin `verify` before `generate` (was lint+test only; Netlify
  deploys independently of GitHub CI, so the expensive gates must run there
  too). Both CI and Netlify install with `--frozen-lockfile`.
- **CI enforces coverage thresholds** (statements 86 / branches 77 /
  functions 88 / lines 89 — ~2 points under the 2026-07-09 baseline, a
  ratchet against silent regression).
- **One money-formatter family.** `formatCentsExact` ("$4.00") and
  `formatCentsCompact` ("25¢"/"$1"/"$1.25") replace seven hand-rolled dollar
  renderers across the cabinets, narration, and X-ray (rendered output
  unchanged, byte-for-byte).
- **Displayed-RTP test assertions are derived, not transcribed.** The PAR
  sheet and X-ray tests compute their expected strings from `exactRtp` the
  same way the components do; the engine-side exact values are frozen in the
  machine suites (stock-rush's 0.9150131… freeze is new).
- **game.vue deduplicated.** The X-ray/PAR toolbar (copy-pasted 4×) is one
  `CabinetToolbar` component; the three bespoke page shells (byte-identical
  CSS except backdrop + sidebar width) are one `.cab-page` family.
- **First run shows the free machine first.** The floor page used to hide
  everything — including the walk-up, free-play Temple of Gold — behind the
  bankroll form. The Featured card and a /learn pointer now render above the
  gate; only the nine betting machines wait for a session.
- **The Temple grid reads honestly to screen readers.** The non-interactive
  symbol display no longer claims `role="grid"` (which implied keyboard cells
  and read the columns as transposed rows); it is an image with a summary
  label, with results announced via the live region and the X-ray trace.
- Zero-value readouts (last-win, history payouts, the inactive Bally meter
  label) brightened from near-invisible `neutral-600` to readable `neutral-400`
  — they are data, not disabled controls.
- **Internals, no behavior change** (every RTP re-verified bit-identical):
  the localStorage restore sanitizers moved out of the 965-line store into
  `app/engine/restore.ts` and the outcome narration into
  `app/utils/outcomeText.ts` (store now ~630 lines); the interactive
  Monte-Carlo hand/round drivers are shared engine helpers instead of
  duplicated between `simulateMachine` and `simulateSession`; the two PARKED
  machines' cabinets lazy-load so floor visitors stop downloading them; the
  cost-prediction property test now fails loudly on an unhandled family; stale
  "wired in a later task" comments on parked-machine code now say PARKED.
- `netlify.toml`: Node pinned to 22 (matches CI), HSTS header, a lint + test
  gate before deploy so a red push cannot ship, and the dead SPA catch-all
  rewrite removed (the preset's `/* /404.html 404` already wins).
- README: v0.12.1 status, plain-English glosses at first use (RTP, PAR sheet,
  hit frequency, lines vs ways, progressive feed), a corrected `docs/` note
  (scanned manuals are local-only, never redistributed), and a License section.

## [0.12.1] - 2026-06-19

### Added
- **Temple of Gold — the CASCADE! celebration.** A chain ≥ 2 re-win now forces a
  flashy, can't-miss beat: a strobing rainbow overlay with a giant flashing
  **CASCADE!**, the live **×N** multiplier, a screen-shake, and a dozen lightning
  bolts, plus an escalating riser + double-bell + sub-boom sound — so it's no
  longer easy to mindlessly hit spin through a tumble (reduced-motion shows it
  static, no strobe/shake).
- **A real X-ray for the cabinet.** The X-ray toggle now reveals the **last spin
  link by link** in the cabinet — every cascade chain, its symbol + count, the
  multiplier, and the cents it paid (and the Grand when it hits). Immediate, per
  spin, and the heart of the trainer.
- **PAR sheet on the cascade page**, beside the X-ray toggle — the full pay-anywhere
  paytable + the exact, computed RTP (the empty "Strips" tab is hidden for cascade;
  it opens on the Paytable tab).

### Changed
- The CascadeXray sidebar is now all-instant (explainers, ladder, per-cell odds);
  the heavy exact-RTP enumeration moved to the PAR sheet (where a brief spinner is
  expected), so the page never janks and the X-ray toggle has an obvious effect.
  Version → 0.12.1.

## [0.12.0] - 2026-06-19

### Added
- **Temple of Gold — the Featured machine; the floor is back to ten.** A new
  `cascade` engine family: a gaudy 5×4 Aztec **tumble** (the Gonzo's Quest /
  Sweet Bonanza lineage). A symbol landing **8+ times anywhere** on the grid
  pays (scatter / pay-anywhere), shatters, and the survivors fall while fresh
  symbols drop in — chaining up a **×1/×2/×3/×5/×8** ladder, all inside one bet.
  Six **golden idols** light a percent-fed **Grand** (~1 in 51,000; \$100 →
  \$1,000).
- **The floor's first FREE-PLAY machine.** A bespoke gold cabinet runs the real
  engine but never debits a balance. Instead an **honest House Ledger** shows,
  in *real dollars* (never "credits"), what a \$1/spin player **would** have fed,
  won, and lost — settling toward the true RTP — and a per-spin **trick-exposer**
  X-rays the result: **loss-disguised-as-a-win** (the #1 trick), engineered
  **near-miss**, **clean loss**, **genuine win**, and the **Grand** as the carrot
  funded by everyone's losses. The house edge is shown as a fact, inflicted on no
  one. Temple is a **walk-up** machine — playable without starting a session.
- **Exact RTP for a cascade — no Monte-Carlo in the exact path.** A memoized
  **absorbing-Markov DP** over symbol-count states computes the per-spin mean and
  variance exactly (the percent Grand folded at the meter, like the video Grand),
  with admissible probability-bound pruning and a `maxTumbles` cap for
  tractability. **RTP 90.896%**, hit frequency 35.5%; `pnpm verify` confirms it
  against a 5M-spin simulation within 3.5σ (Δrtp 0.012%).
- **Greenfield synth SFX** (`app/utils/audio.ts`): zero-file, CSP-clean Web Audio
  — whirr, win-chimes (a pentatonic climb per cascade link), shatters, drops, and
  a Grand fanfare. A visible sound toggle (default on, unlocked on first gesture),
  reduced-motion-aware.
- A **CascadeXray** teaching panel: plain-English "what's a cascade / a
  progressive / why free play", the symbol odds, the multiplier ladder, and — on
  X-ray — the exact RTP / hit-frequency / volatility / Grand odds, computed live
  (a real enumeration), deferred so the page never janks.

### Changed
- `FLOOR` is ten again (`TEMPLE_OF_GOLD` added; Flameout 21 + Stop & Lock 777 stay
  parked). og-image (svg + regenerated png), social/OG meta, README, and `verify`
  read **ten**. Version → 0.12.0. 526 tests; verify 10/10; a11y 100/100 (desktop +
  mobile); production-CSP console verified clean (the synth audio and the exact
  enumeration both run under the hardened CSP).

## [0.11.1] - 2026-06-19

### Changed
- **Stop & Lock 777 parked — the floor is back to nine.** The shipped hold-and-spin
  cash-collect machine, plus a follow-up spins-economy redesign (3-reel, $1/spin,
  free-spin snowball, a stop-the-777 luck multiplier — explored on the
  `lock-reel-kitsch` branch), both came out technically sound and exact-RTP-verified
  but never felt *fun* enough as a slot. The honest, recurring lesson — the same one
  that parked Flameout 21 — is that inventing a genuinely fun *new* slot is hard when
  the math has to favor the house. Moved `STOP_AND_LOCK_777` from `FLOOR` to `PARKED`
  (now `[FLAMEOUT_21, STOP_AND_LOCK_777]`) — kept resolvable + tested, off the floor.
  Removed the Featured card + the `lock-reel` family group; og-image (svg + regenerated
  png), social/OG meta, README, and `verify` read **nine** again. The code and design
  specs are preserved (the redesign on `lock-reel-kitsch`) for a possible future revisit.

## [0.11.0] - 2026-06-18

### Added
- **Stop & Lock 777 — the Featured machine; the floor is back to ten.** A new
  `lock-reel` engine family: a player-stopped **hold-and-spin cash-collect**
  cabinet (the genre of Lightning Link / Dragon Link / Buffalo Gold), the floor's
  brushed-steel "big daddy" corner machine. Five reels spin nonstop over a 5×4
  grid; you press **STOP** to lock each reel left to right, and every locked cash
  symbol + fixed prize **banks** — nothing is ever wiped out (no bust, no crash).
  When all five are stopped you collect the bet-scaled sum.
- **The 777 bonus is a *real* hold-and-spin, not a re-roll.** Lock three vault-7s
  in one pass and the bonus fires: everything held stays put and every still-empty
  cell respins off **dedicated, ~25× denser bonus reels**, so cash genuinely keeps
  locking. Any new lock resets the respins; the trigger's 7s are sticky and
  upgrade. Filling the whole 20-cell grid awards the **GRAND** — a rare-but-
  reachable dream (~1 in 10,600 rounds), not a showcase you can never hit.
- **Exact RTP 94.5073%/coin** ($0.25 denom, 1–20 coins), computed by the
  `lockReelExactRtp` derivation (base collect + a full bonus-fill DP) and frozen
  in tests; the seeded multi-million-round sim converges inside `verify`'s 3.5σ
  band. Value sits in real bonus locking and the GRAND, not flat sticky-7 upgrades.
- **Bespoke big-daddy cabinet** (its own full-page `GameReelLockReel`): gold bezel
  over brushed steel, three giant vault-7s as the bonus meter, a beveled-chrome
  5×4 grid, and five 3-D metal STOP keys. An **X-ray** surfaces per-reel cash EV,
  the 3-seven trigger odds, and the bonus EV; the **PAR sheet** shows the full
  cash-collect paytable and derivation. The skill-stop interaction is real even
  though every stop is an honest uniform draw (the pachislo stance).
- Floor screen restores the **Featured** card (now Stop & Lock 777), adds the
  `lock-reel` family group, and reads "Ten authentic machines"; floor-card label
  "Stop & Lock", marquee art, and chrome theme entries added.

### Changed
- og-image (svg + regenerated png), social/OG meta, the README, and `verify` now
  read **ten** machines; `verify` iterates all ten and passes. Flameout 21 stays
  `PARKED` (resolvable + tested, off the floor); `PARKED` is now just Flameout 21.

## [0.10.1] - 2026-06-18

### Changed
- **Flameout 21 parked — the floor is back to nine machines.** The
  blackjack-meets-crash game was a good exercise but isn't fun as a slot: a
  risk-free cashable launch at a real (sub-100%) RTP forces low payoff for high
  risk (surviving the whole gauntlet on a weak hand nets a few cents), which
  doesn't read as Vegas-y. It's removed from the selection screen, the Sim Lab
  list, and `verify`.
- **The code is kept, not deleted.** Flameout 21 stays in the repo and is still
  resolvable + covered by its tests (the store resolves a new `ALL_MACHINES` =
  `FLOOR` + `PARKED`); it's simply off the floor. A fuller rework (every launch
  ≥ ×1.0, cash-out gated to reel 3, reworked DP, rocket chrome, sidebar result
  card) is preserved on the `flameout-21-parked` branch for a possible revisit.
- og-image, social meta, and the README updated to nine machines.

### Lesson
- The stop-the-reels dynamic (constantly spinning reels you stop yourself) is
  fine and reusable — see pachislo (Stock Rush). What failed was pairing it with
  a crash economy: at a real RTP, "climb then lose it all" can't pay off the risk.
  A future stop-the-reels game should pair the dynamic with a *collecting* payoff
  (hold-and-spin lock, line wins, a real bonus), not a lose-it-all gamble.

## [0.10.0] - 2026-06-17

### Changed
- **Flameout 21 — a blackjack-meets-crash game — replaces Lucky 21** in the
  `blackjack-reel` family (the floor's tenth machine; the floor is still ten
  machines). The stop-the-reels chassis is reborn as an Aviator-style crash
  game:
  - The two-card deal (reels 1–2, which never crash) sets a **launch
    multiplier** and a climb **velocity** by hand value — closer to 21 launches
    higher and climbs steeper; a 2-card natural launches highest.
  - Reels 3–5 each **climb** (multiplier ×= velocity) or **crash** (lose it
    all), with the crash share escalating ~20% → 33% → 43%.
  - **Cash out any reel** to bank `bet × multiplier`, or ride a hot hand and
    top out by surviving all five.
- **Recalibration to ~97% RTP** (the Aviator standard) under optimal cash/climb
  play — exact `rtpPerCoin` 96.9591%. Because reels 1–2 never crash a player can
  always cash the launch risk-free, so RTP ≥ E[launch]; the launch table
  therefore averages below ×1.0 and the profit comes from the climb. The
  `blackjackReelExactRtp` DP enumerates the two-card deal distribution into a
  closed-form climb/crash policy; the seeded sim cross-check converges within the
  3.5σ band.
- **Dynamic rocket side-chrome + altitude marks** flank the cabinet, rising with
  the climb, and an **in-page result card** replaces the centered result modal
  (the side rockets stay visible at the payoff). The PAR sheet and X-ray now read
  in crash terms (launch/velocity, per-reel crash odds, live EV cash vs climb).
- **Flashy 3-across kitsch floor**: the slot picker is now a three-column neon
  grid with chase-light bulb trim, per-family accents, big glyphs, hover
  lift+glow, and paylines/ways badges; Flameout 21 is the featured machine.

### Fixed
- **Sim Lab now runs Flameout 21.** `simulateSession` implements the
  `blackjack-reel` (crash) family instead of throwing — one paid spin per hand,
  the ante charged once, and the closed-form optimal cash/climb policy driving
  the run (mirroring the convergence sim). Picking Flameout 21 in the Sim Lab
  produces full risk-of-ruin / survival / drawdown / sample-trajectory output;
  its empirical RTP tracks the exact 96.9591% DP behind the house-edge figure.

## [0.9.0] - 2026-06-16

### Added
- **Lucky 21 — Blackjack Bonus**: a true 2-card natural (A + ten-value) ends the
  hand into an optional double-or-nothing gamble on a spinning chromed reel:
  - **STOP** spins the reel for a fair 50/50 outcome: ×2 doubles the amount on
    the line, BUST forfeits it all.
  - **CASH OUT** locks the guaranteed natural payout without risking the gamble.
  - Capped at 3 consecutive doubles (×1 → ×2 → ×4 → ×8); a ladder rung lights
    at each successful double so the player always sees their position.
  - The bonus is RTP-neutral: the fair coin-flip EV equals the forfeited amount,
    so it neither raises nor lowers the machine's RTP.
  - A result-modal gamble chip confirms the final outcome (BUST or the doubled
    amount); X-ray labels the natural correctly throughout the sequence.

### Changed
- **Lucky 21 reel escalation rebalance**: danger and bonuses now scale correctly
  3→4→5, with BUST symbols scattered for drama rather than front-loaded:
  - Reel 3 (lock-in bonus, no cards): 6 BUST + ×2/×3 multipliers + −3 safe room.
  - Reel 4 (mix): 13 BUST + ×3/×5 multipliers + −3 safe room + cards.
  - Reel 5 (big): 20 BUST + ×5/×10 multipliers + cards; surviving reel 5 qualifies
    for Five-Card Charlie.
- **Recalibration**: RTP 90.0255% (was 89.9977%), `naturalPay` 5, Five-Card
  Charlie ≈ 0.77%, house edge ≈ 9.97%. The `blackjackReelExactRtp` DP covers the
  gamble branch; seeded sim cross-check converges within the 3.5σ band.

## [0.8.0] - 2026-06-15

### Added
- **Hit or Bust** — a new machine and a new engine family, `blackjack-reel`
  (the floor's tenth machine). Press-your-luck blackjack reimagined as a
  five-card reel game:
  - Ante a bet; the machine deals two cards, then you **Hit** (reveal the next
    card) or **Stand** (lock the payout) across up to five reels. No dealer —
    you play a scaling paytable by final hand value (21 best, then 20/19/18;
    bust pays nothing).
  - **Additive multiplier cards** (×2 + ×3 = ×5) that contribute nothing to the
    total but scale the payout — tempting you to hit even a strong hand.
  - **Five-Card Charlie** bonus for surviving all five cards, and a rare
    **Bust-Save** that voids one busting card in place so the run continues.
  - **Exact RTP under optimal stopping**: a backward-induction DP over the
    state `(cards drawn, hard total, aces, multiplier sum, save held)`
    enumerates the whole decision tree. Calibrated to 89.9977%; a
    simulate-under-optimal cross-check converges (89.9858% sim, Δ 0.0120%).
  - **PAR sheet** renders the DP-derived hit/stand strategy table and the exact
    bust / Five-Card-Charlie odds; **X-ray** shows the live EV(hit) vs
    EV(stand) at each decision.
  - Bespoke **green-felt card-room chrome** (gold table trim, ♠♥♦♣ corner
    ornaments, chip stacks, neon "HIT OR BUST · 21" sign) — the tenth chrome
    module, via the v0.7.0 chrome system.

### Fixed
- PAR strategy table is now card-count-aware and derived entirely from the DP,
  so it can never contradict the live X-ray (it previously queried the DP with
  card arrays that didn't sum to the stated total). The Bust-Save note now
  correctly reads a null stand-threshold as "HIT on all hard totals" instead of
  "no change".
- Hit or Bust multiplier badge overstated the multiplier by one (showed ×3 while
  the hand paid ×2); it now matches the payout's `max(1, multSum)`.
- Accessibility on the Hit or Bust game screen → 100/100: empty card slots
  carried `aria-label` with no role (now `role="img"` in a `role="group"`
  row), and the X-ray EV footnote met contrast (neutral-400).
- Bet + Deal/Hit/Stand controls wrap on narrow viewports instead of clipping
  the Hit/Stand buttons off-screen.
- `pnpm verify` (and `simulateMachine`/`exactRtp` plumbing) now covers the
  `blackjack-reel` family — the floor verification reports all ten machines.

### Changed
- og-image alt, README, social meta, and the floor intro now read "ten
  machines"; `pnpm verify` covers 10.

## [0.7.0] - 2026-06-14

### Added
- Per-machine decorative cabinet chrome: every machine's reel window is now
  wrapped in a bespoke, gaudy, themed frame. Nine hand-crafted chrome modules:
  - **Ruby of Gargoyle** — gothic stone ring, cathedral arches, bobbing
    gargoyles, Gargoyle's Eye, crimson breathing glow.
  - **Stock Rush** — triple-neon tube frame, kanji big-win sign, chasing
    bulbs, torii ⛩️ and lucky cat 🐱.
  - **Canal Royale** — baroque carnival gold scrollwork, masquerade masks 🎭,
    fluted gold rails, shimmer sweep.
  - **Dragon's Hoard** — fire-breathing dragon 🐉 with soft flame flicker,
    emerald scale-arc border, coin row 🪙.
  - **Thunder Vault** — riveted brushed-steel frame, SVG lightning bolts,
    vault-dial motif, violet/electric-blue glow.
  - **Diamond Doubler** — frosted ice facets, silver rails, prismatic gleam
    sweep, cool restrained sparkle.
  - **Sevens Ablaze** — layered flame shapes licking up from the base, ember
    dots, charred dark frame, hot red/orange glow.
  - **Series E 3-Line** — warm brass gradient, bell finial 🔔, cream bakelite
    corner inlays, tungsten glow; the least animated (period-correct calm).
  - **Series E Multiplier** — same Bally era, cool turquoise + chrome,
    red ×2/×3 multiplier numerals as side ornaments; deliberately distinct
    from the 3-Line so the two Ballys no longer look identical.
- `<GameMachineChrome>` wrapper component: injects per-machine palette as CSS
  variables (`--chrome-accent/secondary/glow/backdrop`) + a radial stage
  backdrop; resolves the active machine's chrome module via a registry.
- `chromeFor()` registry + `DefaultChrome` fallback: future games get per-
  machine chrome by dropping in one `.vue` module and one registry line;
  unknown machines fall back automatically to the accent-framed default.
- Global `prefers-reduced-motion` guard in `main.css`: all chrome ambient
  animation is suppressed with a single `@media` rule so the guard applies to
  every present and future module automatically.

### Notes
- Reels, controls, bet logic, and the engine are **completely unchanged**.
- All chrome is `aria-hidden` + `pointer-events:none` — no accessibility
  regressions; a11y audit remains 100/100.
- CSS/SVG-only hand-built art: no external images, no CSP violations.
- Ambient keyframe motion is subtle throughout (brightness ≈1↔1.1,
  translateY ≤2–3px, opacity glows, durations 3–6s ease-in-out); no
  strobing or rapid blinking anywhere.

### Changed
- Test suite: 363 tests (was 357 at v0.6.0).

## [0.6.0] - 2026-06-14

### Added
- Sim Lab (`/sim-lab`, top-level nav): risk/bankroll Monte-Carlo lab. Runs
  thousands of sessions against any of the nine machines in a Web Worker (UI
  stays responsive; live progress bar + cancel returning partial results). Each
  session plays from a starting bankroll at a fixed bet until bust or a spin
  cap. Headline stats: risk of ruin, median/mean ending bankroll, % ended
  ahead, avg session length, avg max drawdown, empirical RTP, house edge. Four
  inline-SVG charts: survival curve, ending-bankroll histogram, sample session
  trajectories, max-drawdown histogram.
- Learn section (`/learn` index + four topic pages, top-level nav): layered
  "intuition + one live number, then a collapsible rigorous derivation with
  live tables" explainers, all driven by live machine data.
  - **House edge** — floor-wide RTP/house-edge table via `exactRtp()`.
  - **Telnaes virtual reels** — virtual vs physical reel weight mechanics; the
    combined 3-reel jackpot squeeze (~1 in 31,104 virtual vs 1 in 10,648
    physical on Diamond Doubler).
  - **Hold-and-spin** — Ruby of Gargoyle respin-reset as an absorbing Markov
    chain (P(fill)=2.35%, E[final]=10.19 cells).
  - **Gargoyle's Eye** — the additive ×N multiplier gem: ×2.5 expected added
    multiplier; additive ×5 vs multiplicative ×6.
- Engine: `app/engine/sessions.ts` — `simulateSession`, `aggregateSessions`,
  `createSimLabRun` reuse the existing per-spin primitives (`spin`,
  `nextSpinCost`, `initMachineState`); `simulateMachine` is untouched.
- Deploy: CSP extended with `worker-src 'self'`; `/sim-lab` and all `/learn/*`
  routes added to `nitro.prerender.routes`; worker verified loading under the
  production CSP (no blob URL, no CSP violation).

### Changed
- Nav is now **Sim Lab / Learn / History** (was History only).
- Test suite: 357 tests (was 325 at v0.5.0).
- Social meta descriptions updated to reflect Sim Lab and /learn capabilities.

## [0.5.0] - 2026-06-14

### Added
- Ruby of Gargoyle: a gothic hold-and-spin jewel machine (video family, ninth on
  the floor) with the Gargoyle's Eye multiplier gem — ×2/×3 faces that ADD and
  scale the collected ruby credits at collect; the Grand pays clean.
- Engine: orb values may be credit gems or multiplier gems; the exact-RTP feature
  moments condition on the multiplier-cell count and provably reduce to the
  credit-only closed form (Thunder Vault's frozen math is unchanged).
- Docs: future-games roadmap (blackjack-reel "Five Card Charlie", crash/cash-out,
  4-tier progressives) and a README "Future variants" section.

### Changed
- og-image, README, and social meta now read "nine machines"; `pnpm verify`
  covers 9 machines.
- Content-security policy hardened: inline scripts hash-pinned, no
  `unsafe-inline`, `object-src 'none'`.
- Restore is explicitly prototype-pollution-guarded; stepper virtual maps must
  cover every physical stop; reel count is tracked reactively.
- Reel surfaces share a `GameReelColumn` component + `useReelSymbols`
  composable (deduplication, no behaviour change).

### Fixed
- Win display: stepper "count" wins (e.g. cherries) no longer count a wild on
  the line as the paying symbol — a wild neither inflates the chip count nor
  lights a non-winning cell (the engine pays the literal symbol only).
- Bally multi-line hit frequency is computed over the joint reel-stop
  distribution; treating paylines as independent had under-reported it.
- Held result, payline drawing, and winning-cell glow reflect the actual
  matched run rather than the full payline; feature wins no longer emit a
  stray "0" chip and scatter wins glow their real grid cells.
- Dual progressive payouts are floored, preserving the integer-cents wallet
  invariant even for a corrupt restored meter.

## [0.4.0] - 2026-06-13

### Added
- Slot-machine reel presentation: filled-duotone symbol icons, vertically
  spinning reels with staggered ease-out (reduced-motion snap), drawn paylines
  with winning-cell glow and gutter line numbers, a held result bar (gross win,
  bankroll, literal per-line chips, bankroll sparkline), a per-machine marquee,
  and a denomination tag. Presentation only — the engine, RTP, and money model
  are unchanged (a display `icon?` field was added to symbol metadata).

## [0.3.0] - 2026-06-12

### Added
- Playable UI: casino floor with family-grouped machine cards and X-ray intel,
  per-family game surfaces (video lines/ways/hold-and-spin board, stepper
  payline glass, Bally dual alternating progressive meters, pachislo with
  HUMAN stop presses and visible slip), PAR-sheet modal with the exact-math
  derivation, X-ray side panel (labeled RNG trace, near-miss callouts,
  session-vs-exact convergence sparkline, machine internals), history page
  with text export.
- Session store: single-wallet cents model, atomic spins, versioned
  localStorage persistence with sanitize-on-load, EXACT mid-feature restore,
  per-machine progressive meters that persist across sessions, pachislo
  operator key (six computed odds levels).
- Engine seams: optional player presses on spinPachislo, nextSpinCost,
  pure nearMisses module (provably non-payout-affecting).

### Changed
- verify-floor: pachislo sub-runs 10 → 20; hit frequency now banded too.
- CI enforces engine purity (no UI imports under app/engine).

## [0.2.0] - 2026-06-12

### Added
- Video family: anchored line evaluation (25-line geometry), 243-ways evaluation,
  scatter pays, free spins (multipliers + retriggers), hold-and-spin with orb
  values and a percentage-fed Grand progressive.
- Pachislo family: /16384 flag lottery, stock queues that never lose a flag,
  deterministic skill-stop control (slip ≤ 4) exhaustively verified win-free
  without a flag, REG/BIG bonus rounds with increased-odds interludes, six
  operator odds levels.
- Machines: Canal Royale (92.4559%), Dragon's Hoard (93.9950%), Thunder Vault
  (90.2948% @ Grand reset), Stock Rush (66.0012%–120.0028% by level) — floor
  complete at 8.
- Exact math: full 24⁵ video cycle enumeration with analytic feature moments
  (Wald, branching second moments, absorbing Markov chain); pachislo renewal
  closed form; all frozen values reproduced from the plan calibration.
- `SpinOutcome.gameKind`/`coinsIn`/`featureEvents`; simulator v2 counts cycles,
  drains in-flight features, and takes a pachislo `oddsLevel`.

### Changed
- Family dispatch uses exhaustive switches with never-checks.
- `SimResult.hitRate` renamed to `hitFrequency`.
- Vitest engine suites run in the node environment.
- `verify-floor`: 8 machines, NaN-guarded args, pachislo block-empirical sigma,
  jackpot-column footnote.

### Fixed
- `exactRtp` rejects out-of-range coin levels.

## [0.1.0] - 2026-06-12

### Added
- Project scaffold: Nuxt 4 SPA with family conventions (pnpm, @nuxt/ui,
  Tailwind 4, Pinia, Vitest, Netlify static preset, strict CSP).
- Headless engine (`app/engine/`): seeded mulberry32 RNG, award matching,
  uniform-stop Bally-EM evaluator, Telnaes virtual-reel stepper evaluator,
  FO-5140 progressive controllers (dual toggle / single / percent feed),
  exact-RTP enumeration with variance and per-entry breakdown, machine
  validation, seeded batch simulation.
- Four calibrated machines with frozen exact math: Diamond Doubler
  (94.7442%), Sevens Ablaze (94.4881% @ reset), Series E 3-Line (89.0351%),
  Series E Multiplier (89.1264% @ 3 coins).
- Verification: frozen-calibration tests, chi-squared RNG/distribution
  tests, 3.5-sigma convergence suite, `pnpm verify` floor report CLI.
