// app/components/cabinet/temple-of-gold/scene.ts
// A jungle temple at sunset. paintJungle() is painted once; drawJungle() moves.
import { mulberry32 } from '~/engine/rng'

export const JUNGLE = { x: -680, y: -160, w: 2640, h: 1160 }
const TAU = Math.PI * 2
const GROUND = 730
/** where the braziers burn */
const FIRES = [[-250, 660], [-60, 700], [1340, 700], [1530, 660]] as const

export function paintJungle(c: CanvasRenderingContext2D): void {
  const rand = mulberry32(1521)
  const { x: X0, y: Y0, w: W, h: H } = JUNGLE
  const sky = c.createLinearGradient(0, Y0, 0, GROUND)
  for (const [at, color] of [[0, '#0a2a6a'], [0.3, '#6a2a8a'], [0.55, '#f0506a'], [0.78, '#ff9a3a'], [1, '#ffe07a']] as const) sky.addColorStop(at, color)
  c.fillStyle = sky
  c.fillRect(X0, Y0, W, H)
  // sunburst
  c.save()
  c.translate(640, 250)
  for (let i = 0; i < 28; i++) {
    c.rotate(TAU / 28)
    c.fillStyle = i % 2 ? 'rgba(255,236,150,.2)' : 'rgba(255,170,90,.12)'
    c.beginPath()
    c.moveTo(0, 0)
    c.lineTo(-150, -1500)
    c.lineTo(150, -1500)
    c.fill()
  }
  c.restore()
  const sun = c.createRadialGradient(640, 250, 40, 640, 250, 430)
  sun.addColorStop(0, '#fffbe0')
  sun.addColorStop(0.35, '#ffe27a')
  sun.addColorStop(1, '#ffb03a00')
  c.fillStyle = sun
  c.fillRect(200, -180, 880, 880)

  // far hills
  for (const [base, color] of [[560, '#c0487a'], [620, '#7a3478'], [670, '#2a5a5a']] as const) {
    c.fillStyle = color
    c.beginPath()
    c.moveTo(X0, GROUND + 40)
    for (let x = X0; x <= X0 + W; x += 20) c.lineTo(x, base + Math.sin(x / 170 + base) * 34 + Math.sin(x / 53 + base) * 12)
    c.lineTo(X0 + W, GROUND + 40)
    c.fill()
  }

  /** A stepped temple with a stairway and a lit doorway. */
  const temple = (x: number, s: number): void => {
    c.save()
    c.translate(x, GROUND + 10)
    c.scale(s, s)
    for (let i = 0; i < 7; i++) {
      const half = 280 - i * 32
      const y = -(i + 1) * 58
      const g = c.createLinearGradient(-half, 0, half, 0)
      g.addColorStop(0, '#ffcf6a')
      g.addColorStop(0.5, '#d8883a')
      g.addColorStop(1, '#8a4426')
      c.fillStyle = g
      c.fillRect(-half, y, half * 2, 58)
      c.fillStyle = '#fff0a855'
      c.fillRect(-half, y, half * 2, 7)
      c.fillStyle = '#5a240a55'
      for (let k = -half + 24; k < half - 20; k += 44) c.fillRect(k, y + 20, 24, 22) // carved blocks
    }
    c.fillStyle = '#ffe09a'
    c.fillRect(-44, -406, 88, 406)
    c.fillStyle = '#a85a2a'
    for (let y = -400; y < 0; y += 14) c.fillRect(-44, y, 88, 5)
    c.fillStyle = '#e8a04a'
    c.fillRect(-86, -500, 172, 94)
    c.fillStyle = '#ffd87a'
    c.fillRect(-102, -520, 204, 24)
    c.fillRect(-64, -548, 128, 28)
    c.fillStyle = '#1fb87a'
    for (let i = 0; i < 7; i++) c.fillRect(-90 + i * 27, -514, 15, 12)
    c.fillStyle = '#5a1408'
    c.fillRect(-30, -478, 60, 72)
    const door = c.createRadialGradient(0, -430, 4, 0, -430, 60)
    door.addColorStop(0, '#fff7b0')
    door.addColorStop(1, '#ff7a1a00')
    c.fillStyle = door
    c.fillRect(-60, -490, 120, 120)
    c.restore()
  }
  temple(-400, 0.82)
  temple(1680, 0.82)
  temple(40, 1.05)
  temple(1240, 1.05)

  const palm = (x: number, y: number, s: number, lean: number): void => {
    c.save()
    c.translate(x, y)
    c.scale(s, s)
    c.strokeStyle = '#5a2c1a'
    c.lineWidth = 20
    c.beginPath()
    c.moveTo(0, 0)
    c.quadraticCurveTo(lean * 0.2, -180, lean, -330)
    c.stroke()
    for (let i = 0; i < 9; i++) {
      const a = -Math.PI * (i / 8) + 0.0
      const ex = lean + Math.cos(a) * 190
      const ey = -330 + Math.sin(a) * 110 + 70
      c.fillStyle = i % 2 ? '#0f8a4a' : '#0a6a48'
      c.beginPath()
      c.moveTo(lean, -330)
      c.quadraticCurveTo(lean + Math.cos(a) * 110, -390 + Math.sin(a) * 100, ex, ey)
      c.quadraticCurveTo(lean + Math.cos(a) * 90, -330 + Math.sin(a) * 70, lean, -330)
      c.fill()
    }
    c.restore()
  }
  for (const [x, s, l] of [[-560, 1.3, 50], [-190, 1.05, -40], [230, 0.8, 30], [1050, 0.8, -30], [1450, 1.05, 40], [1850, 1.3, -50]] as const) palm(x, GROUND + 30, s, l)

  const ground = c.createLinearGradient(0, GROUND - 30, 0, Y0 + H)
  ground.addColorStop(0, '#1f8a4a')
  ground.addColorStop(0.3, '#0a4a34')
  ground.addColorStop(1, '#04180f')
  c.fillStyle = ground
  c.beginPath()
  c.moveTo(X0, Y0 + H)
  for (let x = X0; x <= X0 + W; x += 30) c.lineTo(x, GROUND + Math.sin(x / 90) * 12)
  c.lineTo(X0 + W, Y0 + H)
  c.fill()
  // broad leaves and flowers along the front
  for (let i = 0; i < 150; i++) {
    const x = X0 + rand() * W
    const y = 770 + rand() * 90
    const a = -Math.PI / 2 + (rand() - 0.5) * 1.9
    const len = 60 + rand() * 80
    c.fillStyle = ['#0a6a3a', '#12a05a', '#0a5040', '#38b84a'][Math.floor(rand() * 4)]!
    c.save()
    c.translate(x, y)
    c.rotate(a)
    c.beginPath()
    c.moveTo(0, 0)
    c.quadraticCurveTo(len * 0.5, -len * 0.3, len, 0)
    c.quadraticCurveTo(len * 0.5, len * 0.3, 0, 0)
    c.fill()
    c.restore()
    if (i % 4 === 0) {
      c.fillStyle = ['#ff4a8a', '#ffd23f', '#ff7a2a'][i % 3]!
      for (let k = 0; k < 5; k++) {
        c.beginPath()
        c.arc(x + Math.cos(k * TAU / 5) * 8, y - 44 + Math.sin(k * TAU / 5) * 8, 7, 0, TAU)
        c.fill()
      }
      c.fillStyle = '#fffbe0'
      c.beginPath()
      c.arc(x, y - 44, 5, 0, TAU)
      c.fill()
    }
  }
  for (const [x, y] of FIRES) { // stone braziers
    c.fillStyle = '#6a3a24'
    c.fillRect(x - 13, y + 24, 26, 130)
    c.fillStyle = '#ffc04a'
    c.beginPath()
    c.moveTo(x - 46, y)
    c.lineTo(x + 46, y)
    c.lineTo(x + 24, y + 34)
    c.lineTo(x - 24, y + 34)
    c.fill()
  }
  const fade = c.createLinearGradient(0, 860, 0, Y0 + H)
  fade.addColorStop(0, '#04180f00')
  fade.addColorStop(1, '#04180f')
  c.fillStyle = fade
  c.fillRect(X0, 860, W, Y0 + H - 860)
}

const PLUMAGE = [['#ff2a4a', '#ffd23f', '#1f8af0'], ['#1f8af0', '#ffc02a', '#12a05a'], ['#12b06a', '#ff4a2a', '#ffd23f']] as const

/** A macaw flying right: long tail, round head, hooked beak, two-tone wings. */
function macaw(c: CanvasRenderingContext2D, x: number, y: number, flap: number, i: number): void {
  const [body, band, tip] = PLUMAGE[i % 3]!
  const wing = (reach: number, color: string): void => {
    c.fillStyle = color
    c.beginPath()
    c.moveTo(14, -4)
    c.quadraticCurveTo(6, -30 * flap * reach, -22 * reach, -54 * flap * reach)
    c.quadraticCurveTo(-30 * reach, -20 * flap * reach, -14, 2)
    c.fill()
  }
  c.save()
  c.translate(x, y)
  for (const [k, color] of [tip, band, body].entries()) { // tail feathers
    c.fillStyle = color
    c.beginPath()
    c.moveTo(-14, -5)
    c.quadraticCurveTo(-50, 2 + k * 3, -84 + k * 14, 10 + k * 2)
    c.quadraticCurveTo(-46, 12, -12, 6)
    c.fill()
  }
  c.fillStyle = body
  c.beginPath()
  c.ellipse(0, 0, 24, 10, -0.1, 0, TAU)
  c.fill()
  c.beginPath()
  c.arc(25, -6, 10, 0, TAU)
  c.fill()
  c.fillStyle = '#fff'
  c.beginPath()
  c.arc(28, -7, 5, 0, TAU)
  c.fill()
  c.fillStyle = '#1a0a10'
  c.beginPath()
  c.arc(29, -8, 2, 0, TAU)
  c.moveTo(33, -11)
  c.quadraticCurveTo(46, -8, 39, 4)
  c.quadraticCurveTo(37, -2, 32, -2)
  c.fill()
  wing(1, tip)
  wing(0.78, band)
  wing(0.5, body)
  c.restore()
}

export function drawJungle(c: CanvasRenderingContext2D, t: number): void {
  for (const [i, [x, y]] of FIRES.entries()) {
    const g = c.createRadialGradient(x, y - 40, 0, x, y - 40, 150)
    g.addColorStop(0, 'rgba(255,190,70,.6)')
    g.addColorStop(1, 'rgba(255,120,30,0)')
    c.fillStyle = g
    c.fillRect(x - 150, y - 190, 300, 300)
    for (const [k, color] of ['#ff5a1a', '#ffa01a', '#fff27a'].entries()) {
      const s = 1 - k * 0.28
      const sway = Math.sin(t * 5 + i * 2 + k) * 10
      const tall = (100 + Math.sin(t * 8 + i + k * 2) * 14) * s
      c.fillStyle = color
      c.beginPath()
      c.moveTo(x - 36 * s, y)
      c.quadraticCurveTo(x - 40 * s, y - tall * 0.5, x + sway, y - tall)
      c.quadraticCurveTo(x + 40 * s, y - tall * 0.5, x + 36 * s, y)
      c.fill()
    }
  }
  for (let i = 0; i < 5; i++) macaw(c, (i * 470 + t * (60 + i * 9)) % 2300 - 500, 70 + (i * 67) % 210 + Math.sin(t * 1.3 + i) * 18, Math.sin(t * 7 + i * 2), i)
  for (let i = 0; i < 26; i++) { // fireflies
    c.fillStyle = `rgba(240,255,140,${0.5 + 0.5 * Math.sin(t * 2.4 + i * 1.9)})`
    c.beginPath()
    c.arc(-380 + i * 82 + Math.sin(t * 0.7 + i) * 34, 560 + (i * 53) % 230 + Math.cos(t * 0.9 + i * 2) * 22, 3.5, 0, TAU)
    c.fill()
  }
}
