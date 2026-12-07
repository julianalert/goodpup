import type { Metadata } from 'next'
import Link from 'next/link'
import Image from 'next/image'
import { notFound } from 'next/navigation'
import { categorySlug, getAllPosts, getPost, getRelatedPosts } from '@/lib/blog'
import { JsonLd } from '@/app/_components/JsonLd'
import { SITE_URL } from '@/lib/site'
import QuizCta from '../_components/QuizCta'
import PostCard from '../_components/PostCard'
import TocNav from '../_components/TocNav'
import { formatDate } from '../_components/format'

export const dynamicParams = false

export function generateStaticParams() {
  return getAllPosts().map((p) => ({ slug: p.slug }))
}

type Params = Promise<{ slug: string }>

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const post = getPost((await params).slug)
  if (!post) return {}
  const title = post.seoTitle ?? post.title
  const url = `/blog/${post.slug}`
  const images = post.hero?.src ? [{ url: post.hero.src, width: 1200, height: 800, alt: post.hero.alt }] : undefined
  return {
    title,
    description: post.description,
    alternates: { canonical: url },
    openGraph: {
      title,
      description: post.description,
      url,
      type: 'article',
      publishedTime: post.date,
      modifiedTime: post.updated ?? post.date,
      section: post.category,
      images,
    },
    twitter: { card: 'summary_large_image', title, description: post.description, images: images?.map((i) => i.url) },
  }
}

export default async function BlogPostPage({ params }: { params: Params }) {
  const post = getPost((await params).slug)
  if (!post) notFound()

  const url = `${SITE_URL}/blog/${post.slug}`
  const related = getRelatedPosts(post)
  const catSlug = categorySlug(post.category)
  // Sections of the article, then the FAQ and the sources, for both tables of contents
  const toc = [
    ...post.toc,
    ...(post.faq.length > 0 ? [{ id: 'faq', text: 'Frequently asked questions' }] : []),
    ...(post.sources.length > 0 ? [{ id: 'sources', text: 'Sources' }] : []),
  ]

  const articleSchema = {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: post.title,
    description: post.description,
    image: post.hero?.src ? [`${SITE_URL}${post.hero.src}`] : undefined,
    datePublished: post.date,
    dateModified: post.updated ?? post.date,
    articleSection: post.category,
    keywords: post.keyword,
    citation:
      post.sources.length > 0
        ? post.sources.map((s) => ({
            '@type': 'CreativeWork',
            name: s.title,
            url: s.url,
            publisher: { '@type': 'Organization', name: s.publisher },
          }))
        : undefined,
    mainEntityOfPage: { '@type': 'WebPage', '@id': url },
    author: { '@type': 'Organization', name: 'PawCraft', url: SITE_URL },
    publisher: {
      '@type': 'Organization',
      name: 'PawCraft',
      logo: { '@type': 'ImageObject', url: `${SITE_URL}/icon.png` },
    },
  }
  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: SITE_URL },
      { '@type': 'ListItem', position: 2, name: 'Blog', item: `${SITE_URL}/blog` },
      { '@type': 'ListItem', position: 3, name: post.category, item: `${SITE_URL}/blog/category/${catSlug}` },
      { '@type': 'ListItem', position: 4, name: post.title, item: url },
    ],
  }
  const faqSchema =
    post.faq.length > 0
      ? {
          '@context': 'https://schema.org',
          '@type': 'FAQPage',
          mainEntity: post.faq.map((f) => ({
            '@type': 'Question',
            name: f.q,
            acceptedAnswer: { '@type': 'Answer', text: f.a },
          })),
        }
      : null

  return (
    <article className="blog-container blog-article">
      <JsonLd data={articleSchema} />
      <JsonLd data={breadcrumbSchema} />
      {faqSchema && <JsonLd data={faqSchema} />}

      <div className="blog-breadcrumb">
        <Link href="/">Home</Link>
        <span>›</span>
        <Link href="/blog">Blog</Link>
        <span>›</span>
        <Link href={`/blog/category/${catSlug}`}>{post.category}</Link>
      </div>

      <div className="blog-post-layout">
        <aside className="blog-post-side">{toc.length >= 2 && <TocNav items={toc} />}</aside>

        <div className="blog-post-main">
          <header className="blog-post-header">
            <Link href={`/blog/category/${catSlug}`} className="blog-label">
              {post.category}
            </Link>
            <h1>{post.title}</h1>
            <p className="blog-post-dek">{post.description}</p>
            <p className="blog-post-meta">
              By the PawCraft team · {post.updated && post.updated !== post.date ? 'Updated ' : ''}
              <time dateTime={post.updated ?? post.date}>{formatDate(post.updated ?? post.date)}</time> ·{' '}
              {post.readingMinutes} min read
            </p>
          </header>

          {post.hero?.src && (
            <div className="blog-hero">
              <Image
                src={post.hero.src}
                alt={post.hero.alt}
                width={1200}
                height={800}
                priority
                sizes="(max-width: 760px) 100vw, 720px"
              />
            </div>
          )}

          <div className="blog-body-wrap">
            {post.htmlIntro && <div className="blog-body blog-intro" dangerouslySetInnerHTML={{ __html: post.htmlIntro }} />}

            {post.summary.length > 0 && (
              <section className="blog-summary" aria-label="In short">
                <p className="blog-summary-title">In short</p>
                <ul>
                  {post.summary.map((s, i) => (
                    <li key={i}>{s}</li>
                  ))}
                </ul>
              </section>
            )}

            {post.toc.length >= 3 && (
              <nav className="blog-toc" aria-label="On this page">
                <p className="blog-toc-title">On this page</p>
                <ol>
                  {toc.map((t) => (
                    <li key={t.id}>
                      <a href={`#${t.id}`}>{t.text}</a>
                    </li>
                  ))}
                </ol>
              </nav>
            )}

            <div className="blog-body" dangerouslySetInnerHTML={{ __html: post.htmlBefore }} />
            {post.htmlAfter && (
              <>
                <QuizCta quiz={post.quiz} />
                <div className="blog-body" dangerouslySetInnerHTML={{ __html: post.htmlAfter }} />
              </>
            )}

            {post.faq.length > 0 && (
              <section className="blog-faq">
                <h2 id="faq">Frequently asked questions</h2>
                {post.faq.map((f, i) => (
                  <details key={i} className="blog-faq-item">
                    <summary>{f.q}</summary>
                    <p>{f.a}</p>
                  </details>
                ))}
              </section>
            )}

            <QuizCta quiz={post.quiz} variant="end" />

            {post.sources.length > 0 && (
              <section className="blog-sources" aria-labelledby="sources">
                <h2 id="sources">Sources</h2>
                <p className="blog-sources-intro">Where the advice and figures in this guide come from.</p>
                <ol>
                  {post.sources.map((s) => (
                    <li key={s.url}>
                      <a href={s.url} target="_blank" rel="noopener">
                        {s.title}
                      </a>
                      <span className="blog-sources-publisher">, {s.publisher}</span>
                      {s.note && <span className="blog-sources-note">. {s.note}</span>}
                    </li>
                  ))}
                </ol>
              </section>
            )}
          </div>
        </div>
      </div>

      {related.length > 0 && (
        <section className="blog-related">
          <h2>Keep reading</h2>
          <div className="blog-grid">
            {related.map((p) => (
              <PostCard key={p.slug} post={p} />
            ))}
          </div>
        </section>
      )}
    </article>
  )
}
