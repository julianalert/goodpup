import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { getAllPosts, paginate } from '@/lib/blog'
import BlogIndex from '../../_components/BlogIndex'

export const dynamicParams = false

export function generateStaticParams() {
  const { pageCount } = paginate(getAllPosts(), 1)
  // Page 1 is /blog itself
  return Array.from({ length: pageCount - 1 }, (_, i) => ({ page: String(i + 2) }))
}

export async function generateMetadata({ params }: { params: Promise<{ page: string }> }): Promise<Metadata> {
  const { page } = await params
  return {
    title: `Dog Training Blog, Page ${page}`,
    alternates: { canonical: `/blog/page/${page}` },
  }
}

export default async function BlogPagedPage({ params }: { params: Promise<{ page: string }> }) {
  const n = Number((await params).page)
  if (!Number.isInteger(n) || n < 2) notFound()
  return <BlogIndex page={n} />
}
