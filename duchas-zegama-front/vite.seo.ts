import type { Plugin } from 'vite'
import { defaultSiteUrl } from './src/seo/defaults.ts'

export function siteUrlFromEnv(env: Record<string, string>) {
  return (env.VITE_SITE_URL || defaultSiteUrl).replace(/\/+$/, '')
}

function robots(siteUrl: string) {
  return `User-agent: *\nAllow: /\n\nSitemap: ${siteUrl}/sitemap.xml\n`
}

function sitemap(siteUrl: string) {
  const root = `${siteUrl}/`
  const spanish = `${siteUrl}/?lang=es`
  const basque = `${siteUrl}/?lang=eu`
  const pages = [root, spanish, basque]
  const urls = pages
    .map(
      (page) => `  <url>
    <loc>${page}</loc>
    <xhtml:link rel="alternate" hreflang="es" href="${spanish}"/>
    <xhtml:link rel="alternate" hreflang="eu" href="${basque}"/>
    <xhtml:link rel="alternate" hreflang="x-default" href="${root}"/>
    <changefreq>weekly</changefreq>
    <priority>1.0</priority>
  </url>`,
    )
    .join('\n')

  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${urls}
</urlset>
`
}

export function seoPlugin(siteUrl: string): Plugin {
  const robotsFile = robots(siteUrl)
  const sitemapFile = sitemap(siteUrl)

  return {
    name: 'duchas-seo',
    transformIndexHtml(html) {
      return html.replaceAll('__SITE_URL__', siteUrl)
    },
    generateBundle() {
      this.emitFile({ type: 'asset', fileName: 'robots.txt', source: robotsFile })
      this.emitFile({ type: 'asset', fileName: 'sitemap.xml', source: sitemapFile })
    },
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const path = req.url?.split('?')[0]
        if (path === '/robots.txt') {
          res.setHeader('Content-Type', 'text/plain; charset=utf-8')
          res.end(robotsFile)
          return
        }
        if (path === '/sitemap.xml') {
          res.setHeader('Content-Type', 'application/xml; charset=utf-8')
          res.end(sitemapFile)
          return
        }
        next()
      })
    },
  }
}
