// Post Detail Page
// Trang chi tiết bài viết với SEO, sharing, comments

import { Metadata } from 'next'
import { notFound } from 'next/navigation'
import Image from 'next/image'
import Link from 'next/link'
import { Avatar, Tag, Breadcrumb } from 'antd'
import {
  CalendarOutlined,
  ClockCircleOutlined,
  EyeOutlined,
  HeartOutlined,
  ShareAltOutlined,
  UserOutlined,
  HomeOutlined,
  TagOutlined,
} from '@ant-design/icons'
import { format } from 'date-fns'
import { vi } from 'date-fns/locale'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import rehypeRaw from 'rehype-raw'
import { prisma } from '@/lib/db'
import PostList from '@/components/blog/PostList'
import { PostCardData } from '@/types'

interface PageProps {
  params: Promise<{ slug: string }>
}

// Generate metadata for SEO
export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params

  const post = await prisma.post.findUnique({
    where: { slug },
    select: {
      title: true,
      excerpt: true,
      coverImage: true,
      metaTitle: true,
      metaDescription: true,
      metaKeywords: true,
      author: {
        select: { name: true },
      },
      publishedAt: true,
    },
  })

  if (!post) {
    return {
      title: 'Bài viết không tồn tại',
    }
  }

  const title = post.metaTitle || post.title
  const description = post.metaDescription || post.excerpt || ''

  return {
    title,
    description,
    keywords: post.metaKeywords?.split(',').map((k) => k.trim()),
    authors: [{ name: post.author.name || 'Anonymous' }],
    openGraph: {
      title,
      description,
      type: 'article',
      publishedTime: post.publishedAt?.toISOString(),
      authors: [post.author.name || 'Anonymous'],
      images: post.coverImage
        ? [
            {
              url: post.coverImage,
              width: 1200,
              height: 630,
              alt: post.title,
            },
          ]
        : [],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: post.coverImage ? [post.coverImage] : [],
    },
  }
}

// Generate static paths
export async function generateStaticParams() {
  const posts = await prisma.post.findMany({
    where: { status: 'PUBLISHED' },
    select: { slug: true },
  })

  return posts.map((post) => ({
    slug: post.slug,
  }))
}

// Fetch post data
async function getPost(slug: string) {
  const post = await prisma.post.findUnique({
    where: { slug },
    include: {
      author: {
        select: {
          id: true,
          name: true,
          image: true,
          bio: true,
        },
      },
      category: true,
      tags: {
        include: { tag: true },
      },
      _count: {
        select: {
          comments: true,
          likes: true,
        },
      },
    },
  })

  if (!post || post.status !== 'PUBLISHED') {
    return null
  }

  // Increment view count
  await prisma.post.update({
    where: { id: post.id },
    data: { viewCount: { increment: 1 } },
  })

  return post
}

// Fetch related posts
async function getRelatedPosts(
  postId: string,
  categoryId: string | null,
  tagIds: string[]
): Promise<PostCardData[]> {
  const posts = await prisma.post.findMany({
    where: {
      id: { not: postId },
      status: 'PUBLISHED',
      OR: [
        categoryId ? { categoryId } : {},
        tagIds.length > 0
          ? {
              tags: {
                some: {
                  tagId: { in: tagIds },
                },
              },
            }
          : {},
      ],
    },
    select: {
      id: true,
      title: true,
      slug: true,
      excerpt: true,
      coverImage: true,
      publishedAt: true,
      readingTime: true,
      viewCount: true,
      author: {
        select: {
          name: true,
          image: true,
        },
      },
      category: {
        select: {
          name: true,
          slug: true,
          color: true,
        },
      },
      tags: {
        select: {
          tag: {
            select: {
              name: true,
              slug: true,
              color: true,
            },
          },
        },
      },
      _count: {
        select: {
          comments: true,
          likes: true,
        },
      },
    },
    orderBy: {
      publishedAt: 'desc',
    },
    take: 3,
  })

  return posts.map((post) => ({
    ...post,
    tags: post.tags.map((t) => t.tag),
  }))
}

export default async function PostPage({ params }: PageProps) {
  const { slug } = await params
  const post = await getPost(slug)

  if (!post) {
    notFound()
  }

  const relatedPosts = await getRelatedPosts(
    post.id,
    post.categoryId,
    post.tags.map((t) => t.tag.id)
  )

  const formattedDate = post.publishedAt
    ? format(new Date(post.publishedAt), 'dd MMMM, yyyy', { locale: vi })
    : ''

  // JSON-LD Structured Data
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: post.title,
    description: post.excerpt,
    image: post.coverImage,
    datePublished: post.publishedAt?.toISOString(),
    dateModified: post.updatedAt.toISOString(),
    author: {
      '@type': 'Person',
      name: post.author.name,
    },
    publisher: {
      '@type': 'Organization',
      name: 'My Blog',
      logo: {
        '@type': 'ImageObject',
        url: `${process.env.NEXT_PUBLIC_SITE_URL}/logo.png`,
      },
    },
    mainEntityOfPage: {
      '@type': 'WebPage',
      '@id': `${process.env.NEXT_PUBLIC_SITE_URL}/posts/${slug}`,
    },
  }

  return (
    <>
      {/* JSON-LD */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <article className="container-blog py-8">
        {/* Breadcrumb */}
        <Breadcrumb
          className="mb-6"
          items={[
            {
              href: '/',
              title: (
                <span className="flex items-center gap-1">
                  <HomeOutlined />
                  Trang chủ
                </span>
              ),
            },
            {
              href: '/posts',
              title: 'Bài viết',
            },
            ...(post.category
              ? [
                  {
                    href: `/categories/${post.category.slug}`,
                    title: post.category.name,
                  },
                ]
              : []),
            {
              title: post.title,
            },
          ]}
        />

        {/* Post Header */}
        <header className="max-w-4xl mx-auto text-center mb-10">
          {/* Category */}
          {post.category && (
            <Link href={`/categories/${post.category.slug}`}>
              <Tag
                color={post.category.color || 'blue'}
                className="!px-4 !py-1 !text-sm !font-medium !rounded-lg !border-0 !mb-4 cursor-pointer"
              >
                {post.category.name}
              </Tag>
            </Link>
          )}

          {/* Title */}
          <h1 className="text-3xl md:text-4xl lg:text-5xl font-serif font-bold text-slate-900 dark:text-white mb-6 leading-tight">
            {post.title}
          </h1>

          {/* Excerpt */}
          {post.excerpt && (
            <p className="text-lg md:text-xl text-slate-600 dark:text-slate-300 mb-8 leading-relaxed">
              {post.excerpt}
            </p>
          )}

          {/* Meta Info */}
          <div className="flex flex-wrap items-center justify-center gap-4 md:gap-6 text-sm text-slate-600 dark:text-slate-400">
            {/* Author */}
            <Link
              href={`/authors/${post.author.id}`}
              className="flex items-center gap-2 hover:text-blue-600 dark:hover:text-blue-400 transition-colors cursor-pointer"
            >
              <Avatar
                src={post.author.image}
                icon={!post.author.image && <UserOutlined />}
                size={36}
              />
              <span className="font-medium">{post.author.name}</span>
            </Link>

            <span className="hidden md:block text-slate-300 dark:text-slate-600">•</span>

            {/* Date */}
            <span className="flex items-center gap-1">
              <CalendarOutlined />
              {formattedDate}
            </span>

            {/* Reading Time */}
            {post.readingTime && (
              <>
                <span className="hidden md:block text-slate-300 dark:text-slate-600">•</span>
                <span className="flex items-center gap-1">
                  <ClockCircleOutlined />
                  {post.readingTime} phút đọc
                </span>
              </>
            )}

            {/* Views */}
            <span className="hidden md:block text-slate-300 dark:text-slate-600">•</span>
            <span className="flex items-center gap-1">
              <EyeOutlined />
              {post.viewCount.toLocaleString()} lượt xem
            </span>
          </div>
        </header>

        {/* Cover Image */}
        {post.coverImage && (
          <div className="relative w-full max-w-5xl mx-auto aspect-[21/9] rounded-2xl overflow-hidden mb-12">
            <Image
              src={post.coverImage}
              alt={post.title}
              fill
              className="object-cover"
              priority
            />
          </div>
        )}

        {/* Content */}
        <div className="max-w-3xl mx-auto">
          <div className="prose-blog">
            {/* Support both HTML (from new Notion sync) and Markdown (legacy) */}
            {post.content?.startsWith('<') ? (
              <div dangerouslySetInnerHTML={{ __html: post.content }} />
            ) : (
              <ReactMarkdown remarkPlugins={[remarkGfm]} rehypePlugins={[rehypeRaw]}>
                {post.content || ''}
              </ReactMarkdown>
            )}
          </div>

          {/* Affiliate Disclosure */}
          {post.hasAffiliateLinks && post.affiliateDisclosure && (
            <div className="mt-8 p-4 rounded-xl bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800">
              <p className="text-sm text-amber-800 dark:text-amber-200">
                <strong>Thông báo liên kết:</strong> {post.affiliateDisclosure}
              </p>
            </div>
          )}

          {/* Tags */}
          {post.tags.length > 0 && (
            <div className="mt-10 pt-8 border-t border-slate-200 dark:border-slate-700">
              <div className="flex items-center gap-2 flex-wrap">
                <TagOutlined className="text-slate-500" />
                {post.tags.map(({ tag }) => (
                  <Link key={tag.id} href={`/tags/${tag.slug}`}>
                    <Tag className="!px-3 !py-1 !rounded-lg cursor-pointer hover:!border-blue-500">
                      #{tag.name}
                    </Tag>
                  </Link>
                ))}
              </div>
            </div>
          )}

          {/* Share & Actions */}
          <div className="mt-8 flex items-center justify-between">
            <div className="flex items-center gap-4">
              <button className="flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors cursor-pointer">
                <HeartOutlined />
                <span>{post._count.likes}</span>
              </button>
            </div>

            <button className="flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors cursor-pointer">
              <ShareAltOutlined />
              Chia sẻ
            </button>
          </div>

          {/* Author Bio */}
          <div className="mt-12 p-6 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700">
            <div className="flex flex-col sm:flex-row items-start gap-4">
              <Avatar
                src={post.author.image}
                icon={!post.author.image && <UserOutlined />}
                size={64}
                className="flex-shrink-0"
              />
              <div>
                <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-1">
                  {post.author.name}
                </h3>
                {post.author.bio && (
                  <p className="text-slate-600 dark:text-slate-400 text-sm">
                    {post.author.bio}
                  </p>
                )}
                <Link
                  href={`/authors/${post.author.id}`}
                  className="inline-block mt-3 text-sm text-blue-600 dark:text-blue-400 hover:underline cursor-pointer"
                >
                  Xem tất cả bài viết →
                </Link>
              </div>
            </div>
          </div>
        </div>

        {/* Related Posts */}
        {relatedPosts.length > 0 && (
          <section className="mt-16">
            <h2 className="text-2xl font-serif font-bold text-slate-900 dark:text-white mb-8 text-center">
              Bài viết liên quan
            </h2>
            <PostList posts={relatedPosts} columns={3} />
          </section>
        )}
      </article>
    </>
  )
}

