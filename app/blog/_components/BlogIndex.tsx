import Link from 'next/link'
import { getAllPosts, getCategories, paginate } from '@/lib/blog'
import { JsonLd } from '@/app/_components/JsonLd'
import { SITE_URL } from '@/lib/site'
import PostList from './PostList'

/** /blog, /blog/page/n, /blog/category/x and /blog/category/x/page/n */
export default function BlogIndex({ page, category }: { page: number; category?: { name: string; slug: string } }) {
  const all = getAllPosts().filter((p) => !category || p.category === category.name)
  const { items, pageCount } = paginate(all, page)
  const categories = getCategories()
  const basePath = category ? `/blog/category/${category.slug}` : '/blog'

  const crumbs = [
    { name: 'Home', item: SITE_URL },
    { name: 'Blog', item: `${SITE_URL}/blog` },
    ...(category ? [{ name: category.name, item: `${SITE_URL}${basePath}` }] : []),
  ]

  return (
    <div className="blog-container">
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'BreadcrumbList',
          itemListElement: crumbs.map((c, i) => ({ '@type': 'ListItem', position: i + 1, ...c })),
        }}
      />
      <div className="blog-breadcrumb">
        <Link href="/">Home</Link>
        <span>›</span>
        {category ? (
          <>
            <Link href="/blog">Blog</Link>
            <span>›</span>
            {category.name}
          </>
        ) : (
          'Blog'
        )}
      </div>

      <header className="blog-header">
        <span className="blog-label">{category ? 'Topic' : 'The PawCraft blog'}</span>
        <h1>
          {category ? (
            category.name
          ) : (
            <>
              Dog training, <em>one problem at a time.</em>
            </>
          )}
        </h1>
        <p>
          {category
            ? `Every PawCraft guide about ${category.name.toLowerCase()}: practical steps you can start today.`
            : 'Practical, step-by-step guides for the things that make life with a dog hard: pulling, biting, barking, potty accidents, crate crying and more.'}
        </p>
      </header>

      {categories.length > 1 && (
        <nav className="blog-topics" aria-label="Topics">
          <Link href="/blog" className={`blog-topic ${!category ? 'active' : ''}`}>
            All
          </Link>
          {categories.map((c) => (
            <Link
              key={c.slug}
              href={`/blog/category/${c.slug}`}
              className={`blog-topic ${category?.slug === c.slug ? 'active' : ''}`}
            >
              {c.name}
            </Link>
          ))}
        </nav>
      )}

      {items.length > 0 ? (
        <PostList posts={items} page={page} pageCount={pageCount} basePath={basePath} />
      ) : (
        <p className="blog-empty">No posts yet. Check back soon.</p>
      )}
    </div>
  )
}
