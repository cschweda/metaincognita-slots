import { existsSync, globSync, readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { FLOOR } from '~/machines'
import { PAGES, SITE, llmsTxt, pageSeo, publicUrls, sitemapXml, structuredData } from '~/utils/seo'

const files = globSync('app/pages/**/*.vue').map(f => `/${f.replace(/^app\/pages\//, '').replace(/(index)?\.vue$/, '')}/`.replace(/\/+/g, '/'))

describe('what search engines are told', () => {
  it('describes every page, and only pages that exist', () => {
    expect(Object.keys(PAGES).sort()).toEqual([...files].sort())
  })

  it('gives each page its own title and a description short enough to show', () => {
    const all = [...Object.values(PAGES), ...FLOOR.map(d => pageSeo('/game', d.id)!)]
    expect(new Set(all.map(p => p.title)).size).toBe(all.length)
    expect(new Set(all.map(p => p.description)).size).toBe(all.length)
    for (const p of all) {
      expect(p.description.length, p.description).toBeLessThanOrEqual(160)
      expect(p.title.length, p.title).toBeLessThanOrEqual(65)
    }
  })

  it('counts the machines and lessons right', () => {
    const lessons = Object.keys(PAGES).filter(p => p.startsWith('/learn/') && p !== '/learn/').length
    expect([FLOOR.length, lessons]).toEqual([17, 14]) // "seventeen" and "fourteen" in the descriptions
  })

  it('names the address Netlify really serves, and a separate one for each machine', () => {
    expect(pageSeo('/learn/dice')!.url).toBe(`${SITE}/learn/dice/`)
    expect(pageSeo('/game', 'big-lulu')!.url).toBe(`${SITE}/game/?m=big-lulu`)
    expect(pageSeo('/game', 'nonsense')!.url).toBe(`${SITE}/game/`)
    expect(pageSeo('/nowhere')).toBeNull()
  })

  it('lists public pages in the sitemap, but not machines or anyone\'s own results', () => {
    const xml = sitemapXml()
    expect(xml.match(/<loc>/g)).toHaveLength(publicUrls().length)
    for (const d of FLOOR) expect(llmsTxt()).toContain(`- ${d.name}\n`)
    for (const p of ['/game/', '/history/', '/trophies/', '/night/']) expect(xml).not.toContain(p)
    expect(readFileSync('public/robots.txt', 'utf8')).toContain(`${SITE}/sitemap.xml`)
  })

  it('names the author and the dates, and points at a picture that exists', () => {
    const text = JSON.stringify(structuredData(pageSeo('/')!, '2026-12-24'))
    for (const s of ['"author"', '"datePublished"', '"dateModified":"2026-12-24"', 'schema.org']) expect(text).toContain(s)
    expect(existsSync('public/og-image.png')).toBe(true)
    expect(llmsTxt()).toMatch(/^# Slots Simulator\n\n> /)
  })
})
