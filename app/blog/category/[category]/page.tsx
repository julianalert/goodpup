import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { getCategories } from '@/lib/blog'
import BlogIndex from '../../_components/BlogIndex'

export const dynamicParams = false

export function generateStaticParams() {
  return getCategories().map((c) => ({ category: c.slug }))
}

export async function generateMetadata({ params }: { params: Promise<{ category: string }> }): Promise<Metadata> {
  const { category } = await params
  const c = getCategories().find((x) => x.slug === category)
  if (!c) return {}
  const title = `${c.name}: Dog Training Guides`
  const description = `Every PawCraft guide about ${c.name.toLowerCase()}: practical, step-by-step training you can start today.`
  return {
    title,
    description,
    alternates: { canonical: `/blog/category/${c.slug}` },
    openGraph: { title, description, url: `/blog/category/${c.slug}`, type: 'website' },
  }
}

export default async function BlogCategoryPage({ params }: { params: Promise<{ category: string }> }) {
  const { category } = await params
  const c = getCategories().find((x) => x.slug === category)
  if (!c) notFound()
  return <BlogIndex page={1} category={c} />
}
