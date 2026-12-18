import type { MetadataRoute } from 'next'

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: 'https://themiracle.love/' },
    { url: 'https://themiracle.love/shop' },
    { url: 'https://themiracle.love/discover' },
  ]
}
