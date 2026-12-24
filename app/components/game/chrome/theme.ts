export interface ChromeTheme {
  accent: string
  secondary: string
  glow: string
  backdrop: string
}

const CHROME_THEME: Record<string, ChromeTheme> = {
  'ruby-of-gargoyle': { accent: '#e11d48', secondary: '#475569', glow: '#fb7185', backdrop: '#0c0810' },
  'canal-royale': { accent: '#f59e0b', secondary: '#0e7490', glow: '#fcd34d', backdrop: '#06181d' },
  'potion-party': { accent: '#a855f7', secondary: '#22c55e', glow: '#d08aff', backdrop: '#12062a' },
  'thunderhoof': { accent: '#ff8a2a', secondary: '#ffd23f', glow: '#ffc890', backdrop: '#2e0e06' },
  'high-roller-row': { accent: '#ff3fa0', secondary: '#35d8ff', glow: '#ffa0d0', backdrop: '#14042e' },
  'sugar-town': { accent: '#ff5ab4', secondary: '#35c8ff', glow: '#ffa8dc', backdrop: '#3a0828' },
  'yeti-peak': { accent: '#6ad8ff', secondary: '#a78bfa', glow: '#bfefff', backdrop: '#06143c' },
  'dragons-hoard': { accent: '#22c55e', secondary: '#f97316', glow: '#4ade80', backdrop: '#07120b' },
  'thunder-vault': { accent: '#a78bfa', secondary: '#38bdf8', glow: '#c4b5fd', backdrop: '#0b1020' },
  'diamond-doubler': { accent: '#38bdf8', secondary: '#e0f2fe', glow: '#7dd3fc', backdrop: '#0a1418' },
  'sevens-ablaze': { accent: '#ef4444', secondary: '#f59e0b', glow: '#fca5a5', backdrop: '#1a0a0a' },
  'big-lulu': { accent: '#e8a04a', secondary: '#2f8a8c', glow: '#ffc06a', backdrop: '#16060c' },
  'series-e-3line': { accent: '#d4a017', secondary: '#f5e6c8', glow: '#e7c14a', backdrop: '#1a1208' },
  'series-e-multiplier': { accent: '#2dd4bf', secondary: '#94a3b8', glow: '#5eead4', backdrop: '#0a1a1a' },
  'stock-rush': { accent: '#fb923c', secondary: '#ec4899', glow: '#22d3ee', backdrop: '#0a0a12' },
  'flameout-21': { accent: '#ff7d4a', secondary: '#38e8ff', glow: '#ffb648', backdrop: '#06150d' },
  // Stop & Lock 777 renders its own full-page bespoke cabinet (GameReelLockReel,
  // not the standard MachineChrome path), so this entry is for registry
  // completeness — gold bezel over brushed steel.
  'stop-and-lock-777': { accent: '#fbbf24', secondary: '#94a3b8', glow: '#fde68a', backdrop: '#14171d' }
}

const FALLBACK: ChromeTheme = { accent: '#94a3b8', secondary: '#64748b', glow: '#cbd5e1', backdrop: '#0a0a0a' }

export function chromeTheme(id: string): ChromeTheme {
  return CHROME_THEME[id] ?? FALLBACK
}
