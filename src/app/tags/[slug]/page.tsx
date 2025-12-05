// Tag Page
// Trang hiển thị bài viết theo tag

import { Metadata } from 'next'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import { Breadcrumb } from 'antd'
import { HomeOutlined, TagsOutlined } from '@ant-design/icons'
import { prisma } from '@/lib/db'
import PostList from '@/components/blog/PostList'
import { PostCardData } from '@/types'

interface PageProps {
  params: Promise<{ slug: string }>
  searchParams: Promise<{ page?: string }>
}

// Generate metadata
export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params

  const tag = await prisma.tag.findUnique({
    where: { slug },
    select: { name: true },
  })

  if (!tag) {
    return { title: 'Tag không tồn tại' }
  }

  return {
    title: `#${tag.name} - Tag`,
    description: `Bài viết có tag #${tag.name}`,
  }
}

// Generate static paths
export async function generateStaticParams() {
  const tags = await prisma.tag.findMany({
    select: { slug: true },
  })

  return tags.map((tag) => ({ slug: tag.slug }))
}

// Fetch tag and posts
async function getTagWithPosts(slug: string, page: number) {
  const limit = 12
  const tag = await prisma.tag.findUnique({
    where: { slug },
    include: {
      _count: { select: { posts: true } },
    },
  })

  if (!tag) return null

  const posts = await prisma.post.findMany({
    where: {
      tags: {
        some: { tagId: tag.id },
      },
      status: 'PUBLISHED',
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
        select: { name: true, image: true },
      },
      category: {
        select: { name: true, slug: true, color: true },
      },
      tags: {
        select: {
          tag: {
            select: { name: true, slug: true, color: true },
          },
        },
      },
      _count: {
        select: { comments: true, likes: true },
      },
    },
    orderBy: { publishedAt: 'desc' },
    skip: (page - 1) * limit,
    take: limit,
  })

  const total = await prisma.post.count({
    where: {
      tags: {
        some: { tagId: tag.id },
      },
      status: 'PUBLISHED',
    },
  })

  return {
    tag,
    posts: posts.map((post) => ({
      ...post,
      tags: post.tags.map((t) => t.tag),
    })) as PostCardData[],
    total,
    totalPages: Math.ceil(total / limit),
  }
}

export default async function TagPage({ params, searchParams }: PageProps) {
  const { slug } = await params
  const { page: pageStr } = await searchParams
  const page = parseInt(pageStr || '1')

  const data = await getTagWithPosts(slug, page)

  if (!data) {
    notFound()
  }

  const { tag, posts, total } = data

  return (
    <div className="container-blog py-8">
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
            href: '/tags',
            title: (
              <span className="flex items-center gap-1">
                <TagsOutlined />
                Tags
              </span>
            ),
          },
          { title: `#${tag.name}` },
        ]}
      />

      {/* Header */}
      <header className="text-center mb-10">
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 mb-4">
          <TagsOutlined className="text-2xl" />
        </div>
        <h1 className="text-3xl md:text-4xl font-serif font-bold text-slate-900 dark:text-white mb-4">
          #{tag.name}
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-500">
          {total} bài viết
        </p>
      </header>

      {/* Posts */}
      <PostList posts={posts} columns={3} />

      {/* Back Link */}
      <div className="text-center mt-12">
        <Link
          href="/tags"
          className="text-blue-600 dark:text-blue-400 hover:underline cursor-pointer"
        >
          ← Xem tất cả tags
        </Link>
      </div>
    </div>
  )
}

