// app/utils/fallingTiles.ts
// Which pieces stay, fall or arrive when a tumble lands. Display only: the
// engine has already decided the grid.
export interface Tile { id: number, sym: string, col: number, row: number }

let nextId = 0

/** Pieces for `grid`. Those outside `gone` keep their id, so they slide down
    instead of being replaced; everything else is new and drops in from above. */
export function settleTiles(before: Tile[], grid: string[][], gone: ReadonlySet<string>): Tile[] {
  return grid.flatMap((syms, col) => {
    const kept = gone.size === 0 ? [] : before.filter(t => t.col === col && !gone.has(t.sym)).sort((a, b) => a.row - b.row)
    const top = syms.length - kept.length
    const fits = kept.every((t, i) => t.sym === syms[top + i])
    return syms.map((sym, row) => ({ id: fits && row >= top ? kept[row - top]!.id : nextId++, sym, col, row }))
  })
}

export const sameGrid = (tiles: Tile[], grid: string[][]): boolean =>
  tiles.length === grid.flat().length && tiles.every(t => grid[t.col]?.[t.row] === t.sym)
