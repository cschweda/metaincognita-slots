// app/components/cabinet/thunder-vault/scene.ts
// A great bank in a thunderstorm. paintBank() is painted once; drawStorm() moves.
import { mulberry32 } from '~/engine/rng'

export const BANK = { x: -680, y: -160, w: 2640, h: 1160 }
const TAU = Math.PI * 2
const GROUND = 690

export function paintBank(c: CanvasRenderingContext2D): void {
  const rand = mulberry32(2017)
  const { x: X0, y: Y0, w: W, h: H } = BANK
  const sky = c.createLinearGradient(0, Y0, 0, GROUND)
  for (const [at, color] of [[0, '#0b0f3a'], [0.35, '#2a1f7a'], [0.65, '#5a36b8'], [0.85, '#b04ac0'], [1, '#ff9a6a']] as const) sky.addColorStop(at, color)
  c.fillStyle = sky
  c.fillRect(X0, Y0, W, H)

  // storm clouds, heaped
  for (let layer = 0; layer < 3; layer++) {
    for (let i = 0; i < 46; i++) {
      const x = X0 + rand() * W
      const y = Y0 + 20 + layer * 95 + rand() * 90
      const r = 60 + rand() * 80
      const g = c.createRadialGradient(x - r * 0.3, y - r * 0.4, r * 0.1, x, y, r)
      const [lit, dark] = ([['#5a5ab8', '#1a1a58'], ['#8a7ae0', '#3a2a8a'], ['#c09af0', '#5a3aa8']] as const)[layer]!
      g.addColorStop(0, lit)
      g.addColorStop(0.75, dark)
      g.addColorStop(1, `${dark}00`)
      c.fillStyle = g
      c.beginPath()
      c.arc(x, y, r, 0, TAU)
      c.fill()
    }
  }

  // the bank: marble columns either side, under a gold cornice
  const column = (x: number, top: number, w: number): void => {
    const g = c.createLinearGradient(x, 0, x + w, 0)
    for (const [at, color] of [[0, '#8a7ac8'], [0.25, '#fff4ff'], [0.55, '#c8b4f0'], [1, '#4a3a90']] as const) g.addColorStop(at, color)
    c.fillStyle = g
    c.fillRect(x, top, w, GROUND - top)
    c.fillStyle = '#3a2a8055'
    for (let i = 1; i < 6; i++) c.fillRect(x + w * i / 6 - 2, top + 34, 4, GROUND - top - 60)
    const gold = c.createLinearGradient(0, top - 16, 0, top + 30)
    gold.addColorStop(0, '#fff3a8')
    gold.addColorStop(0.5, '#ffb91f')
    gold.addColorStop(1, '#a35200')
    c.fillStyle = gold
    c.fillRect(x - 12, top - 14, w + 24, 18)
    c.fillRect(x - 6, top + 6, w + 12, 12)
    for (const side of [x - 4, x + w + 4]) {
      c.beginPath()
      c.arc(side, top + 14, 13, 0, TAU)
      c.fill()
    }
    c.fillStyle = '#d8c8f8'
    c.fillRect(x - 10, GROUND - 28, w + 20, 28)
  }
  const wing = (x: number, w: number, top: number): void => {
    const wall = c.createLinearGradient(0, top, 0, GROUND)
    wall.addColorStop(0, '#4a3aa0')
    wall.addColorStop(1, '#241458')
    c.fillStyle = wall
    c.fillRect(x, top, w, GROUND - top)
    for (let wx = x + 60; wx < x + w - 50; wx += 128) { // tall lit windows
      const lit = c.createLinearGradient(0, top + 120, 0, GROUND - 80)
      lit.addColorStop(0, '#fff3a8')
      lit.addColorStop(1, '#ff9a2a')
      c.fillStyle = lit
      c.fillRect(wx + 48, top + 140, 40, 270)
      c.beginPath()
      c.arc(wx + 68, top + 140, 20, Math.PI, TAU)
      c.fill()
    }
    for (let cx = x + 24; cx < x + w - 40; cx += 128) column(cx, top + 70, 56)
    c.fillStyle = '#e8dcff'
    c.fillRect(x - 14, top + 28, w + 28, 30)
    c.fillStyle = '#ffc93a'
    c.fillRect(x - 20, top + 16, w + 40, 13)
    c.fillStyle = '#c8b4f0' // pediment
    c.beginPath()
    c.moveTo(x - 20, top + 16)
    c.lineTo(x + w / 2, top - 84)
    c.lineTo(x + w + 20, top + 16)
    c.fill()
    c.strokeStyle = '#ffc93a'
    c.lineWidth = 9
    c.stroke()
  }
  wing(-420, 590, 130)
  wing(1110, 590, 130)

  // wet stone steps, shining gold
  const steps = c.createLinearGradient(0, GROUND, 0, Y0 + H)
  steps.addColorStop(0, '#7a5ad0')
  steps.addColorStop(0.4, '#2a1a78')
  steps.addColorStop(1, '#0a0a22')
  c.fillStyle = steps
  c.fillRect(X0, GROUND, W, Y0 + H - GROUND)
  for (let i = 0; i < 5; i++) {
    c.fillStyle = '#d8c8ff66'
    c.fillRect(X0, GROUND + i * 36, W, 3)
  }

  // heaps of gold bars and coins
  const bar = (x: number, y: number): void => {
    c.fillStyle = '#e8930c'
    c.beginPath()
    c.moveTo(x, y)
    c.lineTo(x + 12, y - 24)
    c.lineTo(x + 58, y - 24)
    c.lineTo(x + 70, y)
    c.fill()
    c.fillStyle = '#ffe27a'
    c.beginPath()
    c.moveTo(x + 12, y - 24)
    c.lineTo(x + 20, y - 34)
    c.lineTo(x + 56, y - 34)
    c.lineTo(x + 58, y - 24)
    c.fill()
    c.fillStyle = '#fff6c0'
    c.fillRect(x + 20, y - 17, 28, 3)
  }
  for (const [x0, n] of [[-330, 6], [-60, 4], [1090, 4], [1300, 6]] as const) {
    for (let row = 0; row < n; row++) for (let i = 0; i < n - row; i++) bar(x0 + row * 37 + i * 74, 770 - row * 34)
  }
  for (let i = 0; i < 420; i++) {
    const x = X0 + rand() * W
    const y = 762 + rand() ** 0.7 * 90
    c.fillStyle = ['#ffd23f', '#ffb01a', '#fff0a0', '#d47c08'][Math.floor(rand() * 4)]!
    c.beginPath()
    c.ellipse(x, y, 11, 5, rand() - 0.5, 0, TAU)
    c.fill()
  }
  const fade = c.createLinearGradient(0, 850, 0, Y0 + H)
  fade.addColorStop(0, '#0a0a2200')
  fade.addColorStop(1, '#0a0a22')
  c.fillStyle = fade
  c.fillRect(X0, 850, W, Y0 + H - 850)
}

/** A jagged bolt between two points; the same seed always gives the same bolt. */
export function drawBolt(c: CanvasRenderingContext2D, from: [number, number], to: [number, number], seed: number, alpha: number, width: number): void {
  const rand = mulberry32(seed)
  const steps = 11
  const across = Math.hypot(to[0] - from[0], to[1] - from[1]) * 0.09
  c.save()
  c.lineJoin = 'round'
  c.beginPath()
  c.moveTo(...from)
  for (let i = 1; i < steps; i++) {
    c.lineTo(from[0] + (to[0] - from[0]) * i / steps + (rand() - 0.5) * across * 2, from[1] + (to[1] - from[1]) * i / steps + (rand() - 0.5) * across)
  }
  c.lineTo(...to)
  for (const [w, color, a] of [[6, '#5a8cff', 0.3], [2.6, '#9ae8ff', 0.7], [1, '#ffffff', 1]] as const) {
    c.globalAlpha = alpha * a
    c.strokeStyle = color
    c.lineWidth = width * w
    c.stroke()
  }
  c.restore()
}

const STRIKES = [[-250, 40, -180, 150], [250, -10, 120, 260], [1420, 30, 1350, 150], [1000, -10, 1150, 260]] as const
/** One strike every few seconds that fades slowly: never a strobe. */
const PERIOD = 2.6

export function drawStorm(c: CanvasRenderingContext2D, t: number): void {
  const n = Math.floor(t / PERIOD)
  const age = t / PERIOD - n
  const [x0, y0, x1, y1] = STRIKES[n % STRIKES.length]!
  const light = Math.max(0, 1 - age * 1.7)
  if (light > 0) {
    // kept clear of the canvas's top edge, which would cut it off square
    const gy = 250
    const r = 245
    const g = c.createRadialGradient(x1, gy, 0, x1, gy, r)
    g.addColorStop(0, `rgba(190,215,255,${(light * 0.4).toFixed(3)})`)
    g.addColorStop(1, 'rgba(190,215,255,0)')
    c.fillStyle = g
    c.fillRect(x1 - r, gy - r, r * 2, r * 2)
    drawBolt(c, [x0, y0], [x1, y1 + 60], n + 7, light, 2.4)
    drawBolt(c, [(x0 + x1) / 2, (y0 + y1) / 2], [x1 + 90, y1 + 20], n + 90, light * 0.7, 1.3)
  }
  c.strokeStyle = 'rgba(200,220,255,.34)'
  c.lineWidth = 2
  c.beginPath()
  for (let i = 0; i < 130; i++) {
    const speed = 520 + (i * 37) % 260
    const y = (i * 113 + t * speed) % 900 - 40
    const x = -400 + (i * 211) % 2080 - y * 0.16
    c.moveTo(x, y)
    c.lineTo(x - 5, y + 30)
  }
  c.stroke()
}
