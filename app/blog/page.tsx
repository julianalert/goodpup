import type { Metadata } from 'next'
import BlogIndex from './_components/BlogIndex'

const TITLE = 'Dog Training Blog: Practical Guides for Real Problems'
const DESCRIPTION =
  'Step-by-step dog and puppy training guides: leash pulling, puppy biting, barking, potty and crate training, reactivity and more. Written to be used today.'

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: '/blog', types: { 'application/rss+xml': '/blog/rss.xml' } },
  openGraph: { title: TITLE, description: DESCRIPTION, url: '/blog', type: 'website' },
  twitter: { title: TITLE, description: DESCRIPTION },
}

export default function BlogPage() {
  return <BlogIndex page={1} />
}
