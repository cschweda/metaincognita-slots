// app/utils/firstPull.ts
// In the back room, a click on a machine pulls its handle. The machine's own page
// does the spin, so the pull is carried there, once.
let waiting: string | null = null

export function carryPull(id: string): void {
  waiting = id
}
/** True once, for the machine whose handle was pulled. */
export function takePull(id: string | null): boolean {
  const mine = id !== null && waiting === id
  waiting = null
  return mine
}
