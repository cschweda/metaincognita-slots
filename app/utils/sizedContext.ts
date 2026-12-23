// app/utils/sizedContext.ts
/** A 2D context w x h CSS px, sharp on dense screens but capped at 1.5x. */
export function sizedContext(el: HTMLCanvasElement | null, w: number, h: number): CanvasRenderingContext2D | null {
  const c = el?.getContext('2d') ?? null
  if (el === null || c === null) return null
  const k = Math.min(1.5, window.devicePixelRatio || 1)
  if (el.width !== Math.floor(w * k)) {
    el.width = Math.floor(w * k)
    el.height = Math.floor(h * k)
  }
  c.setTransform(k, 0, 0, k, 0, 0)
  return c
}
