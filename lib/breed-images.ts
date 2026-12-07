// Breed photos live in public/images/breeds/<slug>.webp, made by
// scripts/generate-breed-images.ts. That script also writes breed-images.json,
// the list of slugs that have one, so a breed without a photo keeps the plain
// look instead of showing a broken image.
import slugs from './breed-images.json'

const withPhoto = new Set<string>(slugs)

export function breedImageSrc(slug: string): string | null {
  return withPhoto.has(slug) ? `/images/breeds/${slug}.webp` : null
}

// Size of the photos above, for structured data.
export const BREED_IMAGE_WIDTH = 1536
export const BREED_IMAGE_HEIGHT = 1024

// The same photo as a 1200×630 JPEG for link previews (og:image, twitter:image):
// JPEG because some previewers (LinkedIn among them) don't read WebP.
export function breedShareImageSrc(slug: string): string | null {
  return withPhoto.has(slug) ? `/images/breeds/og/${slug}.jpg` : null
}
