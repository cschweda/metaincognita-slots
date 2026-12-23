// app/components/cabinet/dragons-hoard/dragon.ts
// The living dragon: a scaled body on a moving curve around the reels.
const SEGMENTS = 150
const SWEEP = Math.PI * 2 * 0.92

function pathAt(u: number, t: number): [number, number] {
  const a = u * SWEEP + 0.35
  return [
    640 - Math.cos(a) * 560 * (1 - 0.06 * Math.sin(u * 9)) + Math.sin(t * 1.3 + u * 26) * 20,
    440 - Math.sin(a) * 330 + Math.cos(t * 1.1 + u * 22) * 20
  ]
}

export function dragonHeadAt(t: number): [number, number] {
  const [x, y] = pathAt(0.955, t)
  return [Math.min(x, 108 + Math.sin(t * 1.1) * 5) - 6, y] // clear of the first reel
}

export function drawDragonBody(c: CanvasRenderingContext2D, t: number): void {
  for (let i = 0; i < SEGMENTS; i++) {
    const u = 0.02 + i / SEGMENTS * 0.93
    const [x, y] = pathAt(u, t)
    const [nx, ny] = pathAt(u + 0.004, t)
    const r = 8 + Math.sin(Math.min(1, i / SEGMENTS * 1.12) * Math.PI * 0.62) * 34
    c.save()
    c.translate(x, y)
    c.rotate(Math.atan2(ny - y, nx - x))
    if (i % 3 === 0) { // back fins
      c.fillStyle = i % 2 === 1 ? '#ff7a18' : '#ffc93c'
      c.beginPath()
      c.moveTo(-8, -r * 0.7)
      c.quadraticCurveTo(-16, -r * 1.5, -20, -r * 1.75)
      c.quadraticCurveTo(4, -r * 1.4, 10, -r * 0.7)
      c.fill()
    }
    const g = c.createLinearGradient(0, -r, 0, r)
    g.addColorStop(0, '#bfff9a')
    g.addColorStop(0.25, '#2fd873')
    g.addColorStop(0.62, '#067a4a')
    g.addColorStop(0.68, '#ffe08a') // belly
    g.addColorStop(1, '#d9701a')
    c.fillStyle = g
    c.beginPath()
    c.ellipse(0, 0, r * 0.5, r, 0, 0, Math.PI * 2)
    c.fill()
    c.strokeStyle = '#02402c'
    c.lineWidth = 1.2
    c.beginPath()
    c.ellipse(0, 0, r * 0.5, r, 0, -1.4, 1.4)
    c.stroke()
    c.restore()
  }
}
