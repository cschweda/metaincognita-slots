// app/components/floor/floorArt.ts
// How each machine looks from across the casino floor: its world, its star and
// two of its symbols. Machines with a full cabinet lend their real art; the rest
// have their own drawings here. Constant strings only, shown through <img>, so
// gradient ids never clash between cards.
import { BALLY_DEFS, BALLY_SYMBOLS, LULU } from '~/components/cabinet/bally/art'
import { CANAL_DEFS, CANAL_SYMBOLS, MASK_FACE } from '~/components/cabinet/canal-royale/art'
import { paintVenice } from '~/components/cabinet/canal-royale/scene'
import { CLASSIC_DEFS, DIAMOND, DIAMOND_SYMBOLS, FLAMING_SEVEN, SEVENS_SYMBOLS, STOCK_SYMBOLS } from '~/components/cabinet/classic/art'
import { drawBlaze, drawParlor, paintBlaze, paintDiamonds, paintParlor } from '~/components/cabinet/classic/scenes'
import { DRAGON_DEFS, DRAGON_FACE, DRAGON_SYMBOLS } from '~/components/cabinet/dragons-hoard/art'
import { paintScene } from '~/components/cabinet/dragons-hoard/scene'
import { BISON, HERD_DEFS, HERD_SYMBOLS } from '~/components/cabinet/thunderhoof/art'
import { paintPrairie } from '~/components/cabinet/thunderhoof/scene'
import { CONVERTIBLE, dieFace, FLAMINGO, ROLLER_DEFS } from '~/components/cabinet/high-roller-row/art'
import { paintStrip } from '~/components/cabinet/high-roller-row/scene'
import { CAT_FACE, POTION_DEFS, POTION_SYMBOLS } from '~/components/cabinet/potion-party/art'
import { paintShop } from '~/components/cabinet/potion-party/scene'
import { RUBY_DEFS, RUBY_SYMBOLS } from '~/components/cabinet/ruby-of-gargoyle/art'
import { paintCathedral } from '~/components/cabinet/ruby-of-gargoyle/scene'
import { GINGERBREAD, SUGAR_DEFS, SUGAR_SYMBOLS } from '~/components/cabinet/sugar-town/art'
import { paintCandyland } from '~/components/cabinet/sugar-town/scene'
import { artUri, lg, range, rg, shadow } from '~/components/cabinet/svg'
import { IDOL, TEMPLE_DEFS, TEMPLE_SYMBOLS } from '~/components/cabinet/temple-of-gold/art'
import { paintJungle } from '~/components/cabinet/temple-of-gold/scene'
import { STORM_KING, VAULT_DEFS, VAULT_SYMBOLS } from '~/components/cabinet/thunder-vault/art'
import { paintBank } from '~/components/cabinet/thunder-vault/scene'
import { WEDGE_COLORS, WHEEL_DEFS, WHEEL_SYMBOLS } from '~/components/cabinet/wonder-wheel/art'
import { paintFair } from '~/components/cabinet/wonder-wheel/scene'
import { YETI_DEFS, YETI_FACE, YETI_SYMBOLS } from '~/components/cabinet/yeti-peak/art'
import { paintPeaks } from '~/components/cabinet/yeti-peak/scene'

export type Era = 'modern' | 'classic' | 'vintage'
export interface FloorArt {
  era: Era
  /** the star of the machine, then a symbol for each side */
  hero: string
  sides: [string, string]
  /** the star turns like a wheel instead of bobbing */
  turns?: boolean
  /** a painted cabinet scene and the part of it to show */
  scene?: { paint: (c: CanvasRenderingContext2D) => void, x: number, y: number, w: number }
  /** a picture for machines without a painted scene */
  backdrop?: string
  /** marquee gradient, cabinet trim, light spilled on the carpet */
  logo: string
  trim: string
  glow: string
}

const pic = artUri

// ── the faded symbols of the vintage machines ──
const DEFS = [
  rg('plum', [[0, '#e0b8ff'], [0.5, '#8a3ac8'], [1, '#3a0a66']]),
  lg('oldred', [[0, '#d88a72'], [0.5, '#a83c30'], [1, '#6a201c']]),
  lg('oldgold', [[0, '#f0dca0'], [0.5, '#c89a48'], [1, '#7a5220']]),
  shadow('sh')
].join('')
const own = (body: string): string => pic(DEFS, `<g filter="url(#sh)">${body}</g>`)
const SEVEN = 'M18 14h66v18L54 90H30L58 36H34v8H18z'
const seven = (fill: string, edge: string, rim: string): string =>
  `<path d="${SEVEN}" fill="${edge}" stroke="${edge}" stroke-width="12" stroke-linejoin="round"/><path d="${SEVEN}" fill="${fill}" stroke="${rim}" stroke-width="4" stroke-linejoin="round"/>`
const cherries = (red: string, leaf: string): string =>
  `<path d="M34 60Q38 26 64 14M68 62Q70 34 64 14" stroke="${leaf}" stroke-width="4" fill="none"/><path d="M64 14q20-10 30 6-18 10-30-6z" fill="${leaf}"/><circle cx="32" cy="72" r="19" fill="${red}" stroke="#3a0010" stroke-width="1.500"/><circle cx="70" cy="74" r="19" fill="${red}" stroke="#3a0010" stroke-width="1.500"/><ellipse cx="26" cy="65" rx="5" ry="3.500" fill="#fff" opacity=".7"/><ellipse cx="64" cy="67" rx="5" ry="3.500" fill="#fff" opacity=".7"/>`
const bell = (gold: string): string =>
  `<circle cx="50" cy="88" r="8" fill="${gold}" stroke="#4a2400" stroke-width="1.500"/><path d="M50 8c22 0 26 20 27 40 1 16 5 22 13 30H10c8-8 12-14 13-30 1-20 5-40 27-40z" fill="${gold}" stroke="#4a2400" stroke-width="2"/><path d="M12 76h76" stroke="#4a2400" stroke-width="3"/><path d="M34 26q-6 18-6 34" stroke="#fff" stroke-width="5" fill="none" opacity=".55" stroke-linecap="round"/>`
const WHEEL = `<circle cx="50" cy="50" r="50" fill="url(#ww-gold)" stroke="#7a3b00" stroke-width="1.500"/>
${range(24).map((i) => {
  const at = (deg: number): string => `${(50 + 43 * Math.sin(deg * Math.PI / 180)).toFixed(2)} ${(50 - 43 * Math.cos(deg * Math.PI / 180)).toFixed(2)}`
  return `<path d="M50 50L${at(i * 15)}A43 43 0 0 1 ${at(i * 15 + 15)}z" fill="${i === 0 ? '#ffd23f' : WEDGE_COLORS[i % WEDGE_COLORS.length]}" stroke="#fff3c0" stroke-width=".6"/><circle cx="50" cy="3.500" r="1.500" fill="#fffbe0" transform="rotate(${i * 15} 50 50)"/>`
}).join('')}<circle cx="50" cy="50" r="13" fill="url(#ww-gold)" stroke="#7a3b00"/><circle cx="50" cy="50" r="10" fill="#e8174e"/><path d="M50 42.500l2.200 5 5.400.5-4 3.600 1.200 5.300-4.800-2.800-4.800 2.800 1.200-5.300-4-3.600 5.400-.5z" fill="#fff"/>`

/** A still of a room whose moving parts belong in the picture. */
const both = (paint: (c: CanvasRenderingContext2D) => void, draw: (c: CanvasRenderingContext2D, t: number) => void) =>
  (c: CanvasRenderingContext2D): void => {
    paint(c)
    draw(c, 2)
  }

const GOLD_LOGO = 'linear-gradient(#fffde0, #ffd23f 45%, #ff9a3a 75%, #fff0a0)'
export const FLOOR_ART: Record<string, FloorArt> = {
  'wonder-wheel': {
    era: 'modern', turns: true, hero: pic(WHEEL_DEFS, WHEEL), sides: [pic(WHEEL_DEFS, WHEEL_SYMBOLS.ST!), pic(WHEEL_DEFS, WHEEL_SYMBOLS.CH!)],
    scene: { paint: paintFair, x: 40, y: 0, w: 1200 }, logo: 'linear-gradient(#ffffff, #ffd0ea 50%, #ff8ac8)', trim: '#ff5ab4', glow: '#ff3a9a'
  },
  'dragons-hoard': {
    era: 'modern', hero: pic(DRAGON_DEFS, DRAGON_FACE), sides: [pic(DRAGON_DEFS, DRAGON_SYMBOLS.PH!), pic(DRAGON_DEFS, DRAGON_SYMBOLS.KO!)],
    scene: { paint: paintScene, x: 60, y: 0, w: 1160 }, logo: 'linear-gradient(#fffde0, #ffd23f 45%, #ff9a4a 75%, #fff0a0)', trim: '#ffb02a', glow: '#ff7a2a'
  },
  'potion-party': {
    era: 'modern', hero: pic(POTION_DEFS, CAT_FACE), sides: [pic(POTION_DEFS, POTION_SYMBOLS.PO!), pic(POTION_DEFS, POTION_SYMBOLS.MU!)],
    scene: { paint: paintShop, x: 60, y: -20, w: 1160 }, logo: 'linear-gradient(#ffffff, #d8ff9a 50%, #8af08a)', trim: '#b06aff', glow: '#9a4aff'
  },
  'thunderhoof': {
    era: 'modern', hero: pic(HERD_DEFS, BISON), sides: [pic(HERD_DEFS, HERD_SYMBOLS.W3!), pic(HERD_DEFS, HERD_SYMBOLS.EA!)],
    scene: { paint: paintPrairie, x: 60, y: 60, w: 1160 }, logo: 'linear-gradient(#fff8d0, #ffd23f 45%, #ff8a2a)', trim: '#ffb03a', glow: '#ff7a1a'
  },
  'high-roller-row': {
    era: 'modern', hero: pic(ROLLER_DEFS, FLAMINGO), sides: [pic(ROLLER_DEFS, CONVERTIBLE), pic(ROLLER_DEFS, dieFace(6))],
    scene: { paint: paintStrip, x: 60, y: -20, w: 1160 }, logo: 'linear-gradient(#ffffff, #fff27a 45%, #ff7ac0)', trim: '#ff5ab0', glow: '#ff3fa0'
  },
  'sugar-town': {
    era: 'modern', hero: pic(SUGAR_DEFS, GINGERBREAD), sides: [pic(SUGAR_DEFS, SUGAR_SYMBOLS.LO!), pic(SUGAR_DEFS, SUGAR_SYMBOLS.CA!)],
    scene: { paint: paintCandyland, x: 60, y: 20, w: 1160 }, logo: 'linear-gradient(#ffffff, #ffd0ec 50%, #ff9ad0)', trim: '#ff8ac8', glow: '#ff5ab4'
  },
  'yeti-peak': {
    era: 'modern', hero: pic(YETI_DEFS, YETI_FACE), sides: [pic(YETI_DEFS, YETI_SYMBOLS.PE!), pic(YETI_DEFS, YETI_SYMBOLS.SG!)],
    scene: { paint: paintPeaks, x: 60, y: 0, w: 1160 }, logo: 'linear-gradient(#ffffff, #d8f6ff 45%, #7ad4ff)', trim: '#9ae0ff', glow: '#4ac0ff'
  },
  'canal-royale': {
    era: 'modern', hero: pic(CANAL_DEFS, MASK_FACE), sides: [pic(CANAL_DEFS, CANAL_SYMBOLS.LI!), pic(CANAL_DEFS, CANAL_SYMBOLS.FA!)],
    scene: { paint: paintVenice, x: 60, y: -20, w: 1160 }, logo: 'linear-gradient(#fffdf0, #ffe08a 50%, #ffb0c0)', trim: '#ff8ab0', glow: '#ff5aa0'
  },
  'thunder-vault': {
    era: 'modern', hero: pic(VAULT_DEFS, STORM_KING), sides: [pic(VAULT_DEFS, VAULT_SYMBOLS.VA!), pic(VAULT_DEFS, VAULT_SYMBOLS.GB!)],
    scene: { paint: paintBank, x: -500, y: 40, w: 1160 }, logo: 'linear-gradient(#ffffff, #c8f2ff 45%, #7ac8ff 58%, #fff27a)', trim: '#7fc8ff', glow: '#3a9dff'
  },
  'ruby-of-gargoyle': {
    era: 'modern', hero: pic(RUBY_DEFS, RUBY_SYMBOLS.GA!), sides: [pic(RUBY_DEFS, RUBY_SYMBOLS.RU!), pic(RUBY_DEFS, RUBY_SYMBOLS.CR!)],
    scene: { paint: paintCathedral, x: 60, y: -60, w: 1160 }, logo: 'linear-gradient(#ffffff, #ffc0cc 50%, #ff7a94)', trim: '#e84a70', glow: '#e0204a'
  },
  'temple-of-gold': {
    era: 'modern', hero: pic(TEMPLE_DEFS, IDOL), sides: [pic(TEMPLE_DEFS, TEMPLE_SYMBOLS.MASK!), pic(TEMPLE_DEFS, TEMPLE_SYMBOLS.JAGUAR!)],
    scene: { paint: paintJungle, x: 60, y: 0, w: 1160 }, logo: GOLD_LOGO, trim: '#e8a02a', glow: '#ffb01a'
  },
  'diamond-doubler': {
    era: 'classic', hero: pic(CLASSIC_DEFS, DIAMOND), sides: [pic(CLASSIC_DEFS, DIAMOND_SYMBOLS.S7!), pic(CLASSIC_DEFS, DIAMOND_SYMBOLS.CH!)],
    scene: { paint: paintDiamonds, x: 60, y: 0, w: 1160 }, logo: 'linear-gradient(#ffffff, #c8f0ff 55%, #8ad0ff)', trim: '#a8dcff', glow: '#4ab0ff'
  },
  'sevens-ablaze': {
    era: 'classic', hero: pic(CLASSIC_DEFS, FLAMING_SEVEN), sides: [pic(CLASSIC_DEFS, SEVENS_SYMBOLS.CH!), pic(CLASSIC_DEFS, SEVENS_SYMBOLS.S7!)],
    scene: { paint: both(paintBlaze, drawBlaze), x: 60, y: 120, w: 1160 }, logo: 'linear-gradient(#fffbd0, #ffd04a 45%, #ff9a5a)', trim: '#ff7a2a', glow: '#ff4a1a'
  },
  'stock-rush': {
    era: 'classic', hero: pic(CLASSIC_DEFS, STOCK_SYMBOLS.R7!), sides: [pic(CLASSIC_DEFS, STOCK_SYMBOLS.WM!), pic(CLASSIC_DEFS, STOCK_SYMBOLS.BE!)],
    scene: { paint: both(paintParlor, drawParlor), x: 40, y: 60, w: 1200 }, logo: 'linear-gradient(#ffffff, #8af4ff 45%, #ff9ae0)', trim: '#ff5ac8', glow: '#ff3ab0'
  },
  'big-lulu': {
    era: 'vintage', hero: pic(BALLY_DEFS, LULU), sides: [pic(BALLY_DEFS, BALLY_SYMBOLS.S7!), pic(BALLY_DEFS, BALLY_SYMBOLS.BE!)],
    backdrop: '/photos/vegas-strip.webp', logo: 'linear-gradient(#fff0d0, #f0a884)', trim: '#c88a4a', glow: '#2f8a8c'
  },
  'series-e-3line': {
    era: 'vintage', hero: own(bell('url(#oldgold)')), sides: [own(cherries('url(#oldred)', '#5a7a4a')), own(seven('url(#oldred)', '#4a3020', '#e8d8b0'))],
    backdrop: '/photos/vegas-nugget.webp', logo: 'linear-gradient(#f4e8c8, #dcc48c)', trim: '#a8895a', glow: '#8a6a3a'
  },
  'series-e-multiplier': {
    era: 'vintage', hero: own(seven('url(#oldred)', '#3a2a20', '#e8d8b0')), sides: [own(`<circle cx="50" cy="54" r="36" fill="url(#plum)" stroke="#3a2a30" stroke-width="2" opacity=".85"/><path d="M50 18q6-14 22-12-6 14-22 12z" fill="#5a7a4a"/>`), own(bell('url(#oldgold)'))],
    backdrop: '/photos/vegas-cowboy.webp', logo: 'linear-gradient(#f0ead0, #c8d0b8)', trim: '#8a9a84', glow: '#5a7a74'
  }
}
