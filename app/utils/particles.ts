// app/utils/particles.ts
// Small canvas particle pool for cabinets: coins, embers, fire. Capped, so a
// big win can't pile up work.
export const MAX_PARTICLES = 320

interface Particle {
  kind: 'coin' | 'ember' | 'fire' | 'spark' | 'confetti'
  x: number
  y: number
  vx: number
  vy: number
  gravity: number
  life: number
  decay: number
  size: number
  color?: string
}

export class Particles {
  private pool: Particle[] = []
  get count(): number {
    return this.pool.length
  }

  clear(): void {
    this.pool = []
  }

  private add(p: Particle): void {
    if (this.pool.length < MAX_PARTICLES) this.pool.push(p)
  }

  ember(x: number, y: number): void {
    this.add({ kind: 'ember', x, y, vx: Math.random() - 0.5, vy: -1 - Math.random() * 2, gravity: -0.004, life: 1, decay: 0.005, size: 1 + Math.random() * 3 })
  }

  fire(x: number, y: number, dir: 1 | -1): void {
    this.add({ kind: 'fire', x, y, vx: dir * (4 + Math.random() * 8), vy: 3 + Math.random() * 5, gravity: -0.02, life: 1, decay: 0.025, size: 10 + Math.random() * 20 })
  }

  coins(x: number, y: number, spread: number, n: number): void {
    for (let i = 0; i < n; i++) {
      this.add({ kind: 'coin', x: x + (Math.random() - 0.5) * spread, y, vx: (Math.random() - 0.5) * 13, vy: -10 - Math.random() * 13, gravity: 0.42, life: 1, decay: 0.006, size: 9 + Math.random() * 11 })
    }
  }

  confetti(x: number, y: number, dir: 1 | -1, n: number, colors: readonly string[]): void {
    for (let i = 0; i < n; i++) {
      this.add({ kind: 'confetti', x, y, vx: dir * (1 + Math.random() * 9), vy: -5 - Math.random() * 11, gravity: 0.16, life: 1, decay: 0.006, size: 5 + Math.random() * 6, color: colors[i % colors.length] })
    }
  }

  /** One firework: a ring of sparks that hang, fall and fade. */
  firework(x: number, y: number, color: string, n = 34): void {
    for (let i = 0; i < n; i++) {
      const a = i / n * Math.PI * 2
      const v = (i % 2 ? 4.6 : 2.8) + Math.random() * 0.8
      this.add({ kind: 'spark', x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, gravity: 0.05, life: 1, decay: 0.014, size: 2.4, color })
    }
  }

  step(dt: number, floor: number): void {
    for (const p of this.pool) {
      p.x += p.vx * dt
      p.y += p.vy * dt
      p.vy += p.gravity * dt
      p.life -= p.decay * dt
    }
    this.pool = this.pool.filter(p => p.life > 0 && !(p.vy > 0 && p.y > floor))
  }

  draw(c: CanvasRenderingContext2D, seconds: number): void {
    const disc = (x: number, y: number, rx: number, ry: number, fill: string): void => {
      c.fillStyle = fill
      c.beginPath()
      c.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2)
      c.fill()
    }
    for (const p of this.pool) {
      c.globalAlpha = Math.min(1, p.life * 1.6)
      if (p.kind === 'coin') {
        const w = Math.abs(Math.cos(seconds * 9 + p.size * 7)) * p.size + 2 // spinning edge-on
        disc(p.x + 2, p.y + 2, w, p.size, '#a34a00')
        disc(p.x, p.y, w, p.size, '#ffd23f')
        disc(p.x - w * 0.2, p.y - p.size * 0.2, w * 0.45, p.size * 0.5, '#fff6b0')
      } else if (p.kind === 'confetti') {
        const flip = Math.cos(seconds * 7 + p.size * 9) // a paper flake tumbling
        c.fillStyle = p.color ?? '#fff'
        c.fillRect(p.x, p.y, p.size, p.size * 1.5 * flip)
      } else {
        c.globalCompositeOperation = 'lighter'
        const r = p.kind === 'fire' ? p.size * (1.4 - p.life * 0.6) : p.size
        disc(p.x, p.y, r, r, p.color ?? (p.kind === 'ember' ? '#ffb347' : p.life > 0.6 ? '#ffcf3f' : '#ff4a1f'))
        c.globalCompositeOperation = 'source-over'
      }
    }
    c.globalAlpha = 1
  }
}
