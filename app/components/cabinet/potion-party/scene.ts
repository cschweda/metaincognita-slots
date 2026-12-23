// app/components/cabinet/potion-party/scene.ts
// A witch's shop at midnight. paintShop() is painted once; drawShop() moves.
import { mulberry32 } from '~/engine/rng'

export const SHOP = { x: -680, y: -160, w: 2640, h: 1160 }
const TAU = Math.PI * 2
/** the window: everything outside it is shop wall */
const WINDOW = { left: 236, right: 1044 }
const SHELVES = [130, 285, 440, 595] as const
const STEP = 76
const BREWS = [['#ffd0d0', '#ff2a4a', '#8a0020'], ['#eaffc0', '#3bdc5e', '#045a2a'], ['#d8f6ff', '#22a4ff', '#0a2f9a'], ['#f6dcff', '#b04cff', '#43108a']] as const
type Ctx = CanvasRenderingContext2D

function disc(c: Ctx, x: number, y: number, r: number, fill: string | CanvasGradient): void {
  c.fillStyle = fill
  c.beginPath()
  c.arc(x, y, r, 0, TAU)
  c.fill()
}
function glow(c: Ctx, x: number, y: number, r: number, color: string): void {
  const g = c.createRadialGradient(x, y, 0, x, y, r)
  g.addColorStop(0, color)
  g.addColorStop(1, `${color.slice(0, 7)}00`)
  c.fillStyle = g
  c.fillRect(x - r, y - r, r * 2, r * 2)
}

function flask(c: Ctx, x: number, y: number, brew: number): void {
  const [light, mid, dark] = BREWS[brew % BREWS.length]!
  const g = c.createRadialGradient(x - 8, y - 32, 2, x, y - 22, 34)
  g.addColorStop(0, light)
  g.addColorStop(0.45, mid)
  g.addColorStop(1, dark)
  disc(c, x, y - 27, 28, '#e8f8ff66')
  c.fillStyle = '#e8f8ff88'
  c.fillRect(x - 8, y - 72, 16, 24)
  c.fillStyle = g
  c.beginPath()
  c.arc(x, y - 27, 25, 0.02, Math.PI - 0.02)
  c.quadraticCurveTo(x - 12, y - 34, x, y - 27)
  c.quadraticCurveTo(x + 12, y - 20, x + 25, y - 27)
  c.fill()
  for (const [dx, dy, r] of [[-9, -17, 3], [5, -12, 4], [11, -20, 2]] as const) disc(c, x + dx, y + dy, r, '#ffffff88')
  c.strokeStyle = '#ffffffcc'
  c.lineWidth = 3
  c.beginPath()
  c.arc(x, y - 27, 21, Math.PI * 1.05, Math.PI * 1.4)
  c.stroke()
  c.fillStyle = '#7a3c1c'
  c.fillRect(x - 11, y - 80, 22, 11)
}
function toadstool(c: Ctx, x: number, y: number): void {
  c.fillStyle = '#fff4dc'
  c.beginPath()
  c.moveTo(x - 7, y - 30)
  c.lineTo(x + 7, y - 30)
  c.lineTo(x + 13, y)
  c.lineTo(x - 13, y)
  c.fill()
  const g = c.createRadialGradient(x - 8, y - 46, 2, x, y - 32, 32)
  g.addColorStop(0, '#ffd0d0')
  g.addColorStop(0.4, '#ff2a4a')
  g.addColorStop(1, '#8a0020')
  c.fillStyle = g
  c.beginPath()
  c.ellipse(x, y - 27, 29, 28, 0, Math.PI, TAU)
  c.fill()
  for (const [dx, dy, r] of [[-14, -38, 5], [2, -46, 5], [15, -34, 4]] as const) disc(c, x + dx, y + dy, r, '#fff')
}
function book(c: Ctx, x: number, y: number): void {
  c.fillStyle = '#8a3ae0'
  c.fillRect(x - 22, y - 54, 44, 54)
  c.fillStyle = '#fff4dc'
  c.fillRect(x - 16, y - 7, 38, 5)
  c.fillStyle = '#ffc93c'
  c.fillRect(x - 22, y - 54, 7, 54)
  c.beginPath()
  for (let i = 0; i < 10; i++) {
    const a = i * TAU / 10 - Math.PI / 2
    const r = i % 2 ? 5 : 12
    c.lineTo(x + 4 + Math.cos(a) * r, y - 31 + Math.sin(a) * r)
  }
  c.fill()
}

/** Candle flames flicker, so their places are shared with drawShop. */
const candles: [number, number][] = []
const SHELF_X = (i: number, side: -1 | 1): number => side < 0 ? 186 - i * STEP : 1094 + i * STEP
const KINDS = ['flask', 'flask', 'candle', 'book', 'flask', 'toadstool'] as const
const kindAt = (shelf: number, i: number): typeof KINDS[number] => KINDS[(i * 5 + shelf * 2) % KINDS.length]!
for (const [s, y] of SHELVES.entries()) {
  for (let i = 0; i < 11; i++) if (kindAt(s, i) === 'candle') candles.push([SHELF_X(i, -1), y], [SHELF_X(i, 1), y])
}

export function paintShop(c: Ctx): void {
  const rand = mulberry32(1331)
  const { x: X0, y: Y0, w: W, h: H } = SHOP
  const sky = c.createLinearGradient(0, Y0, 0, 700)
  for (const [at, color] of [[0, '#1c0a52'], [0.4, '#5a1f9a'], [0.75, '#b0369a'], [1, '#6a1f7a']] as const) sky.addColorStop(at, color)
  c.fillStyle = sky
  c.fillRect(X0, Y0, W, H)
  for (let i = 0; i < 110; i++) disc(c, 240 + rand() * 800, Y0 + rand() * 480, 0.7 + rand() * 1.8, `rgba(255,255,255,${0.4 + rand() * 0.6})`)
  glow(c, 640, 150, 430, '#ffb0f0aa')
  disc(c, 640, 150, 165, '#fff4c8')
  for (const [x, y, r] of [[596, 96, 26], [712, 190, 36], [560, 190, 14], [670, 60, 12]] as const) disc(c, x, y, r, '#f0d890')

  // brick walls either side of the window, with a curved edge
  for (const side of [-1, 1] as const) {
    const edge = side < 0 ? WINDOW.left : WINDOW.right
    const outer = side < 0 ? X0 : X0 + W
    c.save()
    c.beginPath()
    c.moveTo(outer, Y0)
    c.lineTo(edge, Y0)
    c.quadraticCurveTo(edge + side * 34, 200, edge + side * 12, 420)
    c.lineTo(edge + side * 40, Y0 + H)
    c.lineTo(outer, Y0 + H)
    c.fillStyle = '#1c0a3c'
    c.fill()
    c.clip()
    for (let row = 0; row < 20; row++) {
      for (let col = -1; col < 11; col++) {
        c.fillStyle = `hsl(268 ${48 + rand() * 14}% ${23 + rand() * 8}%)`
        c.fillRect(edge + side * (col * 92 + (row % 2) * 46) - (side < 0 ? 87 : 0), Y0 + row * 58, 87, 53)
      }
    }
    c.restore()
  }
  for (const [s, y] of SHELVES.entries()) {
    for (const side of [-1, 1] as const) {
      const from = side < 0 ? X0 : 1062
      const width = side < 0 ? 218 - X0 : X0 + W - 1062
      c.fillStyle = '#00000055'
      c.fillRect(from, y + 14, width, 10)
      const wood = c.createLinearGradient(0, y, 0, y + 14)
      wood.addColorStop(0, '#b8703f')
      wood.addColorStop(1, '#4a200c')
      c.fillStyle = wood
      c.fillRect(from, y, width, 14)
      for (let i = 0; i < 11; i++) {
        const x = SHELF_X(i, side)
        const kind = kindAt(s, i)
        if (kind === 'flask') flask(c, x, y, i + s)
        else if (kind === 'toadstool') toadstool(c, x, y)
        else if (kind === 'book') book(c, x, y)
        else {
          glow(c, x, y - 44, 96, '#ffb84acc')
          c.fillStyle = '#fff0d0'
          c.fillRect(x - 10, y - 34, 20, 34)
        }
      }
    }
  }
  const floor = c.createLinearGradient(0, 690, 0, Y0 + H)
  floor.addColorStop(0, '#4a2080')
  floor.addColorStop(0.3, '#25104a')
  floor.addColorStop(1, '#12062a')
  c.fillStyle = floor
  c.beginPath()
  c.moveTo(X0, Y0 + H)
  c.lineTo(X0, 740)
  c.quadraticCurveTo(640, 640, X0 + W, 740)
  c.lineTo(X0 + W, Y0 + H)
  c.fill()
}

export function drawShop(c: Ctx, t: number): void {
  for (const [i, [x, y]] of candles.entries()) {
    const sway = Math.sin(t * 3 + i * 1.7) * 2
    const h = 24 + Math.sin(t * 5 + i * 2.3) * 3
    const g = c.createLinearGradient(0, y - 34 - h, 0, y - 32)
    g.addColorStop(0, '#fff59a')
    g.addColorStop(0.5, '#ff9a1a')
    g.addColorStop(1, '#e0102a')
    c.fillStyle = g
    c.beginPath()
    c.moveTo(x + sway, y - 34 - h)
    c.quadraticCurveTo(x + 10, y - 40, x, y - 33)
    c.quadraticCurveTo(x - 10, y - 40, x + sway, y - 34 - h)
    c.fill()
  }
  for (let i = 0; i < 9; i++) { // sparkles drifting past the moon
    const x = 270 + (i * 97 + t * (9 + i)) % 740
    const y = 40 + (i * 53) % 110 + Math.sin(t + i * 2) * 14
    disc(c, x, y, 1.6 + Math.sin(t * 2 + i) * 0.8, '#ffe9a8cc')
  }
}
