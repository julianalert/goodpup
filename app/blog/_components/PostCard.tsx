import Link from 'next/link'
import Image from 'next/image'
import type { BlogPostMeta } from '@/lib/blog'
import { formatDate } from './format'

export default function PostCard({ post, priority = false }: { post: BlogPostMeta; priority?: boolean }) {
  return (
    <Link href={`/blog/${post.slug}`} className="blog-card">
      {post.hero?.src && (
        <div className="blog-card-image">
          <Image
            src={post.hero.src}
            alt={post.hero.alt}
            fill
            sizes="(max-width: 720px) 100vw, (max-width: 1040px) 50vw, 340px"
            priority={priority}
          />
        </div>
      )}
      <div className="blog-card-body">
        <span className="blog-card-category">{post.category}</span>
        <h2 className="blog-card-title">{post.title}</h2>
        <p className="blog-card-excerpt">{post.description}</p>
        <span className="blog-card-meta">
          {formatDate(post.date)} · {post.readingMinutes} min read
        </span>
      </div>
    </Link>
  )
}
