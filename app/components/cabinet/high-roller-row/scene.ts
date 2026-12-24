// app/components/cabinet/high-roller-row/scene.ts
// A neon boulevard after dark. paintStrip() is painted once; drawStrip() moves.
import { disc, fade, glow, TAU, type Ctx } from '~/components/cabinet/paint'

export const STRIP = { x: -680, y: -160, w: 2640, h: 1160 }
const NEON = ['#ff3fa0', '#35f0ff', '#ffd23f', '#a86aff', '#5aff9a', '#ff6a3a'] as const

/** Hotels, from the edge of the screen in: how far from the middle, width, height, top. */
const HOTELS = [
  { d: 1210, w: 230, h: 560, top: 'flat' }, { d: 1010, w: 190, h: 430, top: 'spire' },
  { d: 835, w: 180, h: 610, top: 'crown' }, { d: 665, w: 170, h: 470, top: 'dome' },
  { d: 500, w: 170, h: 380, top: 'spire' }, { d: 340, w: 160, h: 300, top: 'flat' }
] as const
const GROUND = 690

function hotel(c: Ctx, x: number, w: number, h: number, top: string, color: string, seed: number): void {
  const y = GROUND - h
  c.fillStyle = fade(c, y, GROUND, ['#3a1470', '#220a50', '#4a1060'])
  c.fillRect(x - w / 2, y, w, h)
  for (let r = 0; r < Math.floor(h / 30) - 1; r++) {
    for (let k = 0; k < Math.floor(w / 24) - 1; k++) {
      const n = (r * 31 + k * 17 + seed * 13) % 11
      c.fillStyle = n < 5 ? '#ffe9a0' : n < 7 ? `${color}cc` : '#160636'
      c.fillRect(x - w / 2 + 16 + k * 24, y + 24 + r * 30, 13, 16)
    }
  }
  c.save()
  c.strokeStyle = color
  c.fillStyle = color
  c.shadowColor = color
  c.shadowBlur = 22
  c.lineWidth = 6
  c.strokeRect(x - w / 2, y, w, h)
  c.beginPath()
  if (top === 'spire') {
    c.moveTo(x - w * 0.3, y)
    c.lineTo(x, y - 110)
    c.lineTo(x + w * 0.3, y)
  } else if (top === 'dome') {
    c.arc(x, y, w * 0.34, Math.PI, TAU)
  } else if (top === 'crown') {
    c.moveTo(x - w / 2, y)
    for (let i = 0; i <= 6; i++) c.lineTo(x - w / 2 + w * i / 6, y - (i % 2 === 0 ? 62 : 22))
    c.lineTo(x + w / 2, y)
  } else {
    c.strokeRect(x - w * 0.36, y - 58, w * 0.72, 44)
  }
  c.stroke()
  c.restore()
}

function palm(c: Ctx, x: number, y: number, s: number): void {
  c.strokeStyle = '#2a0a3a'
  c.lineWidth = 16 * s
  c.beginPath()
  c.moveTo(x, y)
  c.quadraticCurveTo(x + 14 * s, y - 130 * s, x - 4 * s, y - 250 * s)
  c.stroke()
  c.lineCap = 'round'
  for (const [k, color] of [[0, '#0a5a5a'], [1, '#18c8a0']] as const) {
    c.strokeStyle = color
    c.lineWidth = (k === 0 ? 15 : 6) * s
    for (let i = 0; i < 8; i++) {
      const a = Math.PI * (1.02 + i * 0.137)
      c.beginPath()
      c.moveTo(x - 4 * s, y - 250 * s)
      c.quadraticCurveTo(x + Math.cos(a) * 80 * s, y - 290 * s + Math.sin(a) * 60 * s, x + Math.cos(a) * 130 * s, y - 220 * s + Math.sin(a) * 34 * s)
      c.stroke()
    }
  }
  // a string of lights up the trunk
  for (let i = 0; i < 8; i++) disc(c, x + Math.sin(i / 8 * 3) * 10 * s, y - 24 * s - i * 28 * s, 5 * s, NEON[i % NEON.length]!)
}

export function paintStrip(c: Ctx): void {
  const { x: X0, y: Y0, w: W, h: H } = STRIP
  c.fillStyle = fade(c, Y0, GROUND, ['#0a0438', '#2a0a78', '#8a1a9a', '#ff4a8a', '#ffb05a'])
  c.fillRect(X0, Y0, W, H)
  for (let i = 0; i < 130; i++) disc(c, X0 + (i * 733) % W, Y0 + (i * 197) % 460, 1 + (i % 3) * 0.8, i % 4 === 0 ? '#ffe9a0' : '#ffffffcc')
  glow(c, 640, 640, 760, '#ff8a5acc')
  for (const side of [-1, 1] as const) {
    HOTELS.forEach((b, i) => {
      const x = 640 + side * b.d
      const color = NEON[(i + (side > 0 ? 3 : 0)) % NEON.length]!
      glow(c, x, GROUND - b.h * 0.7, 300, `${color}44`)
      hotel(c, x, b.w, b.h, HOTELS[(i + (side > 0 ? 2 : 0)) % HOTELS.length]!.top, color, i * 3 + side)
    })
  }
  // the boulevard runs away to the middle of the glow
  c.fillStyle = fade(c, GROUND, Y0 + H, ['#3a1060', '#12042e'])
  c.fillRect(X0, GROUND, W, Y0 + H - GROUND)
  for (let i = 0; i < 26; i++) {
    const color = NEON[i % NEON.length]!
    const x = X0 + (i + 0.5) * W / 26
    c.fillStyle = `${color}38`
    c.fillRect(x - 26, GROUND, 52, 260)
  }
  c.strokeStyle = '#ffd23f'
  c.lineWidth = 9
  c.setLineDash([70, 50])
  c.beginPath()
  c.moveTo(X0, 846)
  c.lineTo(X0 + W, 846)
  c.stroke()
  c.setLineDash([])
  c.fillStyle = '#ff3fa0'
  c.fillRect(X0, GROUND - 4, W, 8)
  for (const d of [1120, 925, 750]) for (const side of [-1, 1]) palm(c, 640 + side * d, 760, d === 925 ? 0.8 : 1.05)
}

export function drawStrip(c: Ctx, t: number): void {
  // searchlights sweep behind the hotels
  c.save()
  c.globalCompositeOperation = 'lighter'
  for (const [i, x] of [-330, 60, 1220, 1610].entries()) {
    const a = -Math.PI / 2 + Math.sin(t * 0.4 + i * 1.7) * 0.5
    c.fillStyle = `${NEON[i]!}26`
    c.beginPath()
    c.moveTo(x, GROUND)
    c.lineTo(x + Math.cos(a - 0.06) * 1000, GROUND + Math.sin(a - 0.06) * 1000)
    c.lineTo(x + Math.cos(a + 0.06) * 1000, GROUND + Math.sin(a + 0.06) * 1000)
    c.fill()
  }
  c.restore()
  // the neon blinks, one hotel after another
  for (const side of [-1, 1] as const) {
    HOTELS.forEach((b, i) => {
      if (Math.floor(t * 2.2 + i * 1.3 + side) % 4 !== 0) return
      glow(c, 640 + side * b.d, GROUND - b.h, 170, `${NEON[(i + (side > 0 ? 3 : 0)) % NEON.length]!}88`)
    })
  }
  // traffic: white lights one way, red the other
  for (let i = 0; i < 9; i++) {
    const right = i % 2 === 0
    const run = (i * 317 + t * (120 + i % 3 * 40)) % 2300
    const x = right ? -500 + run : 1800 - run
    const y = right ? 806 : 776
    c.fillStyle = NEON[i % NEON.length]!
    c.beginPath()
    c.roundRect(x - 34, y - 15, 68, 19, 9)
    c.roundRect(x - 17, y - 27, 36, 15, 7)
    c.fill()
    disc(c, x - 20, y + 5, 7, '#12042e')
    disc(c, x + 20, y + 5, 7, '#12042e')
    glow(c, x + (right ? 40 : -40), y - 5, 36, '#fff6c0dd')
    glow(c, x + (right ? -36 : 36), y - 5, 18, '#ff2a3add')
  }
}
