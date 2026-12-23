// app/components/cabinet/sugar-town/scene.ts
// A candy land under a rainbow. paintCandyland() is painted once; drawCandyland() moves.
import { disc, fade, glow, ground, TAU, type Ctx } from '~/components/cabinet/paint'

export const CANDYLAND = { x: -680, y: -160, w: 2640, h: 1160 }
const RAINBOW = ['#ff5a7a', '#ff9a3a', '#ffe45c', '#5ade7a', '#4ab8ff', '#8a7aff', '#e07aff'] as const
const SWIRL = ['#ff3f8f', '#ffb01f', '#35c8ff'] as const

function lollipop(c: Ctx, x: number, y: number, r: number, turn: number): void {
  c.fillStyle = '#ffffff'
  c.fillRect(x - r * 0.09, y, r * 0.18, r * 3.4)
  disc(c, x, y, r * 1.06, '#c0187a')
  disc(c, x, y, r, '#ffffff')
  for (let i = 0; i < 6; i++) {
    const a = turn + i * TAU / 6
    c.fillStyle = SWIRL[i % 3]!
    c.beginPath()
    c.moveTo(x, y)
    c.quadraticCurveTo(x + Math.cos(a + 0.5) * r * 0.7, y + Math.sin(a + 0.5) * r * 0.7, x + Math.cos(a) * r, y + Math.sin(a) * r)
    c.arc(x, y, r, a, a + TAU / 12)
    c.quadraticCurveTo(x + Math.cos(a + 1) * r * 0.6, y + Math.sin(a + 1) * r * 0.6, x, y)
    c.fill()
  }
  c.strokeStyle = '#ffffffcc'
  c.lineWidth = r * 0.12
  c.lineCap = 'round'
  c.beginPath()
  c.arc(x, y, r * 0.78, Math.PI * 1.1, Math.PI * 1.4)
  c.stroke()
}

function candyCane(c: Ctx, x: number, y: number, s: number, side: 1 | -1): void {
  const trace = (color: string, width: number, dash: number[]): void => {
    c.strokeStyle = color
    c.lineWidth = width * s
    c.setLineDash(dash.map(d => d * s))
    c.beginPath()
    c.moveTo(x, y)
    c.lineTo(x, y - 120 * s)
    c.arc(x + side * 30 * s, y - 120 * s, 30 * s, side > 0 ? Math.PI : 0, side > 0 ? TAU : Math.PI, side < 0)
    c.stroke()
  }
  c.lineCap = 'butt'
  trace('#a8103a', 27, [])
  trace('#ffffff', 22, [])
  trace('#ff1f4a', 22, [13, 14])
  c.setLineDash([])
}

function gumdrop(c: Ctx, x: number, y: number, r: number, color: string): void {
  c.fillStyle = color
  c.beginPath()
  c.moveTo(x - r, y)
  c.quadraticCurveTo(x - r * 0.9, y - r * 1.7, x, y - r * 1.7)
  c.quadraticCurveTo(x + r * 0.9, y - r * 1.7, x + r, y)
  c.fill()
  for (let i = 0; i < 9; i++) disc(c, x + Math.sin(i * 2.4) * r * 0.62, y - r * (0.25 + i * 0.13), r * 0.05, '#ffffffcc')
}

export function paintCandyland(c: Ctx): void {
  const { x: X0, y: Y0, w: W, h: H } = CANDYLAND
  c.fillStyle = fade(c, Y0, 760, ['#2fb0ff', '#7fd6ff', '#ffd6f0', '#ff9ed2'])
  c.fillRect(X0, Y0, W, H)
  glow(c, 640, 240, 620, '#fffbd0ee')
  c.lineWidth = 24
  for (const [i, color] of RAINBOW.entries()) {
    c.strokeStyle = `${color}c0`
    c.beginPath()
    c.ellipse(640, 660, 1010 - i * 23, 700 - i * 23, 0, Math.PI, TAU)
    c.stroke()
  }
  ground(c, [[X0, 540], [-380, 430], [-60, 560], [240, 470], [640, 590], [1040, 470], [1340, 560], [1660, 430], [X0 + W, 540]], Y0 + H, fade(c, 440, 760, ['#ffa8dc', '#ff6ab8']))
  // frosting runs down the far hills
  for (const [x, y, r] of [[-370, 500, 90], [250, 530, 62], [1030, 530, 62], [1650, 500, 90]] as const) {
    c.fillStyle = '#fff4fb'
    c.beginPath()
    c.ellipse(x, y, r * 1.9, r * 0.5, 0, Math.PI, TAU)
    for (let i = 0; i < 6; i++) c.ellipse(x + r * 1.9 - r * 0.317 - i * r * 0.633, y, r * 0.317, r * (0.35 + (i % 3) * 0.22), 0, 0, Math.PI)
    c.fill()
  }
  for (const side of [-1, 1] as const) {
    const at = (d: number): number => 640 + side * d
    lollipop(c, at(1210), 330, 92, 0.3)
    lollipop(c, at(860), 420, 60, 1.1)
    lollipop(c, at(1020), 230, 54, 2)
    candyCane(c, at(1100), 720, 2, side)
    candyCane(c, at(740), 660, 1.3, side < 0 ? 1 : -1)
    gumdrop(c, at(940), 700, 62, '#35c8ff')
    gumdrop(c, at(1290), 730, 80, '#b04cff')
  }
  ground(c, [[X0, 690], [-300, 640], [200, 720], [640, 650], [1080, 720], [1580, 640], [X0 + W, 690]], Y0 + H, '#ffffff')
  ground(c, [[X0, 740], [-260, 700], [220, 770], [640, 700], [1060, 770], [1540, 700], [X0 + W, 740]], Y0 + H, fade(c, 700, 1000, ['#a8ffd8', '#3fd8a0']))
  for (let i = 0; i < 90; i++) { // sprinkles in the grass
    const x = X0 + (i * 977) % W
    c.fillStyle = [...SWIRL, '#ffffff'][i % 4]!
    c.fillRect(x, 786 + (i * 53) % 190, 13, 5)
  }
}

export function drawCandyland(c: Ctx, t: number): void {
  // cotton-candy clouds drift across, wrapping past the edges
  for (let i = 0; i < 7; i++) {
    const x = -560 + (i * 383 + t * (6 + i % 3 * 3)) % 2400
    const y = 40 + (i * 71) % 190
    const s = 0.8 + (i % 3) * 0.3
    const color = i % 2 ? '#ffe0f4ee' : '#ffffffee'
    for (const [dx, dy, r] of [[-46, 10, 28], [0, -6, 40], [46, 8, 31], [16, 16, 30], [-20, 16, 28]] as const) disc(c, x + dx * s, y + dy * s, r * s, color)
  }
}
