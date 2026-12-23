// app/components/cabinet/wonder-wheel/scene.ts
// A fairground at night. paintFair() is painted once; drawRides() moves. Both
// use the wide cabinet's coordinates (0,0 to 1280,800) and bleed past its edges.
import { mulberry32 } from '~/engine/rng'

export const FAIR = { x: -680, y: -160, w: 2640, h: 1160 }
export const RIDES = { x: -400, w: 2080, h: 760 }

const TAU = Math.PI * 2
const NEON = ['#ff3d9a', '#29e0ff', '#ffd23f', '#9d5cff', '#4dff9a']

/** Roller-coaster rail height at x. */
export function railY(x: number): number {
  return 300 + Math.sin(x / 210) * 150 + Math.sin(x / 97 + 1) * 45
}

export function paintFair(c: CanvasRenderingContext2D): void {
  const rand = mulberry32(21)
  const { x: X0, y: Y0, w: W, h: H } = FAIR
  const right = X0 + W
  const sky = c.createLinearGradient(0, Y0, 0, 800)
  for (const [at, color] of [[0, '#0a0638'], [0.4, '#2a0f7a'], [0.68, '#8a1fa0'], [0.86, '#ff4f8b'], [1, '#ffb05a']] as const) sky.addColorStop(at, color)
  c.fillStyle = sky
  c.fillRect(X0, Y0, W, H)
  for (let i = 0; i < 260; i++) {
    c.fillStyle = `rgba(255,255,255,${0.3 + rand() * 0.7})`
    c.beginPath()
    c.arc(X0 + rand() * W, Y0 + rand() * 520, rand() * 1.9, 0, TAU)
    c.fill()
  }

  // searchlights
  for (const [x, lean, color] of [[-420, 260, '#29e0ff'], [120, -220, '#ff3d9a'], [1190, 240, '#ffd23f'], [1700, -260, '#9d5cff']] as const) {
    const g = c.createLinearGradient(x, 760, x + lean, -160)
    g.addColorStop(0, `${color}66`)
    g.addColorStop(1, `${color}00`)
    c.fillStyle = g
    c.beginPath()
    c.moveTo(x - 8, 760)
    c.lineTo(x + lean - 90, -160)
    c.lineTo(x + lean + 90, -160)
    c.lineTo(x + 8, 760)
    c.fill()
  }

  // coaster trestle
  c.lineWidth = 2
  c.strokeStyle = '#c08cff66'
  for (let x = X0; x < right; x += 34) {
    c.beginPath()
    c.moveTo(x, railY(x))
    c.lineTo(x, 780)
    c.moveTo(x, railY(x) + 40)
    c.lineTo(x + 34, railY(x + 34) + 120)
    c.stroke()
  }
  for (const [offset, color, width] of [[0, '#ff3d9a', 7], [0, '#ffe0f2', 2.5], [13, '#29e0ff', 3]] as const) {
    c.strokeStyle = color
    c.lineWidth = width
    c.shadowColor = color
    c.shadowBlur = 16
    c.beginPath()
    for (let x = X0; x <= right; x += 10) c.lineTo(x, railY(x) + offset)
    c.stroke()
  }
  c.shadowBlur = 0

  // big tops
  const tent = (cx: number, base: number, w: number, h: number, a: string, b: string): void => {
    const top = base - h
    const eave = base - h * 0.42
    const n = 10
    for (let i = 0; i < n; i++) {
      const x0 = cx - w / 2 + w * i / n
      const x1 = x0 + w / n
      c.fillStyle = i % 2 ? a : b
      c.beginPath()
      c.moveTo(cx, top)
      c.quadraticCurveTo(cx + (x0 - cx) * 0.4, eave - h * 0.16, x0, eave)
      c.lineTo(x1, eave)
      c.quadraticCurveTo(cx + (x1 - cx) * 0.4, eave - h * 0.16, cx, top)
      c.fill()
      c.fillRect(cx + (x0 - cx) * 0.9, eave, w / n * 0.9 + 1, base - eave)
      c.beginPath()
      c.arc((x0 + x1) / 2, eave, w / n / 2, 0, Math.PI)
      c.fill()
    }
    const shade = c.createLinearGradient(cx - w / 2, 0, cx + w / 2, 0)
    shade.addColorStop(0, '#1a004088')
    shade.addColorStop(0.45, '#fff2c022')
    shade.addColorStop(1, '#1a0040aa')
    c.fillStyle = shade
    c.beginPath()
    c.moveTo(cx, top)
    c.lineTo(cx + w / 2, eave)
    c.lineTo(cx + w * 0.45, base)
    c.lineTo(cx - w * 0.45, base)
    c.lineTo(cx - w / 2, eave)
    c.fill()
    c.fillStyle = '#ffd23f'
    c.beginPath()
    c.moveTo(cx, top - 44)
    c.lineTo(cx + 34, top - 32)
    c.lineTo(cx, top - 20)
    c.fill()
    c.fillRect(cx - 2, top - 44, 4, 46)
    lights(cx - w / 2, eave, cx + w / 2, eave, 16, 0)
  }
  const lights = (x0: number, y0: number, x1: number, y1: number, n: number, sag: number): void => {
    for (let i = 0; i <= n; i++) {
      const t = i / n
      const x = x0 + (x1 - x0) * t
      const y = y0 + (y1 - y0) * t + Math.sin(t * Math.PI) * sag
      const color = NEON[i % NEON.length]!
      const g = c.createRadialGradient(x, y, 0, x, y, 15)
      g.addColorStop(0, '#fff')
      g.addColorStop(0.25, color)
      g.addColorStop(1, `${color}00`)
      c.fillStyle = g
      c.beginPath()
      c.arc(x, y, 15, 0, TAU)
      c.fill()
    }
  }
  tent(-430, 790, 420, 330, '#ffb020', '#c2185b')
  tent(1720, 790, 440, 340, '#29c5ff', '#5b21b6')
  tent(-30, 800, 330, 270, '#fff0d8', '#e8174e')
  tent(1330, 800, 340, 290, '#ffe14a', '#e0359a')
  tent(680, 800, 300, 230, '#fff0d8', '#7c3aed')
  lights(-680, 60, -120, 40, 18, 70)
  lights(-120, 40, 660, 20, 26, 60)
  lights(660, 20, 1400, 40, 24, 50)
  lights(1400, 40, 1960, 60, 18, 70)

  // the crowd
  c.fillStyle = '#14052e'
  for (let x = X0; x < right; x += 15 + rand() * 13) {
    const y = 800 - rand() * 18
    c.beginPath()
    c.arc(x, y - 20, 7, 0, TAU)
    c.fill()
    c.fillRect(x - 9, y - 14, 18, 60)
  }
  const fade = c.createLinearGradient(0, 770, 0, Y0 + H)
  fade.addColorStop(0, '#14052e00')
  fade.addColorStop(0.35, '#14052e')
  c.fillStyle = fade
  c.fillRect(X0, 770, W, Y0 + H - 770)
}

function ferris(c: CanvasRenderingContext2D, cx: number, cy: number, r: number, t: number): void {
  c.save()
  c.translate(cx, cy)
  c.strokeStyle = '#e9d5ff'
  c.lineWidth = 7
  c.beginPath()
  c.moveTo(-r * 0.5, r * 1.75)
  c.lineTo(0, 0)
  c.lineTo(r * 0.5, r * 1.75)
  c.stroke()
  for (const [k, color, w] of [[1, '#ff3d9a', 6], [0.93, '#29e0ff', 3], [0.5, '#ffd23f', 3]] as const) {
    c.strokeStyle = `${color}55`
    c.lineWidth = w * 3
    c.beginPath()
    c.arc(0, 0, r * k, 0, TAU)
    c.stroke()
    c.strokeStyle = color
    c.lineWidth = w
    c.stroke()
  }
  for (let i = 0; i < 14; i++) {
    const a = t * 0.16 + i / 14 * TAU
    const x = Math.cos(a) * r
    const y = Math.sin(a) * r
    const color = NEON[i % NEON.length]!
    c.strokeStyle = '#d8b4fe99'
    c.lineWidth = 2
    c.beginPath()
    c.moveTo(0, 0)
    c.lineTo(x, y)
    c.stroke()
    // cabins hang level however far the wheel has turned
    c.fillStyle = color
    c.beginPath()
    c.arc(x, y + 14, 16, 0, TAU)
    c.fill()
    c.fillStyle = '#fff6c8'
    c.fillRect(x - 9, y + 5, 18, 9)
    c.fillStyle = '#1a0040'
    c.fillRect(x - 17, y + 15, 34, 3)
  }
  c.fillStyle = '#ffd23f'
  c.beginPath()
  c.arc(0, 0, 16, 0, TAU)
  c.fill()
  c.restore()
}

export function drawRides(c: CanvasRenderingContext2D, t: number): void {
  ferris(c, -165, 400, 215, t)
  ferris(c, 1500, 380, 235, -t * 0.8)
  const lead = RIDES.x - 100 + (t * 260) % (RIDES.w + 500)
  for (let i = 0; i < 7; i++) {
    const x = lead - i * 46
    const y = railY(x)
    c.save()
    c.translate(x, y)
    c.rotate(Math.atan2(railY(x + 4) - y, 4))
    c.fillStyle = i === 0 ? '#ffd23f' : NEON[i % 2]!
    c.beginPath()
    c.roundRect(-20, -24, 40, 20, 7)
    c.fill()
    c.fillStyle = '#1a0040'
    for (const px of [-8, 8]) { // riders, arms up
      c.beginPath()
      c.arc(px, -30, 5, 0, TAU)
      c.fill()
      c.fillRect(px - 7, -44, 2.5, 16)
      c.fillRect(px + 5, -44, 2.5, 16)
    }
    c.restore()
  }
}
