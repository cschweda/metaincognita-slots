// app/components/cabinet/canal-royale/scene.ts
// Venice on carnival night. paintVenice() is painted once; drawCanal() moves.
import { mulberry32 } from '~/engine/rng'

export const VENICE = { x: -680, y: -160, w: 2640, h: 1160 }
const TAU = Math.PI * 2
const WATER = 610

function glow(c: CanvasRenderingContext2D, x: number, y: number, r: number, color: string): void {
  const g = c.createRadialGradient(x, y, 0, x, y, r)
  g.addColorStop(0, '#fffbe0')
  g.addColorStop(0.2, color)
  g.addColorStop(1, `${color}00`)
  c.fillStyle = g
  c.beginPath()
  c.arc(x, y, r, 0, TAU)
  c.fill()
}

export function paintVenice(c: CanvasRenderingContext2D): void {
  const rand = mulberry32(1797)
  const { x: X0, y: Y0, w: W, h: H } = VENICE
  const sky = c.createLinearGradient(0, Y0, 0, WATER)
  for (const [at, color] of [[0, '#0a1450'], [0.4, '#3a2a9a'], [0.7, '#c0459a'], [0.88, '#ff8a6a'], [1, '#ffd08a']] as const) sky.addColorStop(at, color)
  c.fillStyle = sky
  c.fillRect(X0, Y0, W, WATER - Y0)
  for (let i = 0; i < 220; i++) {
    c.fillStyle = `rgba(255,255,255,${0.3 + rand() * 0.7})`
    c.beginPath()
    c.arc(X0 + rand() * W, Y0 + rand() * 420, rand() * 1.8, 0, TAU)
    c.fill()
  }
  glow(c, 640, 90, 520, '#ffd9a0')
  c.fillStyle = '#fff6d8'
  c.beginPath()
  c.arc(640, 60, 92, 0, TAU)
  c.fill()

  // domes across the lagoon
  const dome = (x: number, s: number): void => {
    const g = c.createLinearGradient(x - 80 * s, 0, x + 80 * s, 0)
    g.addColorStop(0, '#ffd9b0')
    g.addColorStop(0.5, '#e08aa8')
    g.addColorStop(1, '#6a3a9a')
    c.fillStyle = g
    c.fillRect(x - 74 * s, WATER - 150 * s, 148 * s, 150 * s)
    c.beginPath()
    c.ellipse(x, WATER - 150 * s, 78 * s, 98 * s, 0, Math.PI, TAU)
    c.fill()
    c.fillRect(x - 12 * s, WATER - 290 * s, 24 * s, 50 * s)
    c.beginPath()
    c.arc(x, WATER - 290 * s, 14 * s, Math.PI, TAU)
    c.fill()
    c.fillRect(x - 1.5, WATER - 330 * s, 3, 30 * s)
  }
  dome(-330, 1.05)
  dome(560, 1.25)
  dome(790, 0.8)
  dome(1640, 1.1)

  // palazzi: gothic windows, every one lit differently
  const palazzo = (x: number, w: number, h: number, wall: string, shade: string): void => {
    const top = WATER - h
    const g = c.createLinearGradient(x, 0, x + w, 0)
    g.addColorStop(0, wall)
    g.addColorStop(1, shade)
    c.fillStyle = g
    c.fillRect(x, top, w, h)
    c.fillStyle = '#fff0d4'
    c.fillRect(x - 6, top - 8, w + 12, 12)
    for (let i = 0; i < w / 18; i++) { // crenellations
      c.beginPath()
      c.moveTo(x + i * 18 + 2, top - 8)
      c.lineTo(x + i * 18 + 9, top - 28)
      c.lineTo(x + i * 18 + 16, top - 8)
      c.fill()
    }
    const cols = Math.floor(w / 46)
    const gap = w / cols
    for (let row = 0; row * 96 + 40 < h - 60; row++) {
      const y = top + 34 + row * 96
      c.fillStyle = '#fff0d4'
      c.fillRect(x, y + 72, w, 6)
      for (let i = 0; i < cols; i++) {
        const cx = x + gap * (i + 0.5)
        const arch = (rx: number, tall: number): void => {
          c.beginPath()
          c.moveTo(cx - rx, y + 66)
          c.lineTo(cx - rx, y + 26)
          c.quadraticCurveTo(cx - rx, y + 12, cx, y + 26 - tall)
          c.quadraticCurveTo(cx + rx, y + 12, cx + rx, y + 26)
          c.lineTo(cx + rx, y + 66)
          c.fill()
        }
        c.fillStyle = '#fff0d4'
        arch(16, 26)
        c.fillStyle = rand() < 0.75 ? ['#ffd24a', '#ffb03a', '#ffe99a', '#ff8fb0'][Math.floor(rand() * 4)]! : '#2a1458'
        arch(11, 19)
        c.fillStyle = '#5a2a4a'
        c.fillRect(cx - 1, y + 14, 2, 52)
        c.fillRect(cx - 11, y + 40, 22, 2)
      }
    }
    c.fillStyle = shade
    c.fillRect(x, WATER - 14, w, 14)
  }
  palazzo(-680, 220, 500, '#e8788a', '#8a2a6a')
  palazzo(-470, 200, 380, '#ffc07a', '#b0506a')
  palazzo(-180, 190, 440, '#f0a0c0', '#7a3a9a')
  palazzo(6, 200, 540, '#ffb070', '#a8385a')
  palazzo(1074, 200, 540, '#ff9a8a', '#8a2a6a')
  palazzo(1270, 190, 430, '#ffd08a', '#b0506a')
  palazzo(1720, 240, 500, '#e890d0', '#5a2a8a')

  // the water, holding everything upside down
  const sea = c.createLinearGradient(0, WATER, 0, Y0 + H)
  for (const [at, color] of [[0, '#ff9a7a'], [0.08, '#c04a9a'], [0.3, '#3a2a9a'], [0.6, '#0a2a5a'], [1, '#061a3a']] as const) sea.addColorStop(at, color)
  c.fillStyle = sea
  c.fillRect(X0, WATER, W, Y0 + H - WATER)
  for (let i = 0; i < 900; i++) {
    const y = WATER + rand() ** 1.5 * 260
    c.fillStyle = `${['#ffe99a', '#ffb03a', '#ff8fb0', '#8ff0ff'][Math.floor(rand() * 4)]}${y < 700 ? '88' : '44'}`
    c.fillRect(X0 + rand() * W, y, 12 + rand() * 50, 1.5 + rand() * 2.5)
  }

  // striped mooring poles
  for (const x of [-420, -250, -70, 24, 1256, 1350, 1530, 1700]) {
    c.save()
    c.beginPath()
    c.rect(x - 8, 430, 16, 400)
    c.clip()
    c.fillStyle = '#fff6ea'
    c.fillRect(x - 8, 430, 16, 400)
    c.fillStyle = x % 4 === 0 ? '#0a8a9a' : '#d01f4a'
    for (let y = 400; y < 860; y += 44) {
      c.beginPath()
      c.moveTo(x - 8, y + 22)
      c.lineTo(x + 8, y)
      c.lineTo(x + 8, y + 22)
      c.lineTo(x - 8, y + 44)
      c.fill()
    }
    c.restore()
    c.fillStyle = '#ffd24a'
    c.beginPath()
    c.arc(x, 424, 13, 0, TAU)
    c.fill()
  }
  const fade = c.createLinearGradient(0, 800, 0, Y0 + H)
  fade.addColorStop(0, '#061a3a00')
  fade.addColorStop(1, '#061a3a')
  c.fillStyle = fade
  c.fillRect(X0, 800, W, Y0 + H - 800)
}

function gondola(c: CanvasRenderingContext2D, x: number, y: number, dir: 1 | -1, t: number, sash: string): void {
  c.save()
  c.translate(x, y + Math.sin(t * 1.6 + x / 90) * 4)
  c.scale(dir, 1)
  c.rotate(Math.sin(t * 1.1 + x / 70) * 0.025)
  c.fillStyle = '#ffffff22'
  c.beginPath()
  c.ellipse(0, 24, 150, 9, 0, 0, TAU)
  c.fill()
  c.fillStyle = '#160c2a'
  c.strokeStyle = '#ffd24a'
  c.lineWidth = 3
  c.beginPath()
  c.moveTo(-140, -44)
  c.quadraticCurveTo(-128, 4, -80, 10)
  c.quadraticCurveTo(0, 20, 86, 8)
  c.quadraticCurveTo(132, 0, 140, -58)
  c.quadraticCurveTo(152, -10, 104, 22)
  c.quadraticCurveTo(0, 42, -100, 22)
  c.quadraticCurveTo(-150, 6, -140, -44)
  c.fill()
  c.stroke()
  c.fillStyle = '#c3113f' // the canopy
  c.beginPath()
  c.moveTo(-34, 14)
  c.quadraticCurveTo(-30, -40, 14, -40)
  c.quadraticCurveTo(48, -38, 48, 12)
  c.fill()
  c.stroke()
  glow(c, 7, -14, 22, '#ffb03a')
  glow(c, 138, -62, 26, '#ffd24a')
  // the gondolier leans into the oar
  const lean = Math.sin(t * 1.6) * 0.12
  c.translate(-92, 6)
  c.rotate(lean)
  c.strokeStyle = '#8a5a2a'
  c.lineWidth = 4
  c.beginPath()
  c.moveTo(22, -92)
  c.lineTo(-40, 46)
  c.stroke()
  c.fillStyle = '#1b1030'
  c.fillRect(-9, -36, 18, 38)
  c.fillStyle = '#fff'
  c.fillRect(-11, -72, 22, 38)
  c.fillStyle = sash
  for (let i = 0; i < 4; i++) c.fillRect(-11, -70 + i * 10, 22, 5)
  c.fillStyle = '#f3b98c'
  c.beginPath()
  c.arc(0, -82, 9, 0, TAU)
  c.fill()
  c.fillStyle = '#ffd24a'
  c.fillRect(-16, -91, 32, 4)
  c.fillRect(-9, -98, 18, 9)
  c.restore()
}

const LANTERNS = ['#ff5a7a', '#ffd24a', '#4de8d8', '#c07cff', '#ff9a3a']

export function drawCanal(c: CanvasRenderingContext2D, t: number): void {
  // glints sliding on the water
  for (let i = 0; i < 70; i++) {
    const a = 0.5 + 0.5 * Math.sin(t * 1.3 + i * 2.4)
    c.fillStyle = `rgba(255,236,170,${(a * 0.55).toFixed(2)})`
    c.fillRect(-400 + (i * 397 + Math.sin(t * 0.4 + i) * 30) % 2060, 622 + (i * 53) % 190, 26 + a * 34, 2.5)
  }
  const lap = (speed: number, offset: number): number => (t * speed + offset) % 2500 - 610
  gondola(c, lap(26, 500), 668, 1, t, '#c3113f')
  gondola(c, 1280 - lap(20, 1500), 716, -1, t + 2, '#0a6ad0')
  // lanterns strung over the canal, swinging together
  for (const [x0, x1, y, sag] of [[-400, 24, 90, 110], [24, 1256, 30, 74], [1256, 1680, 90, 110]] as const) {
    const n = Math.round((x1 - x0) / 74)
    c.strokeStyle = '#2a1458'
    c.lineWidth = 2
    c.beginPath()
    for (let i = 0; i <= n; i++) c.lineTo(x0 + (x1 - x0) * i / n, y + Math.sin(i / n * Math.PI) * sag)
    c.stroke()
    for (let i = 1; i < n; i++) {
      const sway = Math.sin(t * 1.2 + i * 0.7) * 5
      const x = x0 + (x1 - x0) * i / n + sway
      const ly = y + Math.sin(i / n * Math.PI) * sag + 20
      const color = LANTERNS[i % LANTERNS.length]!
      glow(c, x, ly, 34, color)
      c.fillStyle = color
      c.beginPath()
      c.ellipse(x, ly, 11, 14, sway * 0.03, 0, TAU)
      c.fill()
      c.fillStyle = '#ffe9a0'
      c.fillRect(x - 6, ly - 16, 12, 4)
      c.fillRect(x - 6, ly + 12, 12, 4)
    }
  }
}
