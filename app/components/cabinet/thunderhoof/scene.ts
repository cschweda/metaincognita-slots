// app/components/cabinet/thunderhoof/scene.ts
// A prairie at sundown with a storm coming in. paintPrairie() is painted once;
// drawPrairie() moves.
import { disc, fade, glow, ground, TAU, type Ctx } from '~/components/cabinet/paint'

export const PRAIRIE = { x: -680, y: -160, w: 2640, h: 1160 }
const HORIZON = 600

function mesa(c: Ctx, x: number, w: number, h: number, light: string, dark: string): void {
  c.fillStyle = fade(c, HORIZON - h, HORIZON + 20, [light, dark])
  c.beginPath()
  c.moveTo(x - w * 0.62, HORIZON + 20)
  c.lineTo(x - w * 0.44, HORIZON - h * 0.35)
  c.lineTo(x - w * 0.36, HORIZON - h * 0.4)
  c.lineTo(x - w * 0.33, HORIZON - h)
  c.lineTo(x + w * 0.3, HORIZON - h * 0.97)
  c.lineTo(x + w * 0.35, HORIZON - h * 0.42)
  c.lineTo(x + w * 0.46, HORIZON - h * 0.33)
  c.lineTo(x + w * 0.62, HORIZON + 20)
  c.fill()
  c.strokeStyle = '#2a081844'
  c.lineWidth = 5
  for (const k of [0.22, 0.45, 0.66]) {
    c.beginPath()
    c.moveTo(x - w * 0.36, HORIZON - h * k)
    c.lineTo(x + w * 0.36, HORIZON - h * (k - 0.02))
    c.stroke()
  }
}

/** A running bison in outline. `gait` swings the legs. */
export function runner(c: Ctx, x: number, y: number, s: number, dir: 1 | -1, gait: number, color: string): void {
  c.save()
  c.translate(x, y)
  c.scale(s * dir, s)
  c.strokeStyle = color
  c.fillStyle = color
  c.lineCap = 'round'
  c.lineWidth = 9
  for (const [at, phase] of [[-40, 0], [-32, 2.4], [26, 1.2], [34, 3.6]] as const) {
    const swing = Math.sin(gait + phase)
    c.beginPath()
    c.moveTo(at, -28)
    c.lineTo(at + swing * 14, -12)
    c.lineTo(at + swing * 26, 2 - Math.max(0, Math.cos(gait + phase)) * 9)
    c.stroke()
  }
  c.beginPath()
  c.moveTo(-58, -46)
  c.bezierCurveTo(-52, -72, -20, -66, -2, -80)
  c.bezierCurveTo(16, -98, 42, -88, 50, -66)
  c.bezierCurveTo(66, -68, 78, -54, 74, -40)
  c.bezierCurveTo(74, -24, 58, -14, 50, -24)
  c.bezierCurveTo(30, -10, 8, -22, -14, -24)
  c.bezierCurveTo(-40, -22, -58, -26, -58, -46)
  c.fill()
  c.lineWidth = 5
  c.beginPath()
  c.moveTo(56, -62)
  c.quadraticCurveTo(64, -80, 74, -78)
  c.moveTo(-57, -48)
  c.quadraticCurveTo(-72, -58, -78, -46)
  c.stroke()
  c.restore()
}

export function paintPrairie(c: Ctx): void {
  const { x: X0, y: Y0, w: W, h: H } = PRAIRIE
  c.fillStyle = fade(c, Y0, HORIZON, ['#1a0a4a', '#5a1a8a', '#c8286a', '#ff6a2a', '#ffc84a'])
  c.fillRect(X0, Y0, W, H)
  glow(c, 640, 470, 900, '#ffe070dd')
  // rays from a sun as wide as the machine
  c.save()
  c.globalAlpha = 0.16
  c.fillStyle = '#fff2b0'
  for (let i = 0; i < 22; i++) {
    const a = Math.PI + (i + 0.5) * Math.PI / 22
    c.beginPath()
    c.moveTo(640, 560)
    c.arc(640, 560, 1700, a - 0.035, a + 0.035)
    c.fill()
  }
  c.restore()
  disc(c, 640, 540, 470, '#ff9a2a')
  disc(c, 640, 540, 420, '#ffc23a')
  disc(c, 640, 540, 350, '#ffe46a')
  // storm clouds along the top
  for (let i = 0; i < 46; i++) {
    const x = X0 + (i * 613) % W
    const y = Y0 + 20 + (i * 97) % 190
    disc(c, x, y + 14, 74 + (i * 31) % 52, '#ff7a5a55')
    disc(c, x, y, 74 + (i * 31) % 52, i % 3 === 0 ? '#4a1a6acc' : '#2a0e52dd')
  }
  for (const side of [-1, 1] as const) {
    mesa(c, 640 + side * 1130, 420, 330, '#e0503a', '#7a1a4a')
    mesa(c, 640 + side * 830, 300, 230, '#ff7a3a', '#a0284a')
    mesa(c, 640 + side * 610, 200, 150, '#ff9a4a', '#c03a4a')
  }
  ground(c, [[X0, 596], [-300, 610], [200, 592], [640, 604], [1100, 592], [1580, 610], [X0 + W, 596]], Y0 + H, fade(c, 590, 820, ['#ffb03a', '#c85a1a']))
}

function grass(c: Ctx, y: number, tall: number, colors: readonly [string, string], t: number): void {
  const { x: X0, w: W } = PRAIRIE
  c.lineCap = 'round'
  c.lineWidth = 5
  for (const [k, color] of colors.entries()) {
    c.strokeStyle = color
    c.beginPath()
    for (let i = k; i < 190; i += 2) {
      const x = X0 + i * W / 190
      const h = tall * (0.6 + (i * 37) % 10 / 16)
      const lean = Math.sin(t * 1.4 + i * 0.35) * 9 + 6
      c.moveTo(x, y)
      c.quadraticCurveTo(x + lean * 0.3, y - h * 0.6, x + lean, y - h)
    }
    c.stroke()
  }
}

/** Where a bolt stands, and how bright: one slow flash about every seven seconds. */
export function boltAt(t: number): { x: number, light: number, seed: number } | null {
  const turn = Math.floor(t / 7)
  const age = t - turn * 7
  if (age > 0.9) return null
  const side = turn % 2 === 0 ? -1 : 1
  return { x: 640 + side * (720 + (turn * 137) % 420), light: 1 - age / 0.9, seed: turn }
}

export function drawPrairie(c: Ctx, t: number): void {
  const { x: X0, y: Y0, w: W, h: H } = PRAIRIE
  const bolt = boltAt(t)
  if (bolt !== null) {
    glow(c, bolt.x, 60, 420, `#d8c0ff${Math.round(bolt.light * 120).toString(16).padStart(2, '0')}`)
    c.save()
    c.globalAlpha = bolt.light
    for (const [color, width] of [['#a86aff', 14], ['#ffffff', 5]] as const) {
      c.strokeStyle = color
      c.lineWidth = width
      c.lineJoin = 'round'
      c.beginPath()
      c.moveTo(bolt.x, 20)
      for (let i = 1; i <= 7; i++) c.lineTo(bolt.x + Math.sin(i * 2.3 + bolt.seed) * 46, 20 + i * 74)
      c.stroke()
    }
    c.restore()
  }
  // the herd goes by, far and near, in its own dust
  for (const [n, y, s, speed, color] of [[11, 640, 0.6, 70, '#8a2a3a'], [8, 712, 1.05, 125, '#4a1428']] as const) {
    for (let i = 0; i < n; i++) {
      const run = (i * 2900 / n + (i * 53) % 90 + t * speed) % 2900
      const x = X0 - 130 + run
      const rise = Math.abs(Math.sin(t * 6 + i)) * 7 * s
      disc(c, x - 78 * s, y - 10, 26 * s, '#ffd08a44')
      disc(c, x - 116 * s, y - 20, 36 * s, '#ffd08a2c')
      runner(c, x, y - rise, s, 1, t * 11 + i * 1.9, color)
    }
  }
  c.fillStyle = fade(c, 730, Y0 + H, ['#8a3a10', '#3a1008'])
  c.fillRect(X0, 742, W, Y0 + H - 742)
  grass(c, 760, 52, ['#e08a1a', '#ffc04a'], t)
  grass(c, 868, 74, ['#7a2e0c', '#b8540f'], t + 2)
  for (let i = 0; i < 26; i++) { // seeds and fireflies on the wind
    const x = X0 + (i * 431 + t * (24 + i % 5 * 9)) % W
    const y = 420 + (i * 79) % 330 + Math.sin(t * 1.3 + i) * 18
    c.globalAlpha = 0.4 + 0.4 * Math.sin(t * 2 + i * TAU / 7)
    disc(c, x, y, 3.2, '#fff0a0')
  }
  c.globalAlpha = 1
}
