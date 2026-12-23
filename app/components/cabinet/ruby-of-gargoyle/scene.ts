// app/components/cabinet/ruby-of-gargoyle/scene.ts
// A gothic cathedral at night. paintCathedral() is painted once; drawNight() moves.
import { mulberry32 } from '~/engine/rng'

export const CATHEDRAL = { x: -680, y: -160, w: 2640, h: 1160 }
const TAU = Math.PI * 2
const GROUND = 720
const GLASS = ['#ff2a5a', '#ffb01a', '#2a9dff', '#a04aff', '#1fc88a', '#ff6ab0'] as const

/** A pointed arch path, ready to fill or stroke. */
function arch(c: CanvasRenderingContext2D, x: number, top: number, w: number, bottom: number): void {
  c.beginPath()
  c.moveTo(x - w / 2, bottom)
  c.lineTo(x - w / 2, top + w * 0.7)
  c.quadraticCurveTo(x - w / 2, top + w * 0.2, x, top)
  c.quadraticCurveTo(x + w / 2, top + w * 0.2, x + w / 2, top + w * 0.7)
  c.lineTo(x + w / 2, bottom)
  c.closePath()
}

export function paintCathedral(c: CanvasRenderingContext2D): void {
  const rand = mulberry32(1163)
  const { x: X0, y: Y0, w: W, h: H } = CATHEDRAL
  const sky = c.createLinearGradient(0, Y0, 0, GROUND)
  for (const [at, color] of [[0, '#12052e'], [0.35, '#3a0f6a'], [0.65, '#8a1a78'], [0.85, '#d8305a'], [1, '#ff8a4a']] as const) sky.addColorStop(at, color)
  c.fillStyle = sky
  c.fillRect(X0, Y0, W, H)
  for (let i = 0; i < 260; i++) {
    c.fillStyle = `rgba(255,240,255,${0.3 + rand() * 0.7})`
    c.beginPath()
    c.arc(X0 + rand() * W, Y0 + rand() * 440, rand() * 1.9, 0, TAU)
    c.fill()
  }
  // a huge blood moon behind it all
  const halo = c.createRadialGradient(640, 130, 90, 640, 130, 620)
  halo.addColorStop(0, '#ffb09acc')
  halo.addColorStop(1, '#ff3a6a00')
  c.fillStyle = halo
  c.fillRect(20, -160, 1240, 760)
  const moon = c.createRadialGradient(600, 60, 20, 640, 120, 215)
  moon.addColorStop(0, '#fff4e0')
  moon.addColorStop(0.6, '#ffb48a')
  moon.addColorStop(1, '#ff5a6a')
  c.fillStyle = moon
  c.beginPath()
  c.arc(640, 120, 200, 0, TAU)
  c.fill()

  const spire = (x: number, w: number, top: number, wall: string, shade: string): void => {
    const g = c.createLinearGradient(x - w / 2, 0, x + w / 2, 0)
    g.addColorStop(0, wall)
    g.addColorStop(1, shade)
    c.fillStyle = g
    c.fillRect(x - w / 2, top, w, GROUND - top)
    c.beginPath()
    c.moveTo(x - w * 0.6, top + 6)
    c.lineTo(x, top - w * 1.9)
    c.lineTo(x + w * 0.6, top + 6)
    c.fill()
    for (const side of [-1, 1]) { // corner pinnacles
      c.beginPath()
      c.moveTo(x + side * w * 0.62, top + 24)
      c.lineTo(x + side * w * 0.5, top - w * 0.62)
      c.lineTo(x + side * w * 0.38, top + 24)
      c.fill()
    }
    c.fillStyle = '#ffd84a'
    c.fillRect(x - 2, top - w * 1.9 - 26, 4, 30)
    c.fillRect(x - 9, top - w * 1.9 - 18, 18, 4)
    c.fillStyle = '#ffffff22'
    for (let y = top + 34; y < GROUND; y += 34) c.fillRect(x - w / 2, y, w, 2)
  }
  /** Stained glass: a mosaic behind lead, glowing on the stone around it. */
  const glass = (x: number, top: number, w: number, bottom: number): void => {
    c.save()
    c.shadowColor = '#ff8a5a'
    c.shadowBlur = 38
    c.fillStyle = '#ffd06a'
    arch(c, x, top, w, bottom)
    c.fill()
    c.shadowBlur = 0
    arch(c, x, top, w, bottom)
    c.clip()
    const cell = w / 4
    for (let row = 0; top + row * cell < bottom; row++) {
      for (let i = 0; i < 4; i++) {
        c.fillStyle = GLASS[Math.floor(rand() * GLASS.length)]!
        c.beginPath()
        const cx = x - w / 2 + (i + 0.5) * cell
        const cy = top + (row + 0.5) * cell
        c.moveTo(cx, cy - cell * 0.56)
        c.lineTo(cx + cell * 0.48, cy)
        c.lineTo(cx, cy + cell * 0.56)
        c.lineTo(cx - cell * 0.48, cy)
        c.fill()
      }
    }
    c.fillStyle = '#1a0a30'
    c.fillRect(x - 3, top, 6, bottom - top)
    c.restore()
    c.strokeStyle = '#e8d8ff'
    c.lineWidth = 7
    arch(c, x, top, w, bottom)
    c.stroke()
  }
  const rose = (x: number, y: number, r: number): void => {
    c.save()
    c.shadowColor = '#ff6a8a'
    c.shadowBlur = 44
    c.fillStyle = '#e8d8ff'
    c.beginPath()
    c.arc(x, y, r + 8, 0, TAU)
    c.fill()
    c.restore()
    for (let i = 0; i < 12; i++) {
      c.fillStyle = GLASS[i % GLASS.length]!
      c.beginPath()
      c.moveTo(x, y)
      c.arc(x, y, r, i * TAU / 12 + 0.03, (i + 1) * TAU / 12 - 0.03)
      c.fill()
    }
    c.fillStyle = '#ffe27a'
    c.beginPath()
    c.arc(x, y, r * 0.3, 0, TAU)
    c.fill()
  }

  for (const [x, w, top] of [[-590, 90, 260], [-330, 110, 170], [330, 70, 330], [950, 70, 330], [1610, 110, 170], [1870, 90, 260]] as const) spire(x, w, top, '#5a3a98', '#24104e')
  spire(-150, 190, 190, '#7a58c0', '#34186a')
  spire(80, 200, 130, '#8a68d0', '#3a1c74')
  spire(1200, 200, 130, '#8a68d0', '#3a1c74')
  spire(1430, 190, 190, '#7a58c0', '#34186a')
  rose(80, 205, 56)
  rose(1200, 205, 56)
  for (const x of [80, 1200]) glass(x, 310, 104, 640)
  for (const x of [-150, 1430]) glass(x, 270, 92, 620)
  for (const x of [-330, 1610]) glass(x, 260, 56, 560)

  // the churchyard: mist, headstones and hundreds of candles
  const ground = c.createLinearGradient(0, GROUND - 40, 0, Y0 + H)
  ground.addColorStop(0, '#6a1a68')
  ground.addColorStop(0.35, '#2a0a44')
  ground.addColorStop(1, '#0e0420')
  c.fillStyle = ground
  c.beginPath()
  c.moveTo(X0, Y0 + H)
  for (let x = X0; x <= X0 + W; x += 40) c.lineTo(x, GROUND - 14 + Math.sin(x / 130) * 12)
  c.lineTo(X0 + W, Y0 + H)
  c.fill()
  for (let i = 0; i < 26; i++) {
    const x = X0 + 40 + i * 102 + rand() * 40
    const h = 44 + rand() * 34
    c.fillStyle = i % 2 ? '#4a3480' : '#5e46a0'
    arch(c, x, 770 - h, 40, 776)
    c.fill()
  }
  for (let i = 0; i < 240; i++) {
    const x = X0 + rand() * W
    const y = 764 + rand() * 80
    const g = c.createRadialGradient(x, y - 14, 0, x, y - 14, 20)
    g.addColorStop(0, '#ffd23faa')
    g.addColorStop(1, '#ff7a1a00')
    c.fillStyle = g
    c.fillRect(x - 20, y - 34, 40, 40)
    c.fillStyle = '#fff0dc'
    c.fillRect(x - 3, y - 6, 6, 14)
    c.fillStyle = '#fff27a'
    c.beginPath()
    c.ellipse(x, y - 13, 2.6, 6, 0, 0, TAU)
    c.fill()
  }
  const fade = c.createLinearGradient(0, 850, 0, Y0 + H)
  fade.addColorStop(0, '#0e042000')
  fade.addColorStop(1, '#0e0420')
  c.fillStyle = fade
  c.fillRect(X0, 850, W, Y0 + H - 850)
}

function bat(c: CanvasRenderingContext2D, x: number, y: number, s: number, flap: number): void {
  c.beginPath()
  c.moveTo(x, y)
  for (const side of [1, -1]) {
    c.quadraticCurveTo(x + side * 12 * s, y - 14 * s * flap, x + side * 32 * s, y - 10 * s * flap)
    c.quadraticCurveTo(x + side * 24 * s, y - 2 * s, x + side * 22 * s, y + 5 * s)
    c.quadraticCurveTo(x + side * 12 * s, y, x, y + 9 * s)
  }
  c.fill()
}

export function drawNight(c: CanvasRenderingContext2D, t: number): void {
  // slow beams from the rose windows
  c.save()
  c.globalCompositeOperation = 'lighter'
  for (const [x, dir] of [[80, 1], [1200, -1]] as const) {
    for (let i = 0; i < 3; i++) {
      const lean = (120 + i * 130 + Math.sin(t * 0.4 + i) * 50) * dir
      const g = c.createLinearGradient(x, 266, x + lean, 760)
      g.addColorStop(0, `${GLASS[i]!}55`)
      g.addColorStop(1, `${GLASS[i]!}00`)
      c.fillStyle = g
      c.beginPath()
      c.moveTo(x - 20, 266)
      c.lineTo(x + 20, 266)
      c.lineTo(x + lean + 60, 760)
      c.lineTo(x + lean - 60, 760)
      c.fill()
    }
  }
  c.restore()
  c.fillStyle = '#16062e'
  for (let i = 0; i < 11; i++) {
    const x = (i * 263 + t * (34 + i * 5)) % 2200 - 460
    bat(c, x, 60 + (i * 71) % 230 + Math.sin(t * 1.4 + i) * 22, 0.7 + (i % 3) * 0.35, Math.sin(t * 7 + i * 2))
  }
  for (let i = 0; i < 6; i++) { // mist drifting over the graves
    const x = (i * 420 + t * 16) % 2520 - 620
    const g = c.createRadialGradient(x, 0, 0, x, 0, 260)
    g.addColorStop(0, 'rgba(255,190,230,.3)')
    g.addColorStop(1, 'rgba(255,190,230,0)')
    c.save()
    c.translate(0, 735)
    c.scale(1, 0.16)
    c.fillStyle = g
    c.fillRect(x - 260, -260, 520, 520)
    c.restore()
  }
}
