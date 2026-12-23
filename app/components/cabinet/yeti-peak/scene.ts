// app/components/cabinet/yeti-peak/scene.ts
// Snowy peaks under the northern lights. paintPeaks() is painted once; drawPeaks() moves.
import { mulberry32 } from '~/engine/rng'
import { disc, fade, glow, ground, TAU, type Ctx } from '~/components/cabinet/paint'

export const PEAKS = { x: -680, y: -160, w: 2640, h: 1160 }

/** A mountain with a lit side, a shaded side and a ragged snow cap. */
function peak(c: Ctx, x: number, top: number, half: number, base: number): void {
  const h = base - top
  c.fillStyle = fade(c, top, base, ['#4a8ac8', '#2a5a9a'])
  c.beginPath()
  c.moveTo(x - half, base)
  c.lineTo(x, top)
  c.lineTo(x + half, base)
  c.fill()
  c.fillStyle = '#12306a88'
  c.beginPath()
  c.moveTo(x, top)
  c.lineTo(x + half * 0.16, top + h * 0.5)
  c.lineTo(x - half * 0.06, base)
  c.lineTo(x + half, base)
  c.fill()
  c.fillStyle = '#f4fcff'
  c.beginPath()
  c.moveTo(x, top)
  for (const [dx, dy] of [[0.36, 0.36], [0.22, 0.3], [0.13, 0.44], [0.02, 0.31], [-0.1, 0.42], [-0.2, 0.3], [-0.38, 0.38]] as const) c.lineTo(x + dx * half, top + dy * h)
  c.fill()
}

function pine(c: Ctx, x: number, y: number, s: number): void {
  c.fillStyle = '#4a2a1a'
  c.fillRect(x - 9 * s, y - 8 * s, 18 * s, 30 * s)
  for (let i = 0; i < 4; i++) {
    const top = y + (-170 + i * 34) * s
    const w = (30 + i * 13) * s
    c.fillStyle = i % 2 ? '#0c4a5c' : '#0f5a6a'
    c.beginPath()
    c.moveTo(x, top)
    c.lineTo(x + w, top + 66 * s)
    c.lineTo(x - w, top + 66 * s)
    c.fill()
    c.fillStyle = '#f4fcff'
    c.beginPath()
    c.moveTo(x, top)
    c.lineTo(x + w * 0.76, top + 50 * s)
    c.quadraticCurveTo(x + w * 0.3, top + 34 * s, x, top + 52 * s)
    c.quadraticCurveTo(x - w * 0.36, top + 34 * s, x - w * 0.76, top + 50 * s)
    c.fill()
  }
}

/** An igloo with a warm light inside. */
function igloo(c: Ctx, x: number, y: number, r: number): void {
  glow(c, x, y - r * 0.2, r * 2, '#ffc86a88')
  c.fillStyle = fade(c, y - r, y, ['#ffffff', '#a8d8f4'])
  c.beginPath()
  c.arc(x, y, r, Math.PI, TAU)
  c.fill()
  c.strokeStyle = '#6ab0dc'
  c.lineWidth = 3
  for (const k of [0.35, 0.68]) {
    const half = Math.sqrt(1 - k * k) * r
    c.beginPath()
    c.moveTo(x - half, y - k * r)
    c.lineTo(x + half, y - k * r)
    c.stroke()
  }
  c.fillStyle = '#ffffff'
  c.beginPath()
  c.arc(x, y, r * 0.46, Math.PI, TAU)
  c.fill()
  c.fillStyle = '#ffb84a'
  c.beginPath()
  c.arc(x, y, r * 0.33, Math.PI, TAU)
  c.fill()
}

export function paintPeaks(c: Ctx): void {
  const rand = mulberry32(8848)
  const { x: X0, y: Y0, w: W, h: H } = PEAKS
  c.fillStyle = fade(c, Y0, 700, ['#030a30', '#0a2a6a', '#1f6aa8', '#8ad8f0'])
  c.fillRect(X0, Y0, W, H)
  for (let i = 0; i < 260; i++) disc(c, X0 + rand() * W, Y0 + rand() * 520, 0.7 + rand() * 1.9, `rgba(255,255,255,${0.4 + rand() * 0.6})`)
  glow(c, 640, 330, 640, '#6ad8ff66')
  for (const [x, top, half] of [[-520, 210, 330], [-190, 120, 380], [180, 250, 280], [470, 130, 330], [860, 110, 350], [1130, 240, 270], [1480, 130, 380], [1800, 220, 330]] as const) peak(c, x, top, half, 660)
  ground(c, [[X0, 620], [-300, 560], [240, 640], [640, 580], [1040, 640], [1580, 560], [X0 + W, 620]], Y0 + H, fade(c, 560, 760, ['#c8ecff', '#8cc8ec']))
  for (const side of [-1, 1] as const) {
    const at = (d: number): number => 640 + side * d
    for (const [d, y, s] of [[1260, 640, 1.3], [1090, 610, 0.9], [960, 650, 1.2], [780, 610, 0.8], [1190, 730, 2], [840, 720, 1.7]] as const) pine(c, at(d), y, s)
    igloo(c, at(1010), 760, 84)
  }
  ground(c, [[X0, 730], [-280, 690], [220, 760], [640, 690], [1060, 760], [1560, 690], [X0 + W, 730]], Y0 + H, fade(c, 690, 1000, ['#ffffff', '#b8e0f8']))
}

const LIGHTS = [['#3dffa8', 200], ['#4ad0ff', 250], ['#c06aff', 305]] as const
export function drawPeaks(c: Ctx, t: number): void {
  // the northern lights: three slow curtains
  c.globalCompositeOperation = 'lighter'
  for (const [i, [color, y]] of LIGHTS.entries()) {
    const wave = (x: number): number => y + Math.sin(x / 210 + t * 0.35 + i * 2) * 34 + Math.sin(x / 90 - t * 0.22 + i) * 13
    const g = c.createLinearGradient(0, y - 190, 0, y + 50)
    g.addColorStop(0, `${color}00`)
    g.addColorStop(0.75, `${color}66`)
    g.addColorStop(1, `${color}00`)
    c.fillStyle = g
    c.beginPath()
    for (let x = -400; x <= 1680; x += 40) c.lineTo(x, wave(x) + 40)
    for (let x = 1680; x >= -400; x -= 40) c.lineTo(x, wave(x) - 190)
    c.fill()
  }
  c.globalCompositeOperation = 'source-over'
  for (let i = 0; i < 90; i++) { // snowfall
    const y = (i * 137 + t * (26 + i % 5 * 9)) % 860
    const x = -400 + (i * 331 + Math.sin(t * 0.7 + i) * 26 + 2080) % 2080
    disc(c, x, y, 1.6 + i % 4, '#ffffffdd')
  }
}
