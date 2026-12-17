import type { MetadataRoute } from 'next'

export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: '*', allow: ['/', '/api/product-images/'], disallow: '/api/' },
    sitemap: 'https://themiracle.love/sitemap.xml',
  }
}
