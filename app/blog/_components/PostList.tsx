import Link from 'next/link'
import type { BlogPostMeta } from '@/lib/blog'
import PostCard from './PostCard'

/** A page of post cards with older/newer links. `basePath` page 1 is the base itself. */
export default function PostList({
  posts,
  page,
  pageCount,
  basePath,
}: {
  posts: BlogPostMeta[]
  page: number
  pageCount: number
  basePath: string
}) {
  const href = (n: number) => (n <= 1 ? basePath : `${basePath}/page/${n}`)
  return (
    <>
      <div className="blog-grid">
        {posts.map((post, i) => (
          <PostCard key={post.slug} post={post} priority={page === 1 && i < 2} />
        ))}
      </div>
      {pageCount > 1 && (
        <nav className="blog-pagination" aria-label="Pages">
          {page > 1 ? <Link href={href(page - 1)}>← Newer posts</Link> : <span />}
          <span className="blog-pagination-count">
            Page {page} of {pageCount}
          </span>
          {page < pageCount ? <Link href={href(page + 1)}>Older posts →</Link> : <span />}
        </nav>
      )}
    </>
  )
}
