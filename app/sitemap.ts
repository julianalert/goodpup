import type { MetadataRoute } from 'next'
import { getAllBreedSlugs } from '@/lib/supabase-dogs'
import { breedImageSrc } from '@/lib/breed-images'
import { SITE_URL } from '@/lib/site'
import { TOOLS } from '@/lib/tools'

const BASE_URL = SITE_URL

export const revalidate = 86400

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const breedSlugs = await getAllBreedSlugs()

  const staticRoutes: MetadataRoute.Sitemap = [
    {
      url: BASE_URL,
      lastModified: new Date(),
      changeFrequency: 'weekly',
      priority: 1.0,
    },
    {
      url: `${BASE_URL}/dogs`,
      lastModified: new Date(),
      changeFrequency: 'weekly',
      priority: 0.9,
    },
    {
      url: `${BASE_URL}/dog-food-calculator`,
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: 0.85,
    },
    {
      url: `${BASE_URL}/dog-size-calculator`,
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: 0.85,
    },
    {
      url: `${BASE_URL}/dog-bmi-calculator`,
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: 0.85,
    },
    {
      url: `${BASE_URL}/about`,
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: 0.7,
    },
    {
      url: `${BASE_URL}/privacy`,
      lastModified: new Date(),
      changeFrequency: 'yearly',
      priority: 0.3,
    },
    {
      url: `${BASE_URL}/terms`,
      lastModified: new Date(),
      changeFrequency: 'yearly',
      priority: 0.3,
    },
  ]

  // One page per breed: training, problems and daily life are tabs inside it. The 15
  // behavior problems are sections of /dogs, so they have no URL of their own either.
  const breedRoutes: MetadataRoute.Sitemap = breedSlugs.map((slug) => {
    const photo = breedImageSrc(slug)
    return {
      url: `${BASE_URL}/dogs/${slug}`,
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: 0.8,
      // Image sitemap entry: helps Google Images find the breed photo.
      ...(photo && { images: [`${BASE_URL}${photo}`] }),
    }
  })

  // The /tools hub and every free tool under it (the three original calculators are above).
  const toolRoutes: MetadataRoute.Sitemap = [
    {
      url: `${BASE_URL}/tools`,
      lastModified: new Date(),
      changeFrequency: 'weekly',
      priority: 0.9,
    },
    ...TOOLS.filter((t) => t.href.startsWith('/tools/')).map((t) => ({
      url: `${BASE_URL}${t.href}`,
      lastModified: new Date(),
      changeFrequency: 'monthly' as const,
      priority: 0.8,
    })),
  ]

  return [...staticRoutes, ...toolRoutes, ...breedRoutes]
}
