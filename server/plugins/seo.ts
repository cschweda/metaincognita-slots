// The site is drawn in the browser, so a plain HTML file says nothing about its page.
// Write each page's own tags into its file as it is generated: link previews and most
// AI crawlers never run the scripts. (app.vue keeps them right as people move around.)
import { pageSeo, structuredData } from '../../app/utils/seo'

const esc = (s: string): string => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;')

export default defineNitroPlugin((nitro) => {
  nitro.hooks.hook('render:html', (html, { event }) => {
    const path = event.path.split('?')[0]!
    const page = pageSeo(path)
    if (!page) return
    const { updated } = useRuntimeConfig()
    const tags = [
      `<title>${esc(page.title)}</title>`,
      `<meta name="description" content="${esc(page.description)}">`,
      `<meta property="og:title" content="${esc(page.title)}">`,
      `<meta property="og:description" content="${esc(page.description)}">`,
      `<meta name="twitter:title" content="${esc(page.title)}">`,
      `<meta name="twitter:description" content="${esc(page.description)}">`,
      `<meta name="robots" content="${page.personal ? 'noindex, follow' : 'index, follow'}">`
    ]
    // one file serves every machine, so only the browser knows which machine it is
    if (!/^\/game\/?$/.test(path)) {
      tags.push(
        `<link rel="canonical" href="${page.url}">`,
        `<meta property="og:url" content="${page.url}">`,
        `<script type="application/ld+json">${JSON.stringify(structuredData(page, updated)).replace(/</g, '\\u003c')}</script>`
      )
    }
    html.head = html.head.map(h => h.replace(/<title>[^<]*<\/title>/, ''))
    html.head.push(tags.join(''))
  })
})
