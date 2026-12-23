// A stand-in 2D context for DOM-less tests: counts calls and tracks save/restore.
export function fakeContext() {
  const calls: Record<string, number> = {}
  const args: Record<string, unknown[][]> = {}
  const gradient = { addColorStop: (at: number) => {
    if (!(at >= 0 && at <= 1)) throw new RangeError(`stop ${at}`)
  } }
  const target: Record<string, unknown> = { globalAlpha: 1, globalCompositeOperation: 'source-over' }
  const c = new Proxy(target, {
    get(t, key: string) {
      if (key in t) return t[key]
      return (...a: unknown[]) => {
        // a real canvas silently draws nothing for NaN, and throws for a negative radius
        if (a.some(v => typeof v === 'number' && !Number.isFinite(v))) throw new TypeError(`${key}(${a.join()})`)
        calls[key] = (calls[key] ?? 0) + 1
        ;(args[key] ??= []).push(a)
        return key.startsWith('create') ? gradient : undefined
      }
    }
  }) as unknown as CanvasRenderingContext2D
  return { c, calls, args }
}
