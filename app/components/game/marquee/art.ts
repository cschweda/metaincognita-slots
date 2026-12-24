// app/components/game/marquee/art.ts
interface MarqueeArt { accent: string, heroIcon: string, tagline: string }

const MACHINE_ART: Record<string, MarqueeArt> = {
  'canal-royale': { accent: '#f59e0b', heroIcon: 'mask', tagline: '25-Line Venetian Video Slot' },
  'potion-party': { accent: '#a855f7', heroIcon: 'cat-wild', tagline: 'Three Pots · Coin Bonus' },
  'thunderhoof': { accent: '#ff8a2a', heroIcon: 'bison', tagline: '1,024 Ways · Multiplying Wilds' },
  'high-roller-row': { accent: '#ff3fa0', heroIcon: 'dice', tagline: '25 Lines · Dice Board Bonus' },
  'sugar-town': { accent: '#ff5ab4', heroIcon: 'gingerbread-wild', tagline: '25 Lines · Building Bonus' },
  'yeti-peak': { accent: '#6ad8ff', heroIcon: 'yeti-wild', tagline: '25 Lines · Giant Symbols' },
  'dragons-hoard': { accent: '#22c55e', heroIcon: 'dragon', tagline: '243-Ways Fortune Slot' },
  'thunder-vault': { accent: '#a78bfa', heroIcon: 'vault', tagline: 'Hold & Spin · Grand Jackpot' },
  'diamond-doubler': { accent: '#38bdf8', heroIcon: 'diamond', tagline: 'Three-Reel Stepper' },
  'sevens-ablaze': { accent: '#ef4444', heroIcon: 'seven-flame', tagline: 'Flaming Sevens Stepper' },
  'big-lulu': { accent: '#e8a04a', heroIcon: 'crown', tagline: 'The Giant by the Door · $10 a Pull' },
  'series-e-3line': { accent: '#fbbf24', heroIcon: 'bell', tagline: 'Classic Bally Electro-Mechanical' },
  'series-e-multiplier': { accent: '#fbbf24', heroIcon: 'seven', tagline: 'Bally Multiplier · Dual Progressive' },
  'stock-rush': { accent: '#fb923c', heroIcon: 'seven-red', tagline: 'Pachislo · Skill-Stop Reels' },
  'ruby-of-gargoyle': { accent: '#e11d48', heroIcon: 'gargoyle', tagline: 'Hold & Spin · Gargoyle\'s Eye Multiplier' },
  'flameout-21': { accent: '#ff7d4a', heroIcon: 'seven-flame', tagline: 'Crash Reel · Climb & Cash Out' },
  'stop-and-lock-777': { accent: '#fbbf24', heroIcon: 'vault', tagline: 'Hold & Spin · Stop the Reels, Lock the Cash' }
}

export function marqueeArtFor(id: string, family: string, denomCents: number): MarqueeArt {
  return MACHINE_ART[id] ?? { accent: '#94a3b8', heroIcon: 'blank', tagline: `${family} · ${denomCents}¢` }
}
