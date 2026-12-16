import type { MetadataRoute } from 'next'
import { SITE_URL } from '@/lib/site'

const BASE_URL = SITE_URL

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: '*',
        allow: ['/', '/dogs/', '/start/'],
        disallow: [
          '/api/',
          '/order',
          '/plan/',
          '/success',
          '/admin',
          '/system',
          // Next.js link-prefetch payloads. Google's renderer fetched these far
          // more than the pages themselves (Search Console crawl stats, Dec 2026);
          // the page content is already in the server HTML.
          '/*?_rsc=',
          '/*&_rsc=',
        ],
      },
    ],
    sitemap: [`${BASE_URL}/sitemap.xml`, `${BASE_URL}/blog/sitemap.xml`],
  }
}
