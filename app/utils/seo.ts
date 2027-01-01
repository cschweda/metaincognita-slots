// What search engines, link previews and AI assistants are told about each page.
// One table feeds the page tags, the sitemap and llms.txt, so they can't disagree.
import { FLOOR } from '../machines'

export const SITE = 'https://slots.metaincognita.com'
export const SITE_NAME = 'Slots Simulator'
const FIRST_PUBLISHED = '2026-06-12'

export interface PageInfo {
  title: string
  /** 160 characters at most: search results cut off the rest. */
  description: string
  /** Shows only the visitor's own play, so there is nothing for a searcher to find. */
  personal?: true
}

export const PAGES: Record<string, PageInfo> = {
  '/': { title: 'Slots Simulator: play money, real math', description: 'Play seventeen slot machines free, with no real money. See the true odds, the payback and the tricks behind each one, and learn the math the casino hides.' },
  '/back-room/': { title: 'The back room: three slot machines from the 1970s', description: 'Behind the bead curtain: two 1979 Bally machines, the giant Big Lulu, and photographs of Las Vegas in 1972. Click a machine to pull its handle.' },
  '/sim-lab/': { title: 'Sim Lab: test a slot machine over thousands of visits', description: 'Pick a machine, a bankroll and a bet, then run thousands of pretend visits. See how often the money runs out, how long it lasts, and compare two machines.' },
  '/learn/': { title: 'Learn how slot machines work', description: 'Fourteen plain-English lessons on slot machines: house edge, virtual reels, near misses, volatility, bonus features, and why no machine is ever due.' },
  '/learn/house-edge/': { title: 'House edge: the casino\'s cut on a slot machine', description: 'Every slot machine keeps a slice of each dollar bet. See the house edge of all seventeen machines here, worked out exactly, and how slowly it shows.' },
  '/learn/telnaes-reels/': { title: 'Telnaes virtual reels: how three reels hide long odds', description: 'The 1984 patent that let a computer pick the stop, so three ordinary reels could hide a rare jackpot and show you far more near misses.' },
  '/learn/hold-and-spin/': { title: 'Hold and spin: how often the board really fills', description: 'The bonus where symbols lock and the spins reset, worked out step by step: how often the board fills, and what the feature is worth.' },
  '/learn/gargoyles-eye/': { title: 'Gargoyle\'s Eye: what a multiplier gem is worth', description: 'When multipliers add up instead of multiplying, a big number on a gem is worth less than it looks. The exact math from Ruby of Gargoyle.' },
  '/learn/cascade-tumble/': { title: 'Cascading slots: how tumbles pay, and the odds', description: 'Winning symbols vanish and new ones fall in, so one bet can pay several times. How cascades work, and why their exact odds are hard to work out.' },
  '/learn/pachislo/': { title: 'Pachislo: do the stop buttons matter?', description: 'On a Japanese pachislo machine you stop each reel yourself, but a hidden lottery has already decided. How much skill is left, in numbers.' },
  '/learn/ldw-near-miss/': { title: 'Losses disguised as wins, and the near miss', description: 'Many slot "wins" pay back less than the bet, and near misses are built in. Both tricks measured live over ten thousand spins.' },
  '/learn/myths/': { title: 'Slot machine myths: due, hot and cold', description: 'Is a slot machine ever due? Do they run hot or cold? A quarter of a million spins test the best-known slot machine myths.' },
  '/learn/psychology/': { title: 'The psychology of slot machines', description: 'Celebrated losses, unpredictable rewards, credits instead of dollars, buttons that steer nothing: how slot machines keep people playing.' },
  '/learn/volatility/': { title: 'Volatility: same payback, very different ride', description: 'Two slot machines can pay back the same share and feel nothing alike. What volatility means, with every machine here ranked by how wild it is.' },
  '/learn/big-jackpot/': { title: 'What a 1 in 25.6 billion jackpot is worth', description: 'Big Lulu offers $1,000,000 for a $10 pull. What odds of 1 in 25.6 billion mean in years and dollars, and why a bigger prize would not help you.' },
  '/learn/dice/': { title: 'Dice have no memory: why a number is never due', description: 'Two fair dice thrown 200,000 times. However long you have missed a number, the next roll has exactly the same odds.' },
  '/learn/up-to/': { title: 'What "up to ×27" means on a slot machine', description: 'The biggest multiplier on the sign is real, but it turns up in 1 free game in 13,824. How to read the words "up to" on any slot machine.' },
  '/learn/glossary/': { title: 'Slot machine glossary in plain English', description: 'RTP, volatility, hit frequency, PAR sheet, virtual reels and the rest of the slot machine words, each explained in plain English.' },
  '/game/': { title: 'Play a slot machine and see its odds', description: 'Play free with pretend money, and open the X-ray at any time to see the machine\'s true odds, payback and reel maps.' },
  '/history/': { title: 'Your session history', description: 'Every spin of your session: what you bet, what came back, and what the math expected. Kept only in your own browser.', personal: true },
  '/trophies/': { title: 'Your passport and trophies', description: 'A stamp for every machine you play, trophies for learning how they work, and postcards from your nights out.', personal: true },
  '/night/': { title: 'Your postcard from a night out', description: 'How your night at the casino went, beside a thousand other people who made the same bets.', personal: true }
}

const withSlash = (path: string): string => path.endsWith('/') ? path : `${path}/`

export interface PageSeo extends PageInfo { url: string }

/** What to say about an address, or null when it isn't one of our pages. */
export function pageSeo(path: string, machineId?: unknown): PageSeo | null {
  const key = withSlash(path)
  const page = PAGES[key]
  if (!page) return null
  const def = key === '/game/' ? FLOOR.find(d => d.id === machineId) : undefined
  if (!def) return { ...page, url: SITE + key }
  return {
    title: `${def.name}: play free and see the odds`,
    description: `Play ${def.name} free with pretend money, and open the X-ray to see its true odds, its payback and the history behind it.`,
    url: `${SITE}/game/?m=${def.id}`
  }
}

/** Pages a searcher could want. Not the machines: they are for playing, and the floor leads to them. */
export function publicUrls(): string[] {
  return Object.entries(PAGES).filter(([path, p]) => !p.personal && path !== '/game/').map(([path]) => SITE + path)
}

/** schema.org facts: the site, who makes it, and this page. */
export function structuredData(page: PageSeo, updated: string): object {
  const maker = { '@type': 'Organization', '@id': 'https://metaincognita.com/#organization', 'name': 'Metaincognita', 'url': 'https://metaincognita.com/' }
  const app = {
    '@type': 'WebApplication',
    '@id': `${SITE}/#app`,
    'name': SITE_NAME,
    'url': `${SITE}/`,
    'description': PAGES['/']!.description,
    'applicationCategory': 'EducationalApplication',
    'operatingSystem': 'Any',
    'browserRequirements': 'Requires JavaScript',
    'isAccessibleForFree': true,
    'offers': { '@type': 'Offer', 'price': '0', 'priceCurrency': 'USD' },
    'image': `${SITE}/og-image.png`,
    'datePublished': FIRST_PUBLISHED,
    'dateModified': updated,
    'author': { '@id': maker['@id'] },
    'publisher': { '@id': maker['@id'] }
  }
  const web = {
    '@type': 'WebPage',
    '@id': `${page.url}#webpage`,
    'url': page.url,
    'name': page.title,
    'description': page.description,
    'inLanguage': 'en',
    'dateModified': updated,
    'isPartOf': { '@id': app['@id'] },
    'author': { '@id': maker['@id'] }
  }
  return { '@context': 'https://schema.org', '@graph': [maker, app, web] }
}

export function sitemapXml(): string {
  const urls = publicUrls().map(u => `  <url><loc>${u}</loc></url>`).join('\n')
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`
}

/** A plain-text guide to the site for AI assistants (llmstxt.org). */
export function llmsTxt(): string {
  const line = (path: string): string => `- [${PAGES[path]!.title}](${SITE}${path}): ${PAGES[path]!.description}`
  const lessons = Object.keys(PAGES).filter(p => p.startsWith('/learn/') && p !== '/learn/')
  return `# ${SITE_NAME}

> A free, browser-based slot machine simulator for learning how slot machines really work. It has ${FLOOR.length} machines, each with its true odds and payback on show. No real money is wagered and there is no account. It is part of the Metaincognita casino simulator suite.

Slots Simulator is an educational tool, not a gambling product. Each machine's payback is worked out exactly from its own reels and pays, then checked by simulating millions of spins. The machines are original designs modelled on real types, from 1970s mechanical slots to current video slots, and are not affiliated with any manufacturer. Results are kept in the browser's local storage.

## Pages

${['/', '/back-room/', '/sim-lab/', '/learn/'].map(line).join('\n')}

## Lessons

${lessons.map(line).join('\n')}

## Machines

All are played from the front page or the back room.

${FLOOR.map(d => `- ${d.name}`).join('\n')}

## Optional

- [Metaincognita](https://metaincognita.com): the suite of casino simulators this belongs to
`
}
