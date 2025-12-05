// Category Page
// Trang hiển thị bài viết theo danh mục

import { Metadata } from 'next'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import { Breadcrumb, Tag } from 'antd'
import { HomeOutlined, FolderOutlined } from '@ant-design/icons'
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

  const category = await prisma.category.findUnique({
    where: { slug },
    select: { name: true, description: true },
  })

  if (!category) {
    return { title: 'Danh mục không tồn tại' }
  }

  return {
    title: `${category.name} - Danh mục`,
    description: category.description || `Bài viết trong danh mục ${category.name}`,
  }
}

// Generate static paths
export async function generateStaticParams() {
  const categories = await prisma.category.findMany({
    select: { slug: true },
  })

  return categories.map((cat) => ({ slug: cat.slug }))
}

// Fetch category and posts
async function getCategoryWithPosts(slug: string, page: number) {
  const limit = 12
  const category = await prisma.category.findUnique({
    where: { slug },
    include: {
      _count: { select: { posts: true } },
    },
  })

  if (!category) return null

  const posts = await prisma.post.findMany({
    where: {
      categoryId: category.id,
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
      categoryId: category.id,
      status: 'PUBLISHED',
    },
  })

  return {
    category,
    posts: posts.map((post) => ({
      ...post,
      tags: post.tags.map((t) => t.tag),
    })) as PostCardData[],
    total,
    totalPages: Math.ceil(total / limit),
  }
}

export default async function CategoryPage({ params, searchParams }: PageProps) {
  const { slug } = await params
  const { page: pageStr } = await searchParams
  const page = parseInt(pageStr || '1')

  const data = await getCategoryWithPosts(slug, page)

  if (!data) {
    notFound()
  }

  const { category, posts, total } = data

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
            href: '/categories',
            title: (
              <span className="flex items-center gap-1">
                <FolderOutlined />
                Danh mục
              </span>
            ),
          },
          { title: category.name },
        ]}
      />

      {/* Header */}
      <header className="text-center mb-10">
        <Tag
          color={category.color || 'blue'}
          className="!px-4 !py-1.5 !text-base !font-medium !rounded-xl !border-0 !mb-4"
        >
          {category.name}
        </Tag>
        <h1 className="text-3xl md:text-4xl font-serif font-bold text-slate-900 dark:text-white mb-4">
          {category.name}
        </h1>
        {category.description && (
          <p className="text-slate-600 dark:text-slate-400 max-w-2xl mx-auto mb-4">
            {category.description}
          </p>
        )}
        <p className="text-sm text-slate-500 dark:text-slate-500">
          {total} bài viết
        </p>
      </header>

      {/* Posts */}
      <PostList posts={posts} columns={3} />

      {/* Back Link */}
      <div className="text-center mt-12">
        <Link
          href="/categories"
          className="text-blue-600 dark:text-blue-400 hover:underline cursor-pointer"
        >
          ← Xem tất cả danh mục
        </Link>
      </div>
    </div>
  )
}

