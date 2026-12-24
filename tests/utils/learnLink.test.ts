import { readdirSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { learnLink } from '../../app/utils/learnLink'
import { ALL_MACHINES } from '../../app/machines'

// read from the folder, so a link can only point at a page that is really there
const LEARN_ROUTES = readdirSync('app/pages/learn')
  .filter(f => f.endsWith('.vue') && f !== 'index.vue')
  .map(f => `/learn/${f.replace('.vue', '')}`)

describe('learnLink', () => {
  it('maps every machine (floor + parked) to an existing learn page', () => {
    for (const def of ALL_MACHINES) {
      const link = learnLink(def)
      expect(LEARN_ROUTES, `${def.id} → ${link.to}`).toContain(link.to)
      expect(link.label.length).toBeGreaterThan(0)
    }
  })

  it('sends machines with their own deep-dive there first', () => {
    const byId = (id: string) => learnLink(ALL_MACHINES.find(d => d.id === id)!)
    expect(byId('ruby-of-gargoyle').to).toBe('/learn/gargoyles-eye')
    // 243-ways free-spin game, no hold & spin: it takes the video-family link
    expect(byId('dragons-hoard').to).toBe('/learn/ldw-near-miss')
    expect(byId('thunder-vault').to).toBe('/learn/hold-and-spin')
    expect(byId('stock-rush').to).toBe('/learn/pachislo')
    expect(byId('diamond-doubler').to).toBe('/learn/telnaes-reels')
    expect(byId('temple-of-gold').to).toBe('/learn/cascade-tumble')
    expect(byId('big-lulu').to).toBe('/learn/big-jackpot')
    expect(byId('high-roller-row').to).toBe('/learn/dice')
    expect(byId('thunderhoof').to).toBe('/learn/up-to')
    expect(byId('canal-royale').to).toBe('/learn/ldw-near-miss')
  })
})
