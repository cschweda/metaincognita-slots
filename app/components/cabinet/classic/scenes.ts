// app/components/cabinet/classic/scenes.ts
// The rooms behind the three classics. paint*() runs once; draw*() moves.
// Coordinates are the wide cabinet's (0,0 to 1280,800), bleeding past its edges.
import { mulberry32 } from '~/engine/rng'

export const ROOM = { x: -680, y: -160, w: 2640, h: 1160 }
/** the part draw*() may use */
export const LIVE = { x: -400, w: 2080, h: 860 }
const TAU = Math.PI * 2
type Ctx = CanvasRenderingContext2D
type Stops = readonly (readonly [number, string])[]

function sky(c: Ctx, stops: Stops): void {
  const g = c.createLinearGradient(0, ROOM.y, 0, 820)
  for (const [at, color] of stops) g.addColorStop(at, color)
  c.fillStyle = g
  c.fillRect(ROOM.x, ROOM.y, ROOM.w, ROOM.h)
}
function glow(c: Ctx, x: number, y: number, r: number, color: string): void {
  const g = c.createRadialGradient(x, y, 0, x, y, r)
  g.addColorStop(0, color)
  g.addColorStop(1, `${color.slice(0, 7)}00`)
  c.fillStyle = g
  c.fillRect(x - r, y - r, r * 2, r * 2)
}
function poly(c: Ctx, points: readonly (readonly [number, number])[], fill: string | CanvasGradient): void {
  c.fillStyle = fill
  c.beginPath()
  for (const [x, y] of points) c.lineTo(x, y)
  c.closePath()
  c.fill()
}

// ── Diamond Doubler: a vault of light ──
function diamond(c: Ctx, x: number, y: number, s: number, tilt = 0): void {
  c.save()
  c.translate(x, y)
  c.rotate(tilt)
  c.scale(s, s)
  const top = [[-26, -40], [26, -40], [48, -13], [0, 44], [-48, -13]] as const
  const g = c.createLinearGradient(-30, -40, 30, 44)
  for (const [at, color] of [[0, '#ffffff'], [0.35, '#bfeeff'], [0.65, '#4ab4f8'], [1, '#1a50c0']] as const) g.addColorStop(at, color)
  poly(c, top, g)
  poly(c, [[-26, -40], [-16, -13], [-48, -13]], '#ffffffaa')
  poly(c, [[0, -40], [16, -13], [-16, -13]], '#ffffff66')
  poly(c, [[-16, -13], [16, -13], [0, 44]], '#ffffff33')
  poly(c, [[48, -13], [16, -13], [0, 44]], '#0a3aa055')
  c.strokeStyle = '#ffffffcc'
  c.lineWidth = 1.6
  c.beginPath()
  c.moveTo(-48, -13)
  c.lineTo(48, -13)
  for (const [x1, x2] of [[-26, -16], [26, 16], [0, -16], [0, 16]] as const) {
    c.moveTo(x1, -40)
    c.lineTo(x2, -13)
  }
  c.moveTo(-16, -13)
  c.lineTo(0, 44)
  c.lineTo(16, -13)
  c.stroke()
  c.restore()
}
export function paintDiamonds(c: Ctx): void {
  const rand = mulberry32(44)
  sky(c, [[0, '#04103a'], [0.35, '#123c94'], [0.62, '#2f86e8'], [0.85, '#123a8a'], [1, '#061a4a']])
  for (let i = 0; i < 24; i++) {
    c.save()
    c.translate(640, 380)
    c.rotate(i * TAU / 24)
    poly(c, [[-14, 0], [14, 0], [120, -1700], [-120, -1700]], '#cfeeff16')
    c.restore()
  }
  glow(c, 640, 360, 760, '#bfeaffcc')
  // back rows small and dim, front rows big and bright, all toward the sides
  for (const [n, size, alpha] of [[64, 0.6, 0.4], [34, 1.15, 0.7], [20, 2, 0.95]] as const) {
    for (let i = 0; i < n; i++) {
      const side = i % 2 ? 1 : -1
      c.globalAlpha = alpha
      diamond(c, 640 + side * (330 + rand() * 960), ROOM.y + 60 + rand() * 900, size * (0.7 + rand() * 0.6), (rand() - 0.5) * 0.9)
    }
  }
  c.globalAlpha = 1
  // a heap of them along the floor
  for (let row = 0; row < 3; row++) {
    for (let x = ROOM.x; x < ROOM.x + ROOM.w; x += 74) diamond(c, x + (row % 2) * 37 + rand() * 14, 742 + row * 42, 1 + row * 0.22 + rand() * 0.25, (rand() - 0.5) * 1.1)
  }
}
const TWINKLES = (() => {
  const rand = mulberry32(9)
  return Array.from({ length: 46 }, (_, i) => ({ x: 640 + (i % 2 ? 1 : -1) * (300 + rand() * 720), y: 20 + rand() * 800, r: 10 + rand() * 22, at: rand() * TAU, pace: 0.7 + rand() * 0.9 }))
})()
export function drawDiamonds(c: Ctx, t: number): void {
  // slow show lights, then stars catching on the stones
  c.globalCompositeOperation = 'lighter'
  for (const [x, lean, color] of [[-180, 0.35, '#5ac8ff'], [180, 0.5, '#c0f0ff'], [1100, -0.5, '#9ad8ff'], [1460, -0.35, '#4a9aff']] as const) {
    c.save()
    c.translate(x, 880)
    c.rotate(lean + Math.sin(t * 0.5 + x) * 0.28)
    const g = c.createLinearGradient(0, 0, 0, -1000)
    g.addColorStop(0, `${color}77`)
    g.addColorStop(1, `${color}00`)
    poly(c, [[-14, 0], [14, 0], [130, -1000], [-130, -1000]], g)
    c.restore()
  }
  c.fillStyle = '#fff'
  for (const s of TWINKLES) {
    const k = Math.max(0, Math.sin(t * s.pace + s.at)) ** 3
    if (k < 0.02) continue
    c.beginPath()
    for (let i = 0; i < 8; i++) {
      const a = i * TAU / 8
      const r = (i % 2 ? 0.13 : 1) * s.r * k
      c.lineTo(s.x + Math.cos(a) * r, s.y + Math.sin(a) * r)
    }
    c.fill()
  }
  c.globalCompositeOperation = 'source-over'
}

// ── Sevens Ablaze: a wall of fire ──
/** One tongue of flame, root at (x, 850), leaning with the heat. */
function tongue(c: Ctx, x: number, w: number, h: number, sway: number, fill: string | CanvasGradient): void {
  c.fillStyle = fill
  c.beginPath()
  c.moveTo(x - w, 870)
  c.bezierCurveTo(x - w * 1.25, 870 - h * 0.45, x - w * 0.1 + sway * 0.4, 870 - h * 0.5, x + sway, 870 - h)
  c.bezierCurveTo(x + w * 0.35 + sway * 0.5, 870 - h * 0.62, x + w * 1.3, 870 - h * 0.42, x + w, 870)
  c.fill()
}
/** Taller away from the machine, so the reels stay readable. */
const flameHeight = (x: number, i: number): number => 190 + ((i * 67) % 150) + Math.min(330, Math.abs(x - 640) * 0.42)
export function paintBlaze(c: Ctx): void {
  sky(c, [[0, '#22020a'], [0.3, '#6a0610'], [0.62, '#d42a10'], [0.85, '#ff8a1a'], [1, '#ffd24a']])
  glow(c, 640, 480, 900, '#ffb03a99')
  for (let i = 0; i < 20; i++) {
    c.save()
    c.translate(640, 470)
    c.rotate(i * TAU / 20)
    poly(c, [[-20, 0], [20, 0], [140, -1700], [-140, -1700]], '#ffcf5a12')
    c.restore()
  }
  for (let i = 0; i < 60; i++) tongue(c, ROOM.x + i * 46, 62, flameHeight(ROOM.x + i * 46, i) * 1.25, ((i * 31) % 60) - 30, '#8a0a1455')
}
export function drawBlaze(c: Ctx, t: number): void {
  for (const [layer, color, scale, width] of [[0, ['#ff5a14', '#c8101a'], 1.12, 62], [1, ['#ffb01f', '#ff5a14'], 0.8, 50], [2, ['#fff3a0', '#ffc02a'], 0.46, 36]] as const) {
    const g = c.createLinearGradient(0, 860, 0, 860 - 560 * scale)
    g.addColorStop(0, color[0])
    g.addColorStop(1, `${color[1]}cc`)
    for (let i = 0; i < 36; i++) {
      const x = LIVE.x + i * 60 + layer * 21
      const lick = 1 + 0.16 * Math.sin(t * 2.3 + i * 1.7 + layer) + 0.08 * Math.sin(t * 3.9 + i * 2.9)
      tongue(c, x, width, flameHeight(x, i + layer * 5) * scale * lick, Math.sin(t * 1.9 + i * 1.3 + layer) * 34, g)
    }
  }
}

// ── Stock Rush: a Tokyo parlor at night ──
const NEON = ['#ff3aa8', '#3df0ff', '#ffe45c', '#8a5aff'] as const
const HORIZON = 540
export function paintParlor(c: Ctx): void {
  const rand = mulberry32(777)
  sky(c, [[0, '#080428'], [0.4, '#2a0a6a'], [0.62, '#a01a8a'], [0.7, '#ff4a9a'], [1, '#1a0648']])
  glow(c, 640, HORIZON, 620, '#ff7ad8cc')
  // towers of lit signs down both sides of the street
  for (let i = 0; i < 26; i++) {
    const side = i % 2 ? 1 : -1
    const near = Math.floor(i / 2)
    const w = 86 + near * 5
    const x = 640 + side * (150 + near * 84) - (side < 0 ? w : 0)
    const top = 300 - near * 34 - rand() * 90
    poly(c, [[x, HORIZON + 20], [x, top], [x + w, top], [x + w, HORIZON + 20]], near % 2 ? '#10083c' : '#1c0f58')
    const color = NEON[(near + (side > 0 ? 1 : 0)) % NEON.length]!
    c.strokeStyle = color
    c.lineWidth = 3
    c.shadowColor = color
    c.shadowBlur = 16
    c.strokeRect(x + 6, top + 6, w - 12, HORIZON - top)
    for (let y = top + 22; y < HORIZON - 20; y += 34) {
      if (rand() < 0.25) continue
      c.fillStyle = NEON[Math.floor(rand() * NEON.length)]!
      c.fillRect(x + 16, y, w - 32, rand() < 0.4 ? 20 : 9)
    }
    c.shadowBlur = 0
  }
  const floor = c.createLinearGradient(0, HORIZON, 0, 820)
  floor.addColorStop(0, '#ff5ac8')
  floor.addColorStop(0.2, '#5a1a9a')
  floor.addColorStop(1, '#0a0430')
  c.fillStyle = floor
  c.fillRect(ROOM.x, HORIZON, ROOM.w, 1000 - HORIZON)
}
function lantern(c: Ctx, x: number, y: number, s: number, hue: number, swing: number): void {
  const [light, mid, dark] = [['#ffd8c0', '#ff3a3a', '#a00a24'], ['#ffe0f8', '#ff4ac0', '#8a0a6a'], ['#fff6c0', '#ffb01f', '#b05000']][hue % 3]!
  c.save()
  c.translate(x, 0)
  c.rotate(swing)
  c.strokeStyle = '#ffd84a'
  c.lineWidth = 2
  c.beginPath()
  c.moveTo(0, -200)
  c.lineTo(0, y)
  c.stroke()
  c.translate(0, y)
  c.scale(s, s)
  glow(c, 0, 0, 100, `${mid}88`)
  const g = c.createRadialGradient(-8, -6, 4, 0, 0, 48)
  g.addColorStop(0, light!)
  g.addColorStop(0.5, mid!)
  g.addColorStop(1, dark!)
  c.fillStyle = g
  c.beginPath()
  c.ellipse(0, 0, 44, 37, 0, 0, TAU)
  c.fill()
  c.strokeStyle = '#ffe9a066'
  for (const rx of [14, 30]) {
    c.beginPath()
    c.ellipse(0, 0, rx, 37, 0, 0, TAU)
    c.stroke()
  }
  c.fillStyle = '#ffd84a'
  c.fillRect(-19, -43, 38, 9)
  c.fillRect(-19, 34, 38, 9)
  c.fillRect(-2.5, 43, 5, 26)
  c.restore()
}
export function drawParlor(c: Ctx, t: number): void {
  // the grid rolls toward you
  c.strokeStyle = '#3df0ff'
  c.lineWidth = 2
  c.globalAlpha = 0.75
  c.beginPath()
  for (let i = -12; i <= 12; i++) {
    c.moveTo(640 + i * 30, HORIZON)
    c.lineTo(640 + i * 230, 860)
  }
  for (let i = 0; i < 11; i++) {
    const y = HORIZON + ((i + (t * 0.5) % 1) / 11) ** 2.2 * 330
    c.moveTo(LIVE.x, y)
    c.lineTo(LIVE.x + LIVE.w, y)
  }
  c.stroke()
  c.globalAlpha = 1
  for (let i = 0; i < 9; i++) {
    for (const side of [-1, 1] as const) {
      const x = 640 + side * (452 + i * 78)
      lantern(c, x, 90 + ((i * 5) % 4) * 118, 0.78 + (i % 3) * 0.16, i, Math.sin(t * 0.9 + i * 1.4 + side) * 0.035)
    }
  }
}
