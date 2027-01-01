// app/utils/machineStory.ts
// The real history behind each machine, and slots in general, for the Story
// overlay. Dates that sources disagree on are given loosely, on purpose.

export interface MachineStory {
  /** the real machines this one comes from */
  roots: string
  /** what that kind of machine changed for players or casinos */
  changed: string
  /** which moment of SLOT_TIMELINE this machine belongs to */
  era: string
}

export interface TimelineEntry { id: string, when: string, title: string, text: string }

export const SLOT_TIMELINE: readonly TimelineEntry[] = [
  { id: 'cards', when: 'Early 1890s', title: 'Poker on five drums', text: 'Sittman and Pitt of Brooklyn built a machine that dealt poker hands on spinning drums. It could not pay out by itself: a good hand won you a free beer or a cigar from the bar.' },
  { id: 'liberty', when: 'Late 1890s', title: 'The Liberty Bell', text: 'Charles Fey of San Francisco cut it down to three reels and a few symbols, simple enough for the machine to pay winners itself. Three bells paid the top prize: 50 cents.' },
  { id: 'fruit', when: 'Early 1900s', title: 'Cherries and BARs', text: 'Some machines gave out fruit-flavored gum to get around gambling laws. The cherries come from the flavors, and the BAR comes from a picture of a pack of gum.' },
  { id: 'electric', when: '1963', title: 'Electricity arrives', text: 'Bally\'s Money Honey ran its reels and payouts electrically. A big coin hopper let it pay up to 500 coins with no attendant, and the shower of coins became part of the show.' },
  { id: 'giants', when: '1960s and 70s', title: 'The giants', text: 'Casinos put enormous machines, often called Big Berthas, by their doors to stop people walking past. Crowds loved them. Their top prizes were close to impossible to win.' },
  { id: 'video', when: '1976', title: 'Reels on a screen', text: 'The Fortune Coin Company showed its reels on a 19-inch Sony television and tried them out at the Las Vegas Hilton. Players took a while to trust reels they could not touch.' },
  { id: 'virtual', when: '1984', title: 'The hidden reel', text: 'Inge Telnaes was granted a patent for letting a computer pick the stop from a much longer list than the reel shows. Jackpots could now be far rarer than the reels made them look.' },
  { id: 'megabucks', when: '1986', title: 'Linked jackpots', text: 'IGT\'s Megabucks joined machines all over Nevada to one shared jackpot. In March 2003 one player at the Excalibur won $39.7 million, still the record.' },
  { id: 'bonus', when: '1996', title: 'The bonus round', text: 'WMS\'s Reel \'Em In gave American video slots a second-screen bonus game, and IGT\'s Wheel of Fortune put a real spinning wheel on top. Waiting for the bonus became the point.' },
  { id: 'features', when: '2010s to today', title: 'Video games that pay', text: 'Giant symbols, coins that lock in place, pots that swell and houses that get built. The screens tell a story, while a random draw decides everything, as it always has.' }
]

export const MACHINE_STORIES: Readonly<Record<string, MachineStory>> = {
  'wonder-wheel': {
    era: 'bonus',
    roots: 'It comes from IGT\'s Wheel of Fortune, which reached casinos in 1996: an ordinary three-reel slot with a big prize wheel on top, licensed from the TV show.',
    changed: 'Everyone nearby could see and hear the wheel, so one player\'s bonus became a show for the whole row. It also made famous-name machines normal. Movies, TV shows and pop stars followed.'
  },
  'sugar-town': {
    era: 'features',
    roots: 'It comes from the building games led by Huff N\' Puff, where a wolf and three little pigs turn straw houses into sticks and then bricks.',
    changed: 'These games gave players something to look after. A half-built street makes it hard to walk away, even though the next spin has no idea the street is there.'
  },
  'thunderhoof': {
    era: 'features',
    roots: 'It comes from Buffalo, which Aristocrat released in 2008, and the many herd games that followed it.',
    changed: 'A fourth row takes the ways to win from 243 to 1,024, and wilds that multiply each other make a few free games enormous. The price is hidden in the ordinary spins, which have to pay a little less to cover them.'
  },
  'high-roller-row': {
    era: 'features',
    roots: 'It comes from the board-game slots that began in the late 1990s, when WMS put Monopoly on the slot floor. Big, tall versions with dice to roll are still among the busiest seats in Las Vegas.',
    changed: 'A bonus became a place to travel through instead of a prize to be handed. You can see the best square coming, and that makes just missing it feel personal. The dice have no idea where you are.'
  },
  'yeti-peak': {
    era: 'features',
    roots: 'It comes from the giant-symbol games of the 2010s, where several reels lock together and turn as one enormous reel.',
    changed: 'Bigger, taller screens needed something big to show. One giant symbol fills nine spaces with a single draw, so a very ordinary event looks like a miracle.'
  },
  'potion-party': {
    era: 'features',
    roots: 'It comes from the pot-collecting games found all over today\'s floors, where coins fly up from the reels into three pots above them.',
    changed: 'The pots grow as you play, so people look for a machine whose pots are already fat. On this one, as on many real ones, the size is decoration and the odds never move.'
  },
  'canal-royale': {
    era: 'video',
    roots: 'It comes from the multi-line video slots that filled casinos in the 1990s and 2000s. Once reels were only pictures, there was no reason to stop at one line or three.',
    changed: 'More lines meant more small wins, and more wins smaller than the bet. The penny machine arrived too: a penny a line sounds cheap, until you count the lines.'
  },
  'dragons-hoard': {
    era: 'video',
    roots: 'It comes from Aristocrat, the Australian company whose Reel Power games threw out paylines. Matching symbols on reels next to each other pay wherever they land.',
    changed: 'With three rows on five reels there are 3 × 3 × 3 × 3 × 3 = 243 routes across the screen, which is where the "243 ways" on the glass comes from.'
  },
  'thunder-vault': {
    era: 'features',
    roots: 'It comes from the hold-and-spin games made famous by Aristocrat\'s Lightning Link in the mid-2010s. Special symbols lock in place while everything else spins again.',
    changed: 'The bonus became the main event. To pay for it, ordinary spins give back less, so long dry spells are part of the design.'
  },
  'ruby-of-gargoyle': {
    era: 'features',
    roots: 'It belongs to the second wave of hold-and-spin games. Once every casino had one, makers added twists. Here a special gem multiplies everything you have collected.',
    changed: 'Multipliers turned one feature into two hopes: fill the board, and hope for a big number too. The average hardly changes, but the best stories get much better.'
  },
  'temple-of-gold': {
    era: 'features',
    roots: 'It comes from the tumbling games that grew up online around 2010, with NetEnt\'s Gonzo\'s Quest the best known. Winning symbols vanish and new ones fall into the gaps.',
    changed: 'One bet can win again and again, so a single spin has its own little plot. Those extra wins are not a gift: they are already counted in what the game pays back.'
  },
  'diamond-doubler': {
    era: 'virtual',
    roots: 'It comes from IGT\'s Double Diamond, one of the best-known three-reel slots ever made. Its wild symbol doubles a win, and two of them multiply it by four.',
    changed: 'It is the plainest use of the hidden reel. You see 22 stops, the computer picks from 72, and the best symbols are on far fewer of those than their place on the reel suggests.'
  },
  'sevens-ablaze': {
    era: 'virtual',
    roots: 'It comes from Bally\'s Blazing 7s, the flaming-sevens machine with its own growing jackpot, a fixture of the dollar aisles for decades.',
    changed: 'Each bank of machines had a jackpot small enough to be hit fairly often. Players could watch it climb and feel it was due. It never is, but there is a size at which it becomes a good bet.'
  },
  'stock-rush': {
    era: 'features',
    roots: 'It comes from Japan. In 1964 the Olympia Star put a stop button under every reel, and that touch of skill helped it win government approval. Its descendants are called pachislo.',
    changed: 'You really do stop the reels, but a lottery has already decided what you may win. The "stock" machines of the early 2000s could also hold wins back and hand them over later.'
  },
  'big-lulu': {
    era: 'giants',
    roots: 'It comes from Super Bertha, a giant built in 1973 with eight reels of 20 symbols each. It took at least $10 a pull and offered $1 million, a fortune then as now.',
    changed: 'Its real job was to be looked at. A giant by the door stopped people on the sidewalk and brought them inside. With 25.6 billion ways for the reels to stop and only one that paid the million, the casino could offer it without losing sleep.'
  },
  'series-e-3line': {
    era: 'electric',
    roots: 'It is modeled on a real Bally dollar machine, the E-1202. The reels, lines and cabinet follow Bally\'s own parts catalog. Where the symbols sit and what they pay are our own design. By the end of the 1960s Bally was selling most of the world\'s new slot machines, by its own count.',
    changed: 'Series E put a small computer inside a mechanical machine. The reels still stop where they stop, with 22 honest positions each. The computer only reads them and pays.'
  },
  'series-e-multiplier': {
    era: 'electric',
    roots: 'It is modeled on a real Bally dollar machine, the E-1203, from the same family as the 3-Line. The reels and cabinet follow Bally\'s own parts catalog. Where the symbols sit and what they pay are our own design.',
    changed: 'It pays more for each extra coin and saves the jackpot for the third. That simple nudge to bet the most is still on casino floors today.'
  }
}
