// app/components/floor/floorArt.ts
// How each machine looks from across the casino floor: its world, its star and
// two of its symbols. Machines with a full cabinet lend their real art; the rest
// have their own drawings here. Constant strings only, shown through <img>, so
// gradient ids never clash between cards.
import { CANAL_DEFS, CANAL_SYMBOLS, MASK_FACE } from '~/components/cabinet/canal-royale/art'
import { paintVenice } from '~/components/cabinet/canal-royale/scene'
import { DRAGON_DEFS, DRAGON_FACE, DRAGON_SYMBOLS } from '~/components/cabinet/dragons-hoard/art'
import { paintScene } from '~/components/cabinet/dragons-hoard/scene'
import { lg, mir, range, rg, shadow } from '~/components/cabinet/svg'
import { STORM_KING, VAULT_DEFS, VAULT_SYMBOLS } from '~/components/cabinet/thunder-vault/art'
import { paintBank } from '~/components/cabinet/thunder-vault/scene'
import { WEDGE_COLORS, WHEEL_DEFS, WHEEL_SYMBOLS } from '~/components/cabinet/wonder-wheel/art'
import { paintFair } from '~/components/cabinet/wonder-wheel/scene'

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
  /** a drawn backdrop, for machines without a painted scene */
  backdrop?: string
  /** marquee gradient, cabinet trim, light spilled on the carpet */
  logo: string
  trim: string
  glow: string
}

const uri = (svg: string): string => `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`
const pic = (defs: string, body: string): string =>
  uri(`<svg xmlns="http://www.w3.org/2000/svg" width="400" height="400" viewBox="-8 -8 116 116"><defs>${defs}</defs>${body}</svg>`)
const view = (defs: string, body: string): string =>
  uri(`<svg xmlns="http://www.w3.org/2000/svg" width="640" height="400" viewBox="0 0 320 200" preserveAspectRatio="xMidYMid slice"><defs>${defs}</defs>${body}</svg>`)

// ── drawings for machines still waiting for their own cabinet ──
const DEFS = [
  lg('gold', [[0, '#fffbd0'], [0.3, '#ffd84a'], [0.55, '#e8930c'], [0.75, '#ffd65a'], [1, '#8a4200']]),
  lg('red', [[0, '#ff9a8a'], [0.45, '#f01a3a'], [1, '#7a0018']]),
  lg('fire', [[0, '#fff27a'], [0.45, '#ff8a1a'], [1, '#e0102a']]),
  lg('stone', [[0, '#c8c0e8'], [0.5, '#7a6eb0'], [1, '#362a66']]),
  lg('jade', [[0, '#c8ffe0'], [0.5, '#1fb87a'], [1, '#04543a']]),
  lg('ice', [[0, '#ffffff'], [0.4, '#a8e8ff'], [0.7, '#3aa8f0'], [1, '#1448a8']]),
  rg('ruby', [[0, '#ffd0dc'], [0.35, '#ff2a5a'], [1, '#6a0024']]),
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
const bars = (fill: string): string => [18, 42, 66].map(y =>
  `<rect x="10" y="${y}" width="80" height="20" rx="5" fill="${fill}" stroke="#1a0a2a" stroke-width="2.500"/><path d="M26 ${y + 10}h48" stroke="#fff" stroke-width="5" stroke-dasharray="12 6"/>`).join('')
const gem = (fill: string, edge: string): string =>
  `<path d="M28 16h44l22 24-44 50L6 40z" fill="${fill}" stroke="${edge}" stroke-width="3" stroke-linejoin="round"/><path d="M6 40h88M28 16l8 24 14 50 14-50 8-24M36 40l14-24 14 24" fill="none" stroke="#fff" stroke-width="1.600" opacity=".75"/><path d="M28 16h22L36 40H6z" fill="#fff" opacity=".35"/>`
const GARGOYLE = `
${mir(`<path d="M60 52C76 40 74 16 98 4c-2 14 2 18 0 28-2 6 0 14-6 22-3 6-4 10-12 16-6 4-14 4-20-4z" fill="url(#stone)" stroke="#1e1444" stroke-width="1.500"/><path d="M64 54Q82 40 97 8M66 60q18-10 28-24M68 64q12-4 20-12" stroke="#1e1444" stroke-width="1.200" fill="none"/>
<path d="M58 26C60 12 72 12 72 0c10 10 4 26-6 32z" fill="url(#stone)" stroke="#1e1444" stroke-width="1.300"/><path d="M70 40l18-8c0 10-8 16-17 17z" fill="url(#stone)" stroke="#1e1444" stroke-width="1.200"/>`)}
<path d="M50 20c18 0 26 12 23 26-2 10-6 12-7 20-2 12-8 18-16 18s-14-6-16-18c-1-8-5-10-7-20-3-14 5-26 23-26z" fill="url(#stone)" stroke="#1e1444" stroke-width="1.600"/>
${mir('<path d="M54 46q8-10 18-6-2 10-12 10z" fill="#ff2a4a" stroke="#1e1444"/><circle cx="63" cy="44.500" r="2.400" fill="#fff27a"/><path d="M52 40q10-10 22-4" stroke="#1e1444" stroke-width="3.500" fill="none" stroke-linecap="round"/><path d="M60 66l-2 10-4-8z" fill="#fff"/>')}
<path d="M44 54h12l-3 7h-6z" fill="#4a3e80"/><path d="M36 65q14 7 28 0" stroke="#1e1444" stroke-width="2.500" fill="none"/>
<path d="M50 22l8 8-8 11-8-11z" fill="url(#ruby)" stroke="#ffd84a" stroke-width="1.800"/><path d="M50 80l13 9-13 13-13-13z" fill="url(#ruby)" stroke="#ffd84a" stroke-width="2.500"/>`
const IDOL = `
${range(16).map(i => `<path d="M50 48L45-4h10z" fill="${i % 2 ? '#ff9a1a' : 'url(#gold)'}" stroke="#6a3000" stroke-width=".8" transform="rotate(${i * 22.5} 50 48)"/>`).join('')}
<circle cx="50" cy="50" r="38" fill="url(#gold)" stroke="#6a3000" stroke-width="2"/>
<path d="M20 34h60l-6-14H26z" fill="url(#jade)" stroke="#6a3000" stroke-width="1.500"/>${range(5).map(i => `<circle cx="${30 + i * 10}" cy="27" r="3" fill="url(#ruby)"/>`).join('')}
${mir('<rect x="56" y="42" width="18" height="12" rx="3" fill="#fff" stroke="#6a3000" stroke-width="1.500"/><rect x="60" y="43" width="8" height="10" fill="#0a7a5a"/><path d="M54 38h23" stroke="#6a3000" stroke-width="3.500"/><circle cx="87" cy="58" r="8" fill="url(#jade)" stroke="#6a3000" stroke-width="1.500"/>')}
<path d="M46 44h8l5 18H41z" fill="#ffe89a" stroke="#6a3000" stroke-width="1.300"/><rect x="32" y="67" width="36" height="12" rx="3" fill="#6a1408" stroke="#6a3000" stroke-width="1.500"/><path d="M38 68v10M44 68v10M50 68v10M56 68v10M62 68v10" stroke="#ffe89a" stroke-width="3"/>`
const INGOT = '<path d="M4 80l16-38h60l16 38z" fill="url(#gold)" stroke="#6a3000" stroke-width="2.500"/><path d="M20 42l12-16h52l-4 16z" fill="#fff3a8" stroke="#6a3000" stroke-width="2"/><path d="M30 68h40M34 56h32" stroke="#fff8d0" stroke-width="4" opacity=".8"/>'
const FLAMES = `<path d="M8 96C-4 60 18 54 12 22c14 8 18 20 18 30C34 30 44 16 42-4c18 14 22 32 20 46 8-6 10-16 10-26 16 20 26 46 18 80z" fill="url(#fire)" stroke="#a80a1a" stroke-width="1.500"/>`
const WHEEL = `<circle cx="50" cy="50" r="50" fill="url(#ww-gold)" stroke="#7a3b00" stroke-width="1.500"/>
${range(24).map((i) => {
  const at = (deg: number): string => `${(50 + 43 * Math.sin(deg * Math.PI / 180)).toFixed(2)} ${(50 - 43 * Math.cos(deg * Math.PI / 180)).toFixed(2)}`
  return `<path d="M50 50L${at(i * 15)}A43 43 0 0 1 ${at(i * 15 + 15)}z" fill="${i === 0 ? '#ffd23f' : WEDGE_COLORS[i % WEDGE_COLORS.length]}" stroke="#fff3c0" stroke-width=".6"/><circle cx="50" cy="3.500" r="1.500" fill="#fffbe0" transform="rotate(${i * 15} 50 50)"/>`
}).join('')}<circle cx="50" cy="50" r="13" fill="url(#ww-gold)" stroke="#7a3b00"/><circle cx="50" cy="50" r="10" fill="#e8174e"/><path d="M50 42.500l2.200 5 5.400.5-4 3.600 1.200 5.300-4.800-2.800-4.800 2.800 1.200-5.300-4-3.600 5.400-.5z" fill="#fff"/>`

// ── drawn backdrops ──
const sky = (id: string, ...stops: [number, string][]): string => lg(id, stops)
const fill = (id: string): string => `<rect width="320" height="200" fill="url(#${id})"/>`
const rays = (n: number, color: string, y = 100): string =>
  range(n).map(i => `<path d="M160 ${y}L${150} -240h20z" fill="${color}" transform="rotate(${i * 360 / n} 160 ${y})"/>`).join('')
const CATHEDRAL = view(sky('s', [0, '#1a0838'], [0.6, '#5a1a78'], [1, '#c02a5a']) + rg('m', [[0, '#fff4e0'], [0.5, '#ffc0a0'], [1, '#ff6a8a']]), `${fill('s')}
<circle cx="160" cy="70" r="58" fill="url(#m)" opacity=".9"/>${[20, 70, 250, 300].map((x, i) => `<path d="M${x - 22} 200V${i % 2 ? 80 : 96}L${x} ${i % 2 ? 6 : 26}l22 ${i % 2 ? 74 : 70}V200z" fill="#1c0c3a"/><path d="M${x - 7} 150v-26q7-16 14 0v26z" fill="#ff8a3a"/><path d="M${x} ${i % 2 ? 6 : 26}v-12M${x - 5} ${i % 2 ? 0 : 20}h10" stroke="#ffd84a" stroke-width="2"/>`).join('')}
<path d="M0 200v-26h320v26z" fill="#120626"/>${range(9).map(i => `<circle cx="${20 + i * 35}" cy="${176 - i % 2 * 4}" r="3" fill="#ffd84a"/>`).join('')}`)
const JUNGLE = view(sky('s', [0, '#0a3a5a'], [0.5, '#e07a3a'], [1, '#ffd06a']), `${fill('s')}${rays(18, '#ffe89a33', 110)}
${range(6).map(i => `<path d="M${40 + i * 20} ${190 - i * 24}h${240 - i * 40}v26H${40 + i * 20}z" fill="${i % 2 ? '#a86a2a' : '#8a4e1c'}"/>`).join('')}<path d="M142 200V60h36v140z" fill="#d89a4a"/>
${[[0, 1], [320, -1]].map(([x, d]) => range(6).map(i => `<path d="M${x} ${200 - i * 34}q${50 * d!} ${-50} ${88 * d! - i * 8 * d!} ${-6 + i * 3}q${-44 * d!} -8 ${-88 * d! + i * 8 * d!} ${34}z" fill="${i % 2 ? '#0a6a3a' : '#0f8a4a'}"/>`).join('')).join('')}
${[74, 246].map(x => `<path d="M${x - 4} 200v-60h8v60z" fill="#4a2408"/><path d="M${x} 104q16 20 0 38-16-18 0-38z" fill="#ff8a1a"/><path d="M${x} 118q8 12 0 22-8-10 0-22z" fill="#fff27a"/>`).join('')}`)
const SPOTLIGHTS = view(sky('s', [0, '#08205a'], [0.6, '#2a5ad8'], [1, '#8ad8ff']), `${fill('s')}${rays(20, '#ffffff22')}${[30, 90, 230, 290].map((x, i) => `<path d="M${x} 210L${x - 70 + i * 30} -10h50z" fill="#fff" opacity=".18"/>`).join('')}
${range(26).map(i => `<path d="M${(i * 73) % 320} ${(i * 47) % 190}l1.500 4 4 1.500-4 1.500-1.500 4-1.500-4-4-1.500 4-1.500z" fill="#fff"/>`).join('')}`)
const INFERNO = view(sky('s', [0, '#2a0418'], [0.6, '#a80a1a'], [1, '#ff8a1a']) + sky('f', [0, '#ffe45c'], [1, '#ff4a1a']), `${fill('s')}${rays(16, '#ffb01a26', 130)}
${range(9).map(i => `<path d="M${i * 40 - 26} 206q-6-${50 + (i * 31) % 40} 18-${84 + (i * 23) % 50} 0 30 14 44 6-14 4-28 26 40 16 ${112 + (i * 17) % 20}z" fill="url(#f)" opacity=".85"/>`).join('')}`)
const NEON_STREET = view(sky('s', [0, '#04122e'], [0.6, '#0a5a7a'], [1, '#e02a8a']), `${fill('s')}
${range(8).map(i => `<path d="M${i < 4 ? i * 34 : 190 + (i - 4) * 34} 200V${20 + (i * 37) % 60}h30V200z" fill="${i % 2 ? '#081a3a' : '#10285a'}"/>${range(5).map(j => `<rect x="${(i < 4 ? i * 34 : 190 + (i - 4) * 34) + 7}" y="${34 + (i * 37) % 60 + j * 24}" width="16" height="13" rx="2" fill="${['#ff3a9a', '#29e0ff', '#ffe45c', '#5aff9a'][(i + j) % 4]}"/>`).join('')}`).join('')}
<path d="M0 200l130-46h60l130 46z" fill="#0a0a2a"/><path d="M160 200v-40" stroke="#ffe45c" stroke-width="3" stroke-dasharray="8 6"/>`)
const WORN = `<g stroke="#f4e8c8" fill="none" opacity=".5">${range(16).map(i => `<path d="M${(i * 61) % 320} ${(i * 43) % 200}l${14 + (i * 17) % 40} ${(i * 11) % 24 - 12}" stroke-width="${0.5 + i % 3 * 0.4}"/>`).join('')}</g>`
const PARLOR = view(sky('s', [0, '#a8905a'], [1, '#6a4a2c']), `${fill('s')}${rays(24, '#d8c08a55')}<path d="M0 158h320v42H0z" fill="#5a2a22"/><path d="M0 158h320" stroke="#d8c08a" stroke-width="3"/>${WORN}`)
const LOUNGE = view(sky('s', [0, '#6a8a86'], [1, '#34504e']), `${fill('s')}${range(7).map(i => `<circle cx="160" cy="100" r="${22 + i * 26}" fill="none" stroke="${i % 2 ? '#c8a868' : '#a86a52'}" stroke-width="9" opacity=".45"/>`).join('')}${WORN}`)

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
  'canal-royale': {
    era: 'modern', hero: pic(CANAL_DEFS, MASK_FACE), sides: [pic(CANAL_DEFS, CANAL_SYMBOLS.LI!), pic(CANAL_DEFS, CANAL_SYMBOLS.FA!)],
    scene: { paint: paintVenice, x: 60, y: -20, w: 1160 }, logo: 'linear-gradient(#fffdf0, #ffe08a 50%, #ffb0c0)', trim: '#ff8ab0', glow: '#ff5aa0'
  },
  'thunder-vault': {
    era: 'modern', hero: pic(VAULT_DEFS, STORM_KING), sides: [pic(VAULT_DEFS, VAULT_SYMBOLS.VA!), pic(VAULT_DEFS, VAULT_SYMBOLS.GB!)],
    scene: { paint: paintBank, x: -500, y: 40, w: 1160 }, logo: 'linear-gradient(#ffffff, #c8f2ff 45%, #7ac8ff 58%, #fff27a)', trim: '#7fc8ff', glow: '#3a9dff'
  },
  'ruby-of-gargoyle': {
    era: 'modern', hero: own(GARGOYLE), sides: [own(gem('url(#ruby)', '#4a0018')), own(`<path d="M14 84L6 26l22 22L50 8l22 40 22-22-8 58z" fill="url(#gold)" stroke="#6a3000" stroke-width="2.500"/><path d="M14 74h72" stroke="#6a3000" stroke-width="2"/><circle cx="50" cy="62" r="7" fill="url(#ruby)"/><circle cx="26" cy="64" r="5" fill="url(#ruby)"/><circle cx="74" cy="64" r="5" fill="url(#ruby)"/>`)],
    backdrop: CATHEDRAL, logo: 'linear-gradient(#ffffff, #ffc0cc 50%, #ff7a94)', trim: '#e84a70', glow: '#e0204a'
  },
  'temple-of-gold': {
    era: 'modern', hero: own(IDOL), sides: [own(gem('url(#jade)', '#04402c')), own(INGOT)],
    backdrop: JUNGLE, logo: GOLD_LOGO, trim: '#e8a02a', glow: '#ffb01a'
  },
  'diamond-doubler': {
    era: 'classic', hero: own(gem('url(#ice)', '#0a2a6a')), sides: [own(seven('url(#red)', '#14143a', '#fff')), own(bars('#2a5ad8'))],
    backdrop: SPOTLIGHTS, logo: 'linear-gradient(#ffffff, #c8f0ff 55%, #8ad0ff)', trim: '#a8dcff', glow: '#4ab0ff'
  },
  'sevens-ablaze': {
    era: 'classic', hero: own(FLAMES + `<g transform="translate(9 14) scale(.82)">${seven('url(#red)', '#3a0010', '#fff27a')}</g>`), sides: [own(bars('#c8102a')), own(cherries('url(#red)', '#1f8a3a'))],
    backdrop: INFERNO, logo: 'linear-gradient(#fffbd0, #ffd04a 45%, #ff9a5a)', trim: '#ff7a2a', glow: '#ff4a1a'
  },
  'stock-rush': {
    era: 'classic', hero: own(seven('url(#red)', '#0a1a3a', '#8af4ff')), sides: [own(`<path d="M6 34a46 46 0 0 0 88 0z" fill="#ff4a5a" stroke="#0a7a3a" stroke-width="8" stroke-linejoin="round"/>${range(5).map(i => `<ellipse cx="${28 + i * 11}" cy="${50 + i % 2 * 8}" rx="2.500" ry="4" fill="#1a0a10"/>`).join('')}`), own(bell('url(#gold)'))],
    backdrop: NEON_STREET, logo: 'linear-gradient(#ffffff, #b0fff4 50%, #6ae4ff)', trim: '#29d8f0', glow: '#1fc8e0'
  },
  'series-e-3line': {
    era: 'vintage', hero: own(bell('url(#oldgold)')), sides: [own(cherries('url(#oldred)', '#5a7a4a')), own(seven('url(#oldred)', '#4a3020', '#e8d8b0'))],
    backdrop: PARLOR, logo: 'linear-gradient(#f4e8c8, #dcc48c)', trim: '#a8895a', glow: '#8a6a3a'
  },
  'series-e-multiplier': {
    era: 'vintage', hero: own(seven('url(#oldred)', '#3a2a20', '#e8d8b0')), sides: [own(`<circle cx="50" cy="54" r="36" fill="url(#plum)" stroke="#3a2a30" stroke-width="2" opacity=".85"/><path d="M50 18q6-14 22-12-6 14-22 12z" fill="#5a7a4a"/>`), own(bell('url(#oldgold)'))],
    backdrop: LOUNGE, logo: 'linear-gradient(#f0ead0, #c8d0b8)', trim: '#8a9a84', glow: '#5a7a74'
  }
}
