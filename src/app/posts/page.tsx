// Posts List Page
// Trang danh sách bài viết với filters và pagination

import { Suspense } from 'react'
import { prisma } from '@/lib/db'
import PostList from '@/components/blog/PostList'
import CategoryList from '@/components/blog/CategoryList'
import { PostListSkeleton } from '@/components/ui/Skeleton'
import { PostCardData } from '@/types'
import PaginationComponent from '@/components/ui/Pagination'

interface PageProps {
  searchParams: Promise<{
    page?: string
    category?: string
    tag?: string
    search?: string
  }>
}

export const metadata = {
  title: 'Tất cả bài viết',
  description: 'Khám phá tất cả bài viết về công nghệ, lập trình và nhiều chủ đề thú vị khác',
}

// Fetch posts with filters
async function getPosts(
  page: number,
  category?: string,
  tag?: string,
  search?: string
): Promise<{
  posts: PostCardData[]
  total: number
  totalPages: number
}> {
  const limit = 12

  const where: {
    status: 'PUBLISHED'
    category?: { slug: string }
    tags?: { some: { tag: { slug: string } } }
    OR?: Array<{ title?: { contains: string; mode: 'insensitive' } } | { excerpt?: { contains: string; mode: 'insensitive' } }>
  } = {
    status: 'PUBLISHED',
  }

  if (category) where.category = { slug: category }
  if (tag) where.tags = { some: { tag: { slug: tag } } }
  if (search) {
    where.OR = [
      { title: { contains: search, mode: 'insensitive' } },
      { excerpt: { contains: search, mode: 'insensitive' } },
    ]
  }

  const [posts, total] = await Promise.all([
    prisma.post.findMany({
      where,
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
      skip: (page - 1) * limit,
      take: limit,
    }),
    prisma.post.count({ where }),
  ])

  return {
    posts: posts.map((post) => ({
      ...post,
      tags: post.tags.map((t) => t.tag),
    })),
    total,
    totalPages: Math.ceil(total / limit),
  }
}

// Fetch categories
async function getCategories() {
  return prisma.category.findMany({
    include: {
      _count: {
        select: { posts: true },
      },
    },
    orderBy: {
      sortOrder: 'asc',
    },
  })
}

// Posts Content Component
async function PostsContent({
  page,
  category,
  tag,
  search,
}: {
  page: number
  category?: string
  tag?: string
  search?: string
}) {
  const { posts, total, totalPages } = await getPosts(page, category, tag, search)

  return (
    <>
      <PostList posts={posts} columns={3} />

      {totalPages > 1 && (
        <div className="mt-12 flex justify-center">
          <PaginationComponent
            current={page}
            total={total}
            pageSize={12}
            basePath="/posts"
            searchParams={{ category, tag, search }}
          />
        </div>
      )}
    </>
  )
}

export default async function PostsPage({ searchParams }: PageProps) {
  const params = await searchParams
  const page = parseInt(params.page || '1')
  const { category, tag, search } = params
  const categories = await getCategories()

  // Build page title
  let pageTitle = 'Tất cả bài viết'
  if (search) pageTitle = `Kết quả tìm kiếm: "${search}"`
  if (tag) pageTitle = `Tag: #${tag}`

  return (
    <div className="container-blog py-8">
      {/* Header */}
      <header className="text-center mb-10">
        <h1 className="text-3xl md:text-4xl font-serif font-bold text-slate-900 dark:text-white mb-4">
          {pageTitle}
        </h1>
        <p className="text-slate-600 dark:text-slate-400 max-w-2xl mx-auto">
          Khám phá những bài viết hay về công nghệ, lập trình, cuộc sống và nhiều chủ đề thú vị khác
        </p>
      </header>

      {/* Category Filter */}
      <div className="mb-8 flex justify-center">
        <CategoryList categories={categories} activeSlug={category} />
      </div>

      {/* Posts Grid */}
      <Suspense fallback={<PostListSkeleton count={12} />}>
        <PostsContent page={page} category={category} tag={tag} search={search} />
      </Suspense>
    </div>
  )
}

