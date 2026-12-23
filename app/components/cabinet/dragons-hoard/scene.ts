// app/components/cabinet/dragons-hoard/scene.ts
// The night valley, painted once. Coordinates are the cabinet's (0,0 to
// 1280,800); the scene bleeds past every edge so the page and theater fill.
import { mulberry32 } from '~/engine/rng'

export const SCENE = { x: -680, y: -160, w: 2640, h: 1160 }

export function paintScene(c: CanvasRenderingContext2D): void {
  const rand = mulberry32(8) // same sky every visit
  const { x: X0, y: Y0, w: W, h: H } = SCENE
  const right = X0 + W
  const bottom = Y0 + H
  const TAU = Math.PI * 2

  const sky = c.createLinearGradient(0, Y0, 0, 800)
  for (const [at, color] of [[0, '#1a0a5e'], [0.4, '#7a1fae'], [0.62, '#ff4f7b'], [0.8, '#ffa24a'], [1, '#ffd98a']] as const) sky.addColorStop(at, color)
  c.fillStyle = sky
  c.fillRect(X0, Y0, W, H)
  const moon = c.createRadialGradient(640, 340, 10, 640, 340, 640)
  moon.addColorStop(0, '#fff6c0ee')
  moon.addColorStop(0.22, '#ffd06a99')
  moon.addColorStop(1, '#ffd06a00')
  c.fillStyle = moon
  c.fillRect(X0, Y0, W, H)
  for (let i = 0; i < 190; i++) {
    c.fillStyle = `rgba(255,255,255,${0.3 + rand() * 0.7})`
    c.beginPath()
    c.arc(X0 + rand() * W, Y0 + rand() * 420, rand() * 1.8, 0, TAU)
    c.fill()
  }

  const ridge = (y: number, height: number, top: string, base: string, step: number, seed: number): void => {
    c.beginPath()
    c.moveTo(X0, bottom)
    for (let x = X0, i = 0; x <= right + step; x += step, i++) {
      c.lineTo(x, y - Math.abs(Math.sin(i * 1.7 + seed)) * height - Math.sin(i * 0.6 + seed) * height * 0.4)
    }
    c.lineTo(right, bottom)
    const g = c.createLinearGradient(0, y - height, 0, 800)
    g.addColorStop(0, top)
    g.addColorStop(1, base)
    c.fillStyle = g
    c.fill()
  }
  ridge(480, 160, '#a63aa8', '#ff7a8a', 90, 1)
  ridge(576, 136, '#5f1f96', '#c23a92', 110, 3)

  const pagoda = (px: number, py: number, s: number): void => {
    for (let i = 0; i < 5; i++) {
      const w = (120 - i * 17) * s
      const y = py - i * 50 * s
      c.fillStyle = '#ffb84a'
      c.fillRect(px - w * 0.32, y - 34 * s, w * 0.64, 34 * s)
      c.fillStyle = '#b01840'
      for (let k = -2; k <= 2; k++) c.fillRect(px + k * w * 0.13 - 2 * s, y - 34 * s, 4 * s, 34 * s)
      const roof = c.createLinearGradient(0, y - 56 * s, 0, y - 26 * s)
      roof.addColorStop(0, '#19c9a0')
      roof.addColorStop(1, '#054a63')
      c.fillStyle = roof
      c.beginPath()
      c.moveTo(px - w * 0.72, y - 36 * s)
      c.quadraticCurveTo(px - w * 0.4, y - 32 * s, px - w * 0.26, y - 56 * s)
      c.lineTo(px + w * 0.26, y - 56 * s)
      c.quadraticCurveTo(px + w * 0.4, y - 32 * s, px + w * 0.72, y - 36 * s)
      c.quadraticCurveTo(px, y - 20 * s, px - w * 0.72, y - 36 * s)
      c.fill()
      c.strokeStyle = '#ffe27a'
      c.lineWidth = 2.5 * s
      c.stroke()
    }
    c.fillStyle = '#ffe27a'
    c.fillRect(px - 3 * s, py - 290 * s, 6 * s, 40 * s)
  }
  pagoda(-330, 730, 0.9)
  pagoda(1610, 730, 0.9)
  pagoda(6, 744, 1.35)
  pagoda(1280, 744, 1.35)
  ridge(746, 40, '#2c0f6b', '#14053a', 65, 5)

  const cloud = (cx: number, cy: number, s: number): void => {
    for (const [dx, dy, r] of [[-60, 8, 26], [-28, -8, 36], [12, -14, 42], [50, 2, 32], [80, 12, 20]] as const) {
      const g = c.createRadialGradient(cx + dx * s, cy + (dy - 12) * s, 2, cx + dx * s, cy + dy * s, r * s)
      g.addColorStop(0, '#fff8ee')
      g.addColorStop(0.7, '#ffc0d8')
      g.addColorStop(1, '#e07ad0')
      c.fillStyle = g
      c.beginPath()
      c.arc(cx + dx * s, cy + dy * s, r * s, 0, TAU)
      c.fill()
    }
  }
  for (const [x, y, s] of [[-8, 784, 1.6], [265, 816, 1.4], [1043, 816, 1.5], [1302, 792, 1.5], [-330, 800, 1.7], [-570, 780, 1.4], [1600, 800, 1.7], [1850, 780, 1.4], [93, 160, 0.7], [1216, 104, 0.8], [-280, 90, 1], [1560, 190, 1]] as const) cloud(x, y, s)

  const lantern = (x: number, y: number, s: number): void => {
    const r = 34 * s
    const glow = c.createRadialGradient(x, y, 2, x, y, r * 2.6)
    glow.addColorStop(0, '#ffcf5acc')
    glow.addColorStop(1, '#ff4a2f00')
    c.fillStyle = glow
    c.beginPath()
    c.arc(x, y, r * 2.6, 0, TAU)
    c.fill()
    c.fillStyle = '#ffe27a'
    c.fillRect(x - 1, Y0, 2, y - Y0)
    const body = c.createRadialGradient(x, y, 2, x, y, r)
    body.addColorStop(0, '#fff0a0')
    body.addColorStop(0.5, '#ff4a2f')
    body.addColorStop(1, '#a00028')
    c.fillStyle = body
    c.beginPath()
    c.ellipse(x, y, r, r * 0.82, 0, 0, TAU)
    c.fill()
    c.fillStyle = '#ffd84a'
    c.fillRect(x - r * 0.4, y - r * 0.95, r * 0.8, r * 0.2)
    c.fillRect(x - r * 0.4, y + r * 0.75, r * 0.8, r * 0.2)
    c.fillRect(x - 2, y + r * 0.9, 4, r * 0.8)
  }
  for (const [x, y, s] of [[-37, 240, 1], [64, 320, 0.8], [1317, 264, 1], [1223, 336, 0.8], [-220, 330, 1.1], [-430, 210, 0.9], [1500, 320, 1.1], [1720, 220, 0.9]] as const) lantern(x, y, s)

  // melt into the page color below the cabinet
  const fade = c.createLinearGradient(0, 780, 0, bottom)
  fade.addColorStop(0, '#14053a00')
  fade.addColorStop(0.75, '#14053a')
  c.fillStyle = fade
  c.fillRect(X0, 780, W, bottom - 780)
}
