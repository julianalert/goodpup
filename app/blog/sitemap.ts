import type { MetadataRoute } from 'next'
import { getAllPosts, getCategories } from '@/lib/blog'
import { SITE_URL } from '@/lib/site'

// Served at /blog/sitemap.xml and listed in robots.txt next to the main sitemap.
export default function sitemap(): MetadataRoute.Sitemap {
  const posts = getAllPosts()
  const latest = posts[0]?.updated ?? posts[0]?.date

  return [
    {
      url: `${SITE_URL}/blog`,
      lastModified: latest ? new Date(latest) : new Date(),
      changeFrequency: 'daily',
      priority: 0.8,
    },
    ...getCategories().map((c) => ({
      url: `${SITE_URL}/blog/category/${c.slug}`,
      changeFrequency: 'weekly' as const,
      priority: 0.5,
    })),
    ...posts.map((p) => ({
      url: `${SITE_URL}/blog/${p.slug}`,
      lastModified: new Date(p.updated ?? p.date),
      changeFrequency: 'monthly' as const,
      priority: 0.7,
      images: p.hero?.src ? [`${SITE_URL}${p.hero.src}`] : undefined,
    })),
  ]
}
