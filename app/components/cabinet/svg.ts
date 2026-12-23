// app/components/cabinet/svg.ts
// Small helpers for drawing cabinet art as SVG strings in a 100x100 box.
export type Stop = [number, string, number?]
const stopsOf = (stops: Stop[]): string => stops.map(([o, c, a = 1]) => `<stop offset="${o}" stop-color="${c}" stop-opacity="${a}"/>`).join('')
export const range = (n: number): number[] => [...Array(n).keys()]
/** The half you draw, plus its mirror image. */
export const mir = (h: string): string => `${h}<g transform="matrix(-1 0 0 1 100 0)">${h}</g>`
export const lg = (id: string, stops: Stop[], v = '0 0 0 1'): string => {
  const [x1, y1, x2, y2] = v.split(' ')
  return `<linearGradient id="${id}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}">${stopsOf(stops)}</linearGradient>`
}
export const rg = (id: string, stops: Stop[], p = '.4 .3 .75'): string => {
  const [x, y, r] = p.split(' ')
  return `<radialGradient id="${id}" cx="${x}" cy="${y}" r="${r}">${stopsOf(stops)}</radialGradient>`
}
export const shadow = (id: string): string =>
  `<filter id="${id}" x="-30%" y="-30%" width="160%" height="170%"><feDropShadow dx="0" dy="3" stdDeviation="2" flood-color="#12001f" flood-opacity=".7"/></filter>`
/** Art as an image address: gradient ids inside it can't clash with the page's. */
export const artUri = (defs: string, body: string): string => `data:image/svg+xml;utf8,${encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" width="400" height="400" viewBox="-8 -8 116 116"><defs>${defs}</defs>${body}</svg>`)}`
/** Art as an image a canvas can draw (it can't see the page's own gradients). */
export function artImage(defs: string, art: string, viewBox: string, size: number, onload: () => void): HTMLImageElement {
  const img = new Image()
  img.onload = onload
  img.src = `data:image/svg+xml;utf8,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="${viewBox}"><defs>${defs}</defs>${art}</svg>`)}`
  return img
}
