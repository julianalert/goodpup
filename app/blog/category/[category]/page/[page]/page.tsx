import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { getAllPosts, getCategories, paginate } from '@/lib/blog'
import BlogIndex from '../../../../_components/BlogIndex'

export const dynamicParams = false

export function generateStaticParams() {
  const posts = getAllPosts()
  return getCategories().flatMap((c) => {
    const { pageCount } = paginate(posts.filter((p) => p.category === c.name), 1)
    return Array.from({ length: pageCount - 1 }, (_, i) => ({ category: c.slug, page: String(i + 2) }))
  })
}

type Params = Promise<{ category: string; page: string }>

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { category, page } = await params
  const c = getCategories().find((x) => x.slug === category)
  if (!c) return {}
  return {
    title: `${c.name}: Dog Training Guides, Page ${page}`,
    alternates: { canonical: `/blog/category/${c.slug}/page/${page}` },
  }
}

export default async function BlogCategoryPagedPage({ params }: { params: Params }) {
  const { category, page } = await params
  const c = getCategories().find((x) => x.slug === category)
  const n = Number(page)
  if (!c || !Number.isInteger(n) || n < 2) notFound()
  return <BlogIndex page={n} category={c} />
}
