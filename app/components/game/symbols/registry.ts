// app/components/game/symbols/registry.ts
//
// Icon house style: 24x24 viewBox, FILLED DUOTONE — one solid fill + one darker
// shade for depth, rounded forms, no thin outlines. Colours use literal hex close
// to Tailwind tokens. Pictorial ids return inline SVG *children* (no <svg> wrapper);
// SymbolIcon supplies the wrapper. Typographic ids (royals, sevens, bars) render
// as styled text instead of art.

type SymbolArt
  = | { kind: 'svg', body: string }
    | { kind: 'text', text: string, variant: 'royal' | 'seven' | 'bar', color?: string }

const SYMBOL_ART: Record<string, SymbolArt> = {
  // ---- typographic ----
  'ace': { kind: 'text', text: 'A', variant: 'royal' },
  'king': { kind: 'text', text: 'K', variant: 'royal' },
  'queen': { kind: 'text', text: 'Q', variant: 'royal' },
  'jack': { kind: 'text', text: 'J', variant: 'royal' },
  'ten': { kind: 'text', text: '10', variant: 'royal' },
  // ---- blackjack card pip values ----
  'pip-2': { kind: 'text', text: '2', variant: 'royal' },
  'pip-3': { kind: 'text', text: '3', variant: 'royal' },
  'pip-4': { kind: 'text', text: '4', variant: 'royal' },
  'pip-5': { kind: 'text', text: '5', variant: 'royal' },
  'pip-6': { kind: 'text', text: '6', variant: 'royal' },
  'pip-7': { kind: 'text', text: '7', variant: 'royal' },
  'pip-8': { kind: 'text', text: '8', variant: 'royal' },
  'pip-9': { kind: 'text', text: '9', variant: 'royal' },
  // ---- blackjack-reel multiplier / minus / bust specials ----
  'mult-x2': { kind: 'svg', body: '<rect x="3" y="3" width="18" height="18" rx="3" fill="#7c3aed"/><text x="12" y="16.5" text-anchor="middle" font-family="sans-serif" font-weight="bold" font-size="10" fill="#e9d5ff">×2</text>' },
  'mult-x3': { kind: 'svg', body: '<rect x="3" y="3" width="18" height="18" rx="3" fill="#4f46e5"/><text x="12" y="16.5" text-anchor="middle" font-family="sans-serif" font-weight="bold" font-size="10" fill="#e0e7ff">×3</text>' },
  'mult-x5': { kind: 'svg', body: '<rect x="3" y="3" width="18" height="18" rx="3" fill="#c026d3"/><text x="12" y="16.5" text-anchor="middle" font-family="sans-serif" font-weight="bold" font-size="10" fill="#fae8ff">×5</text>' },
  'mult-x10': { kind: 'svg', body: '<rect x="2.5" y="3" width="19" height="18" rx="3" fill="#db2777"/><text x="12" y="16.5" text-anchor="middle" font-family="sans-serif" font-weight="bold" font-size="9" fill="#fce7f3">×10</text>' },
  'minus-2': { kind: 'svg', body: '<rect x="3" y="3" width="18" height="18" rx="3" fill="#0f766e"/><text x="12" y="16.5" text-anchor="middle" font-family="sans-serif" font-weight="bold" font-size="10" fill="#ccfbf1">−2</text>' },
  'minus-3': { kind: 'svg', body: '<rect x="3" y="3" width="18" height="18" rx="3" fill="#155e75"/><text x="12" y="16.5" text-anchor="middle" font-family="sans-serif" font-weight="bold" font-size="10" fill="#cffafe">−3</text>' },
  'bust': { kind: 'svg', body: '<circle cx="12" cy="12" r="9" fill="#b91c1c"/><circle cx="12" cy="12" r="9" fill="none" stroke="#7f1d1d" stroke-width="1.5"/><path d="M8.5 8.5l7 7M15.5 8.5l-7 7" stroke="#fee2e2" stroke-width="2.4" stroke-linecap="round"/>' },
  // ---- Flameout 21 (crash) climb / crash ----
  'climb': { kind: 'svg', body: '<rect x="3" y="3" width="18" height="18" rx="3" fill="#0f8f48"/><path d="M12 6l6 9H6z" fill="#7bffb0"/><path d="M12 6l6 9h-3l-3-5z" fill="#34d399"/>' },
  'crash': { kind: 'svg', body: '<rect x="3" y="3" width="18" height="18" rx="3" fill="#cf1c39"/><path d="M12 4l1.8 6.4 5-3.2-2.6 5.6 5.6.8-5.6 1.6 2.6 5.6-5-3.2L12 20l-1.8-6.4-5 3.2 2.6-5.6L2.2 13l5.6-1.6L5.2 5.8l5 3.2z" fill="#fff"/><circle cx="12" cy="12" r="2.6" fill="#7a0f20"/>' },
  'seven': { kind: 'text', text: '7', variant: 'seven', color: '#f59e0b' },
  'seven-red': { kind: 'text', text: '7', variant: 'seven', color: '#ef4444' },
  'seven-flame': { kind: 'text', text: '7', variant: 'seven', color: '#fb923c' },
  // ---- Wonder Wheel (wheel family) ----
  'seven-neon': { kind: 'text', text: '7', variant: 'seven', color: '#22d3ee' },
  'star-shoot': { kind: 'svg', body: '<path d="M14 3l1.6 4.6 4.9.2-3.9 3 1.4 4.7-4-2.8-4 2.8 1.4-4.7-3.9-3 4.9-.2z" fill="#facc15"/><path d="M14 3l1.6 4.6 3-.1z" fill="#fde047"/><path d="M4 20c2.5-1 4.5-2.5 6.5-5M2.5 16.5c2-.8 3.5-1.8 5-3.5" stroke="#a5f3fc" stroke-width="1.8" fill="none" stroke-linecap="round"/>' },
  'wheel': { kind: 'svg', body: '<circle cx="12" cy="12" r="9.5" fill="#fbbf24"/><circle cx="12" cy="12" r="8" fill="#7c3aed"/><g fill="#ec4899"><path d="M12 4a8 8 0 0 1 5.66 2.34L12 12z"/><path d="M20 12a8 8 0 0 1-2.34 5.66L12 12z"/><path d="M12 20a8 8 0 0 1-5.66-2.34L12 12z"/><path d="M4 12a8 8 0 0 1 2.34-5.66L12 12z"/></g><g fill="#06b6d4"><path d="M17.66 6.34A8 8 0 0 1 20 12h-8z"/><path d="M17.66 17.66A8 8 0 0 1 12 20v-8z"/><path d="M6.34 17.66A8 8 0 0 1 4 12h8z"/><path d="M6.34 6.34A8 8 0 0 1 12 4v8z"/></g><circle cx="12" cy="12" r="2.6" fill="#fbbf24"/><path d="M12 .8l1.4 2.4h-2.8z" fill="#f43f5e"/>' },
  // ---- Stop & Lock 777 (lock-reel) cash-collect symbols ----
  // The bespoke cabinet renders its grid with its own CSS cells; these entries
  // back the def's icon metadata so the floor-wide icon-coverage invariant holds.
  'cash': { kind: 'svg', body: '<circle cx="12" cy="12" r="9" fill="#0f8f48"/><circle cx="12" cy="12" r="9" fill="none" stroke="#0a5e30" stroke-width="1.5"/><path d="M12 6.5v11M9.6 9.2c0-1.2 1.1-1.9 2.4-1.9s2.4.7 2.4 1.7c0 2.4-4.8 1.4-4.8 3.9 0 1.1 1.1 1.8 2.4 1.8s2.4-.7 2.4-1.9" fill="none" stroke="#d1fadf" stroke-width="1.7" stroke-linecap="round"/>' },
  'prize': { kind: 'svg', body: '<path d="M5 8h14l-1.2 11H6.2z" fill="#fbbf24"/><path d="M6.2 19l-.7-6.5h13l-.7 6.5z" fill="#b45309"/><path d="M9 8c-2-1.5-2-4.5 0-4.5 1.4 0 2.4 1.7 3 4.5M15 8c2-1.5 2-4.5 0-4.5-1.4 0-2.4 1.7-3 4.5" fill="none" stroke="#fde68a" stroke-width="1.6"/>' },
  'grand': { kind: 'svg', body: '<path d="M3 8l4 3.5L12 4l5 7.5L21 8l-2 11H5z" fill="#fbbf24"/><path d="M5 19l-.6-3.6h15.2L19 19z" fill="#b45309"/><circle cx="3" cy="8" r="1.5" fill="#fde68a"/><circle cx="21" cy="8" r="1.5" fill="#fde68a"/><circle cx="12" cy="4" r="1.6" fill="#fff7ed"/>' },
  'bar1': { kind: 'text', text: '1', variant: 'bar' },
  'bar2': { kind: 'text', text: '2', variant: 'bar' },
  'bar3': { kind: 'text', text: '3', variant: 'bar' },
  'bar-bonus': { kind: 'text', text: 'B', variant: 'bar', color: '#fcd34d' },
  // ---- core pictorial (vetted in the design demo) ----
  'bell': { kind: 'svg', body: '<path d="M12 2.4c.9 0 1.6.7 1.6 1.6v.5c2.9 1 4.8 3.8 4.8 7v3.1l1.6 2.1c.3.4 0 1-.5 1H4.9c-.5 0-.8-.6-.5-1l1.6-2.1V12c0-3.2 1.9-6 4.8-7v-.5c0-.9.7-1.6 1.6-1.6z" fill="#fcd34d"/><path d="M12 5.6c-2.6 0-4.4 2.4-4.4 6.4v3.4h8.8V12c0-4-1.8-6.4-4.4-6.4z" fill="#b45309"/><circle cx="12" cy="20.4" r="1.9" fill="#fcd34d"/>' },
  'cherry': { kind: 'svg', body: '<path d="M10 8c-3-5-9-3-9 1 0 3 4 5 8 5" stroke="#15803d" stroke-width="2" fill="none" stroke-linecap="round"/><circle cx="8.5" cy="17" r="4.4" fill="#f43f5e"/><circle cx="16.5" cy="18" r="3.8" fill="#e11d48"/><circle cx="7" cy="15.6" r="1.2" fill="#fda4af"/>' },
  'diamond': { kind: 'svg', body: '<path d="M6 4h12l4 5-10 12L2 9z" fill="#38bdf8"/><path d="M6 4l-4 5h20l-4-5M12 21L8 9h8z" fill="#0ea5e9"/>' },
  'plum': { kind: 'svg', body: '<circle cx="11.5" cy="14" r="7" fill="#7c3aed"/><circle cx="9" cy="11.5" r="2.1" fill="#c4b5fd"/><path d="M12 7c1-3 4-4.5 6.5-4.3C18 5.7 15.6 7.4 12 7z" fill="#22c55e"/>' },
  'orange': { kind: 'svg', body: '<circle cx="12" cy="13.5" r="7.3" fill="#f97316"/><circle cx="9.4" cy="10.8" r="2.2" fill="#fdba74"/><path d="M12 6c1-2.2 3.2-2.7 4.8-2-.6 2.2-2.4 3.2-4.8 2z" fill="#16a34a"/>' },
  'watermelon': { kind: 'svg', body: '<path d="M3 8a9 9 0 0 0 18 0z" fill="#16a34a"/><path d="M5 8a7 7 0 0 0 14 0z" fill="#ef4444"/><circle cx="9" cy="11" r=".8" fill="#1c1917"/><circle cx="12" cy="12.2" r=".8" fill="#1c1917"/><circle cx="15" cy="11" r=".8" fill="#1c1917"/>' },
  'replay': { kind: 'svg', body: '<path d="M19 12a7 7 0 1 1-2-4.9" fill="none" stroke="#34d399" stroke-width="2.4" stroke-linecap="round"/><path d="M17 3.5V8h-4.5z" fill="#34d399"/>' },
  'blank': { kind: 'svg', body: '<circle cx="12" cy="12" r="2" fill="#3f3f46"/>' },
  // ---- Canal Royale ----
  'lion': { kind: 'svg', body: '<circle cx="12" cy="13" r="6.5" fill="#f59e0b"/><g fill="#b45309"><path d="M12 2l2.2 3.4-2.2 1.2-2.2-1.2z"/><path d="M3.5 9l3.8 1.1-1 2.3-3.2-1.4z"/><path d="M20.5 9l-3.8 1.1 1 2.3 3.2-1.4z"/><path d="M4 18l3.4-1.6 1 2.2-3.3 1.4z"/><path d="M20 18l-3.4-1.6-1 2.2 3.3 1.4z"/></g><circle cx="9.7" cy="12" r="1" fill="#1c1207"/><circle cx="14.3" cy="12" r="1" fill="#1c1207"/><path d="M9.5 15.5c1.4 1.2 3.6 1.2 5 0" stroke="#1c1207" stroke-width="1.2" fill="none" stroke-linecap="round"/>' },
  'mask': { kind: 'svg', body: '<path d="M12 4c9 0 14 4 14 11 0 1-7 5-14 5S-2 16-2 15C-2 8 3 4 12 4z" fill="#7c3aed"/><path d="M12 5c7 0 11 3 11 8.5 0 .9-5 3.5-11 3.5S1 14.4 1 13.5C1 8 5 5 12 5z" fill="#a78bfa"/><ellipse cx="8.5" cy="11" rx="2.4" ry="1.8" fill="#140f2e"/><ellipse cx="15.5" cy="11" rx="2.4" ry="1.8" fill="#140f2e"/><path d="M12 3c1-1.6 3-2 4.6-.8C15.7 3.8 14 4.6 12 4z" fill="#fbbf24"/>' },
  'fan': { kind: 'svg', body: '<path d="M12 20L3.5 8.5a10.5 10.5 0 0 1 17 0z" fill="#f59e0b"/><path d="M12 20L3.5 8.5a10.5 10.5 0 0 1 17 0z" fill="none" stroke="#b45309" stroke-width="1"/><path d="M12 20L8 9M12 20l4-11M12 20V8" stroke="#b45309" stroke-width="1"/><circle cx="12" cy="20" r="1.6" fill="#fcd34d"/>' },
  'doge': { kind: 'svg', body: '<path d="M5 9c0-3 3-5 7-5s7 2 7 5l-1 9H6z" fill="#fbbf24"/><path d="M7 18l1-7h8l1 7z" fill="#b45309"/><circle cx="12" cy="8.5" r="1.6" fill="#fff7ed"/>' },
  'gondola': { kind: 'svg', body: '<path d="M2 15c4 2 16 2 20 0l-2 3c-3 1.5-13 1.5-16 0z" fill="#0ea5e9"/><path d="M3 15C5 9 19 9 21 15z" fill="#38bdf8"/><path d="M21 15c1-4 1.5-7 1.5-9" stroke="#fcd34d" stroke-width="1.5" fill="none" stroke-linecap="round"/>' },
  // ---- Potion Party ----
  'cat-wild': { kind: 'svg', body: '<path d="M4 3l5 4h6l5-4v11a8 7 0 0 1-16 0z" fill="#5b4a9c"/><path d="M4 3l5 4H4zM20 3l-5 4h5z" fill="#3a2d6a"/><circle cx="8.8" cy="12.5" r="2.2" fill="#4dff7c"/><circle cx="15.2" cy="12.5" r="2.2" fill="#4dff7c"/><path d="M11 16h2l-1 1.3z" fill="#ff8ac8"/>' },
  'potion': { kind: 'svg', body: '<path d="M9.5 3h5v6a7 7 0 1 1-5 0z" fill="#bfe3f5"/><path d="M5 14.5a7 7 0 0 0 14 0z" fill="#22c55e"/><rect x="8.8" y="1.5" width="6.4" height="3" rx="1" fill="#92400e"/>' },
  'mushroom': { kind: 'svg', body: '<path d="M9 12h6l1.5 9h-9z" fill="#fef3c7"/><path d="M2 13a10 10 0 0 1 20 0z" fill="#ef4444"/><circle cx="8" cy="9" r="1.8" fill="#fff"/><circle cx="14" cy="7" r="1.6" fill="#fff"/><circle cx="17.5" cy="10.8" r="1.2" fill="#fff"/>' },
  'spell-book': { kind: 'svg', body: '<rect x="4" y="3" width="16" height="18" rx="2" fill="#8b5cf6"/><path d="M4 3h3v18H4z" fill="#fbbf24"/><path d="M13.5 7l1.4 3 3.2.4-2.3 2.2.6 3.2-2.9-1.6-2.9 1.6.6-3.2-2.3-2.2 3.2-.4z" fill="#fde047"/>' },
  'coin-red': { kind: 'svg', body: '<circle cx="12" cy="12" r="10" fill="#fbbf24"/><circle cx="12" cy="12" r="7.5" fill="#ef4444"/><path d="M7.5 9a6 6 0 0 1 4-2.5" stroke="#fff" stroke-width="1.4" fill="none" stroke-linecap="round"/>' },
  'coin-green': { kind: 'svg', body: '<circle cx="12" cy="12" r="10" fill="#fbbf24"/><circle cx="12" cy="12" r="7.5" fill="#22c55e"/><path d="M7.5 9a6 6 0 0 1 4-2.5" stroke="#fff" stroke-width="1.4" fill="none" stroke-linecap="round"/>' },
  'coin-blue': { kind: 'svg', body: '<circle cx="12" cy="12" r="10" fill="#fbbf24"/><circle cx="12" cy="12" r="7.5" fill="#38bdf8"/><path d="M7.5 9a6 6 0 0 1 4-2.5" stroke="#fff" stroke-width="1.4" fill="none" stroke-linecap="round"/>' },
  'coin-prize': { kind: 'svg', body: '<circle cx="12" cy="12" r="10" fill="#fbbf24"/><circle cx="12" cy="12" r="7.5" fill="#a855f7"/><path d="M7.5 9a6 6 0 0 1 4-2.5" stroke="#fff" stroke-width="1.4" fill="none" stroke-linecap="round"/>' },
  // ---- Dragon's Hoard ----
  'dragon': { kind: 'svg', body: '<path d="M4 16c2-7 8-10 16-10-2 2-3 3-3 5 2 0 3 1 3 3-3 .5-5 2-6 4-3-1-7-1-10-2z" fill="#16a34a"/><path d="M4 16c2-7 8-10 16-10-3 3-9 4-12 7z" fill="#22c55e"/><circle cx="16" cy="8.5" r="1" fill="#1c1207"/>' },
  'phoenix': { kind: 'svg', body: '<path d="M12 21c-5-3-8-7-8-11 2 2 4 3 6 3-2-2-3-5-2-8 1 3 3 5 4 6 1-1 3-3 4-6 1 3 0 6-2 8 2 0 4-1 6-3 0 4-3 8-8 11z" fill="#fb923c"/><path d="M12 21c-3-2-5-5-6-8 2 1 4 1 6 1z" fill="#f59e0b"/>' },
  'koi': { kind: 'svg', body: '<path d="M3 12c4-5 11-5 15 0-4 5-11 5-15 0z" fill="#f97316"/><path d="M18 12c2-1.5 3-1.5 3.5-3-.2 1.8-.2 4.2 0 6-.5-1.5-1.5-1.5-3.5-3z" fill="#fb923c"/><circle cx="8" cy="11" r="1" fill="#1c1207"/><circle cx="12" cy="9.5" r="1.2" fill="#fde68a"/>' },
  'pearl': { kind: 'svg', body: '<circle cx="12" cy="12" r="7" fill="#e2e8f0"/><circle cx="9.6" cy="9.6" r="2.4" fill="#f8fafc"/><circle cx="12" cy="12" r="7" fill="none" stroke="#94a3b8" stroke-width="1"/>' },
  'ingot': { kind: 'svg', body: '<path d="M5 9h14l2 8H3z" fill="#fbbf24"/><path d="M7 9l-1.5 8M17 9l1.5 8M5 9h14l-1.5-1.6h-11z" fill="none" stroke="#b45309" stroke-width="1"/><path d="M5 9h14l-1.4-1.6H6.4z" fill="#fde68a"/>' },
  // ---- Thunder Vault ----
  'vault': { kind: 'svg', body: '<rect x="3.5" y="4.5" width="17" height="15" rx="2" fill="#475569"/><circle cx="12" cy="12" r="4.5" fill="#94a3b8"/><circle cx="12" cy="12" r="1.6" fill="#1e293b"/><g stroke="#1e293b" stroke-width="1.2"><path d="M12 6v2M12 16v2M6 12h2M16 12h2"/></g>' },
  'lightning': { kind: 'svg', body: '<path d="M13 2L4 13h6l-2 9 10-13h-6z" fill="#facc15"/><path d="M13 2L4 13h6z" fill="#fde047"/>' },
  'goldbar': { kind: 'svg', body: '<path d="M4 10h16l1.5 7H2.5z" fill="#fbbf24"/><path d="M4 10h16l-1.3-1.6H5.3z" fill="#fde68a"/><path d="M4 10l-1.5 7M20 10l1.5 7" stroke="#b45309" stroke-width="1" fill="none"/>' },
  'orb': { kind: 'svg', body: '<circle cx="12" cy="12" r="7.5" fill="#7c3aed"/><circle cx="12" cy="12" r="7.5" fill="none" stroke="#c4b5fd" stroke-width="1"/><circle cx="9.5" cy="9.5" r="2.2" fill="#ddd6fe"/><path d="M5 13c3 2 11 2 14 0" stroke="#a78bfa" stroke-width="1" fill="none"/>' },
  // ---- Sugar Town ----
  'gingerbread-wild': { kind: 'svg', body: '<path d="M8 11 3 12v3l5-.5L6 22h4l2-4 2 4h4l-2-7.5 5 .5v-3l-5-1z" fill="#b45309"/><circle cx="12" cy="7" r="5.5" fill="#d97706"/><circle cx="10" cy="6.5" r="1" fill="#fff"/><circle cx="14" cy="6.5" r="1" fill="#fff"/><path d="M9.5 9q2.5 2 5 0" stroke="#fff" stroke-width="1" fill="none"/><circle cx="12" cy="14" r="1" fill="#f43f5e"/>' },
  'lollipop': { kind: 'svg', body: '<path d="M11.2 13h1.6v9h-1.6z" fill="#cbd5e1"/><circle cx="12" cy="9" r="7" fill="#ec4899"/><path d="M12 9a3.5 3.5 0 0 1 7 0 7 7 0 0 1-7 7 5 5 0 0 0 0-7z" fill="#fbcfe8"/>' },
  'cupcake': { kind: 'svg', body: '<path d="M6 13h12l-2 8H8z" fill="#38bdf8"/><path d="M4 13c-1-4 2-5 3-5 1-4 9-4 10 0 1 0 4 1 3 5z" fill="#f472b6"/><circle cx="12" cy="4" r="2" fill="#e11d48"/>' },
  'candy-cane': { kind: 'svg', body: '<path d="M8 21V8a4.5 4.5 0 0 1 9 0v2" stroke="#f43f5e" stroke-width="4" fill="none"/><path d="M8 21V8a4.5 4.5 0 0 1 9 0v2" stroke="#fff" stroke-width="4" fill="none" stroke-dasharray="2.5 2.5"/>' },
  'hammer': { kind: 'svg', body: '<path d="M10.5 9h3v12h-3z" fill="#92400e"/><path d="M4 4h12q4 1 5 5-3-1-5-1H4z" fill="#94a3b8"/>' },
  'candy-hut': { kind: 'svg', body: '<path d="M6 12h12v8H6z" fill="#d97706"/><path d="M3 13 12 5l9 8z" fill="#fbcfe8"/><path d="M10.5 15h3v5h-3z" fill="#78350f"/>' },
  'candy-house': { kind: 'svg', body: '<path d="M4 11h16v10H4z" fill="#d97706"/><path d="M2 12 12 3l10 9z" fill="#ec4899"/><path d="M10.5 15h3v6h-3z" fill="#78350f"/><path d="M6 14h3v3H6zM15 14h3v3h-3z" fill="#fde68a"/>' },
  'candy-castle': { kind: 'svg', body: '<path d="M2 10h5v11H2zM17 10h5v11h-5z" fill="#ec4899"/><path d="M1.5 10 4.5 3l3 7zM16.5 10l3-7 3 7z" fill="#7c3aed"/><path d="M7 12h10v9H7z" fill="#d97706"/><path d="M9 12l3-9 3 9z" fill="#fbbf24"/><path d="M10.5 16h3v5h-3z" fill="#78350f"/>' },
  // ---- Thunderhoof ----
  'sunset': { kind: 'svg', body: '<circle cx="12" cy="12" r="10.500" fill="#db2777"/><circle cx="12" cy="11" r="6" fill="#fde047"/><path d="M2.500 15h4l1-3h3l1 3h3l1-4h3l1 4h2.500a10.500 10.500 0 0 1-19.500 0z" fill="#4c0519"/>' },
  'lucky-shoe': { kind: 'svg', body: '<path d="M6 21C-1 13 3 1 12 1s13 12 6 20l-4-2c4-6 2-13-2-13s-6 7-2 13z" fill="#94a3b8"/><path d="m13 7-4 6h2.500L10 18l5-7h-3z" fill="#facc15"/>' },
  'bison': { kind: 'svg', body: '<path d="M7 9C3 9 1 6 1.500 2 3 5 5 6 8 6zM17 9c4 0 6-3 5.500-7C21 5 19 6 16 6z" fill="#fde8c0"/><path d="M12 2c5 0 7 3 7 7 0 3-1.500 5-2 7-1 4-3 7-5 7s-4-3-5-7c-.500-2-2-4-2-7 0-4 2-7 7-7z" fill="#92400e"/><path d="M12 1c5 0 7 3.500 7 7l-3-1-2 2-2-2-2 2-2-2-3 1c0-3.500 2-7 7-7z" fill="#451a03"/><circle cx="9" cy="12" r="1.200" fill="#fff"/><circle cx="15" cy="12" r="1.200" fill="#fff"/><path d="M8.500 16h7q0 4-3.500 4t-3.500-4z" fill="#292524"/>' },
  'eagle': { kind: 'svg', body: '<path d="M2 23c-1-6 2-9 6-10l9 2c2 3 3 5 2 8z" fill="#7c2d12"/><path d="M5 14C3 7 7 1 13 1.500c5 .5 7 4 6 7.500l-2 2c.5 2 0 4-1 5l-3-2-3 2-2-2z" fill="#f8fafc"/><path d="M16 6c4-1 7 1 6 7-3 0-1-3-6-3z" fill="#f59e0b"/><circle cx="14.500" cy="7.500" r="1.400" fill="#1e293b"/>' },
  'wolf': { kind: 'svg', body: '<path d="M4 10 4 1l6 4h4l6-4v9l3 4-3 1c-1 4-5 8-8 8s-7-4-8-8l-3-1z" fill="#64748b"/><path d="M12 9c2 3 5 3 6 5-2 4-4 9-6 9s-4-5-6-9c1-2 4-2 6-5z" fill="#f1f5f9"/><circle cx="8.500" cy="11.500" r="1.200" fill="#fbbf24"/><circle cx="15.500" cy="11.500" r="1.200" fill="#fbbf24"/><path d="M10 17h4l-2 2.500z" fill="#0f172a"/>' },
  'mustang': { kind: 'svg', body: '<path d="M4 23c0-7 3-11 7-14l2-4 1-4 2.500 3.500C20 7 22 11 23 15c.5 2-1 4-3 4s-3-2-5-2c0 2 1 4 1 6z" fill="#c2410c"/><path d="M13 3C7 2 4 7 3.500 12 2 15 1.500 19 2 23h4c0-6 3-10 6-13 2-2 3-4 1-7z" fill="#451a03"/><circle cx="15.500" cy="9.500" r="1.200" fill="#0c0a09"/>' },
  // ---- High Roller Row ----
  'neon-wild': { kind: 'svg', body: '<path d="m12 1 2.500 5 5-2-1.500 5 5 3-5 3 1.500 5-5-2-2.500 5-2.500-5-5 2L6 15l-5-3 5-3-1.500-5 5 2z" fill="#7c3aed"/><path d="m12 6 1.800 4 4.200.4-3.200 2.800 1 4.200L12 15.200l-3.800 2.200 1-4.200L6 10.400l4.200-.4z" fill="#fde047"/>' },
  'flamingo': { kind: 'svg', body: '<path d="M3 21c0-6 5-8 9-8 1-2-2-3-1-6 1-4 7-5 9-1 1 3-1 5-3 6-2 2 2 4 1 9z" fill="#ec4899"/><path d="M19 6c3 0 4 3 3 6l-2-1c0-2-1-2-2-2z" fill="#fef3c7"/><path d="M12 6h7v2q-3 2-4 0-2 1-3-2z" fill="#1e1b4b"/>' },
  'convertible': { kind: 'svg', body: '<path d="m8 9 2.500-4H15l2 4z" fill="#bae6fd"/><path d="M1 13V8l3 2h14c3 0 5 2 5 5v2H1z" fill="#ec4899"/><circle cx="6.500" cy="17" r="3" fill="#1e293b"/><circle cx="17.500" cy="17" r="3" fill="#1e293b"/><circle cx="6.500" cy="17" r="1.200" fill="#e2e8f0"/><circle cx="17.500" cy="17" r="1.200" fill="#e2e8f0"/>' },
  'chips': { kind: 'svg', body: '<path d="M3 16v3c0 3.500 18 3.500 18 0v-3z" fill="#7c3aed"/><path d="M3 11v3c0 3.500 18 3.500 18 0v-3z" fill="#14b8a6"/><path d="M3 6v3c0 3.500 18 3.500 18 0V6z" fill="#e11d48"/><ellipse cx="12" cy="6" rx="9" ry="3" fill="#fb7185"/>' },
  'martini': { kind: 'svg', body: '<path d="M2 3h20L12 14z" fill="#a5f3fc"/><path d="M6 6h12l-6 7z" fill="#14b8a6"/><path d="M11.200 13h1.600v7h-1.600zM7 20h10v1.800H7z" fill="#cbd5e1"/><circle cx="12.500" cy="7.500" r="2" fill="#84cc16"/>' },
  'dice': { kind: 'svg', body: '<rect x="1.500" y="3" width="12" height="12" rx="2.500" fill="#e11d48" transform="rotate(-10 7 9)"/><rect x="10.500" y="10" width="12" height="12" rx="2.500" fill="#9f1239" transform="rotate(10 16 16)"/><circle cx="5" cy="7" r="1.200" fill="#fff"/><circle cx="9.500" cy="11.500" r="1.200" fill="#fff"/><circle cx="14" cy="13" r="1.200" fill="#fff"/><circle cx="16.500" cy="16" r="1.200" fill="#fff"/><circle cx="19" cy="19" r="1.200" fill="#fff"/>' },
  // ---- Yeti Peak ----
  'yeti-wild': { kind: 'svg', body: '<circle cx="12" cy="12" r="9.5" fill="#e0f2fe"/><path d="M4 6 3 1.5 8 4zM20 6l1-4.5L16 4z" fill="#fbbf24"/><ellipse cx="12" cy="13" rx="6" ry="6.5" fill="#3b82f6"/><circle cx="9.8" cy="11" r="1.4" fill="#fff"/><circle cx="14.2" cy="11" r="1.4" fill="#fff"/><path d="M8.5 15h7q-1 3-3.5 3t-3.5-3z" fill="#1e3a8a"/>' },
  'penguin': { kind: 'svg', body: '<ellipse cx="12" cy="12" rx="8" ry="10" fill="#1e293b"/><ellipse cx="12" cy="14" rx="5" ry="7" fill="#fff"/><circle cx="10" cy="8" r="1.1" fill="#fff"/><circle cx="14" cy="8" r="1.1" fill="#fff"/><path d="M10 10h4l-2 3z" fill="#f59e0b"/><path d="M7 21h4v1.5H7zM13 21h4v1.5h-4z" fill="#f59e0b"/>' },
  'cocoa': { kind: 'svg', body: '<path d="M17 10c5-1 5 7 0 7" stroke="#b91c1c" stroke-width="2" fill="none"/><path d="M4 8h14l-1 12H5z" fill="#ef4444"/><ellipse cx="11" cy="8" rx="7" ry="2.2" fill="#78350f"/><path d="M8 6h3v2.5H8zM12 6h3v2.5h-3z" fill="#fff"/>' },
  'skis': { kind: 'svg', body: '<path d="M6 21 4 3l2-1 3 19z" fill="#f97316"/><path d="M18 21l2-18-2-1-3 19z" fill="#3b82f6"/><path d="M5.5 10h3v3h-3zM15.5 10h3v3h-3z" fill="#1e293b"/>' },
  'snow-globe': { kind: 'svg', body: '<path d="M6 17h12l2 5H4z" fill="#f59e0b"/><circle cx="12" cy="10" r="8.5" fill="#38bdf8"/><path d="M4.5 14q7.5-3 15 0a8.5 8.5 0 0 1-15 0z" fill="#fff"/><path d="M12 4l4 8H8z" fill="#16a34a"/>' },
  // ---- Ruby of Gargoyle ----
  'gargoyle': { kind: 'svg', body: '<path d="M4 13c-1-5 3-9 8-9s9 4 8 9c-1 4-4 7-8 7s-7-3-8-7z" fill="#64748b"/><path d="M5 5l3 3-3 1zM19 5l-3 3 3 1z" fill="#475569"/><circle cx="9" cy="12" r="1.4" fill="#1e293b"/><circle cx="15" cy="12" r="1.4" fill="#1e293b"/><path d="M8 16c2 2 6 2 8 0l-2-1.4-2 1-2-1z" fill="#334155"/>' },
  'ruby': { kind: 'svg', body: '<path d="M6 4h12l4 6-10 10L2 10z" fill="#f43f5e"/><path d="M6 4l-4 6h20l-4-6M12 20 8 10h8z" fill="#be123c"/><path d="M9 6l-1.5 4h3z" fill="#fecdd3"/>' },
  'chalice': { kind: 'svg', body: '<path d="M6.5 4h11c0 5.5-2.2 8.5-5.5 8.5S6.5 9.5 6.5 4z" fill="#fcd34d"/><path d="M8 4h8c0 4-1.6 6.5-4 6.5S8 8 8 4z" fill="#b45309"/><path d="M11 12.5h2V18h-2z" fill="#b45309"/><path d="M7 18h10v2.2H7z" fill="#fbbf24"/>' },
  'crown': { kind: 'svg', body: '<path d="M3 8l4 4 5-7 5 7 4-4-2 11H5z" fill="#fbbf24"/><path d="M5 19h14l.5-3H4.5z" fill="#b45309"/><circle cx="3" cy="8" r="1.4" fill="#fde68a"/><circle cx="21" cy="8" r="1.4" fill="#fde68a"/><circle cx="12" cy="4.5" r="1.4" fill="#fde68a"/>' },
  'gargoyle-eye': { kind: 'svg', body: '<circle cx="12" cy="12" r="8.5" fill="#7f1d1d"/><ellipse cx="12" cy="12" rx="7.5" ry="4.6" fill="#ef4444"/><circle cx="12" cy="12" r="2.6" fill="#1c0a0a"/><circle cx="10.3" cy="10.3" r="1" fill="#fecaca"/>' }
}

export function symbolArt(iconId: string | undefined): SymbolArt | null {
  if (iconId === undefined) return null
  return Object.prototype.hasOwnProperty.call(SYMBOL_ART, iconId) ? SYMBOL_ART[iconId]! : null
}
