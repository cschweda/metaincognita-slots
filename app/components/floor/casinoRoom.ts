// app/components/floor/casinoRoom.ts
// The room behind the machines. paintRoom() is painted once; drawLights() moves.
import { mulberry32 } from '~/engine/rng'

export const ROOM = { w: 1600, h: 900 }
const EYE = { x: 800, y: 330 }
const TAU = Math.PI * 2
const NEON = ['#ff3a9a', '#29e0ff', '#ffd23f', '#a855ff', '#5aff9a', '#ff7a2a'] as const

function glow(c: CanvasRenderingContext2D, x: number, y: number, r: number, color: string, alpha = 1): void {
  const g = c.createRadialGradient(x, y, 0, x, y, r)
  g.addColorStop(0, '#ffffff')
  g.addColorStop(0.25, color)
  g.addColorStop(1, `${color}00`)
  c.globalAlpha = alpha
  c.fillStyle = g
  c.fillRect(x - r, y - r, r * 2, r * 2)
  c.globalAlpha = 1
}

export function paintRoom(c: CanvasRenderingContext2D): void {
  const { w, h } = ROOM
  const rand = mulberry32(777)
  const ceiling = c.createLinearGradient(0, 0, 0, EYE.y)
  ceiling.addColorStop(0, '#1a0840')
  ceiling.addColorStop(1, '#7a1f8a')
  c.fillStyle = ceiling
  c.fillRect(0, 0, w, EYE.y)

  // the carpet: gaudy, and running away to the far wall
  const carpet = c.createLinearGradient(0, EYE.y, 0, h)
  carpet.addColorStop(0, '#d0307a')
  carpet.addColorStop(0.3, '#7a1468')
  carpet.addColorStop(1, '#2a0838')
  c.fillStyle = carpet
  c.fillRect(0, EYE.y, w, h - EYE.y)
  for (let row = 0; row < 15; row++) {
    const near = ((row + 1) / 15) ** 2.3
    const y = EYE.y + near * (h - EYE.y) * 1.05
    const size = 6 + near * 74
    for (let i = -16; i <= 16; i++) {
      const x = EYE.x + (i + (row % 2) / 2) * size * 2.5
      if (x < -90 || x > w + 90) continue
      c.fillStyle = ['#ffb02a', '#29c8e0', '#ff5a9a'][Math.abs(i + row) % 3]!
      c.globalAlpha = 0.5
      c.beginPath()
      c.ellipse(x, y, size, size * 0.34, 0, 0, TAU)
      c.fill()
      c.globalAlpha = 0.9
      c.fillStyle = '#4a0f58'
      c.beginPath()
      c.ellipse(x, y, size * 0.6, size * 0.2, 0, 0, TAU)
      c.fill()
    }
  }
  c.globalAlpha = 1

  // rows of machines down both walls, bigger as they come toward you
  for (let i = 9; i >= 0; i--) {
    const near = ((10 - i) / 10) ** 2
    const tall = 40 + near * 520
    const wide = tall * 0.42
    for (const side of [-1, 1]) {
      const x = EYE.x + side * (120 + near * 720)
      const top = EYE.y + 14 - tall * 0.5
      const color = NEON[(i + (side > 0 ? 3 : 0)) % NEON.length]!
      glow(c, x, top + tall * 0.4, tall * 0.7, color, 0.35)
      c.fillStyle = '#160828'
      c.beginPath()
      c.roundRect(x - wide / 2, top, wide, tall, wide * 0.2)
      c.fill()
      c.strokeStyle = color
      c.lineWidth = 1 + near * 6
      c.stroke()
      const screen = c.createLinearGradient(0, top, 0, top + tall * 0.6)
      screen.addColorStop(0, '#ffffff')
      screen.addColorStop(0.3, color)
      screen.addColorStop(1, '#1a0840')
      c.fillStyle = screen
      c.beginPath()
      c.roundRect(x - wide * 0.38, top + tall * 0.07, wide * 0.76, tall * 0.48, wide * 0.08)
      c.fill()
      c.fillStyle = '#ffd23f'
      c.fillRect(x - wide * 0.38, top + tall * 0.62, wide * 0.76, tall * 0.04)
    }
  }
  glow(c, EYE.x, EYE.y - 10, 330, '#ffb0e0', 0.75)
  for (let i = 0; i < 90; i++) { // far-off sparkle
    c.fillStyle = NEON[Math.floor(rand() * NEON.length)]!
    c.fillRect(EYE.x + (rand() - 0.5) * 420, EYE.y - 34 + rand() * 40, 3, 5)
  }
}

/** Ceiling bulbs that chase toward you, and slow colored beams. */
export function drawLights(c: CanvasRenderingContext2D, t: number): void {
  c.save()
  c.globalCompositeOperation = 'lighter'
  for (let i = 0; i < 5; i++) {
    const x = 160 + i * 320
    const lean = Math.sin(t * 0.35 + i * 1.7) * 230
    const g = c.createLinearGradient(0, 0, 0, 760)
    g.addColorStop(0, `${NEON[i]!}55`)
    g.addColorStop(1, `${NEON[i]!}00`)
    c.fillStyle = g
    c.beginPath()
    c.moveTo(x - 10, 0)
    c.lineTo(x + 10, 0)
    c.lineTo(x + lean + 130, 760)
    c.lineTo(x + lean - 130, 760)
    c.fill()
  }
  for (let ring = 0; ring < 9; ring++) {
    const near = ((ring + 1) / 9) ** 2
    const y = EYE.y - 34 - near * 330
    for (let i = -6; i <= 6; i++) {
      const lit = 0.45 + 0.4 * Math.sin(t * 1.8 - ring * 0.8 + Math.abs(i) * 0.4)
      const x = EYE.x + i * (22 + near * 150)
      c.fillStyle = i % 2 ? '#ffd23f' : '#ff8ad0'
      for (const [r, a] of [[5 + near * 20, 0.25], [3 + near * 11, 0.45], [2 + near * 5, 1]] as const) {
        c.globalAlpha = lit * a
        c.beginPath()
        c.arc(x, y, r, 0, TAU)
        c.fill()
      }
    }
  }
  c.restore()
}
