import { sitemapXml } from '../../app/utils/seo'

export default defineEventHandler((event) => {
  setHeader(event, 'Content-Type', 'application/xml')
  return sitemapXml()
})
