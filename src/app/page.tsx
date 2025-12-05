// Homepage - Blog Main Page
// Trang chủ với featured posts, recent posts, categories, popular tags

import { Suspense } from 'react'
import Link from 'next/link'
import { Button } from 'antd'
import { ArrowRightOutlined } from '@ant-design/icons'
import PostList from '@/components/blog/PostList'
import CategoryList from '@/components/blog/CategoryList'
import TagCloud from '@/components/blog/TagCloud'
import { PostListSkeleton, SidebarSkeleton } from '@/components/ui/Skeleton'
import { prisma } from '@/lib/db'
import { PostCardData } from '@/types'

// Fetch posts data
async function getPosts(): Promise<PostCardData[]> {
  try {
    const posts = await prisma.post.findMany({
      where: {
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
      take: 10,
    })

    return posts.map((post) => ({
      ...post,
      author: {
        name: post.author.name,
        image: post.author.image,
      },
      tags: post.tags.map((t) => t.tag),
    }))
  } catch {
    return []
  }
}

// Fetch categories
async function getCategories() {
  try {
    return await prisma.category.findMany({
      include: {
        _count: {
          select: { posts: true },
        },
      },
      orderBy: {
        sortOrder: 'asc',
      },
    })
  } catch {
    return []
  }
}

// Fetch popular tags
async function getPopularTags() {
  try {
    return await prisma.tag.findMany({
      include: {
        _count: {
          select: { posts: true },
        },
      },
      orderBy: {
        posts: {
          _count: 'desc',
        },
      },
      take: 15,
    })
  } catch {
    return []
  }
}

// Fetch popular posts
async function getPopularPosts(): Promise<PostCardData[]> {
  try {
    const posts = await prisma.post.findMany({
      where: {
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
        viewCount: 'desc',
      },
      take: 5,
    })

    return posts.map((post) => ({
      ...post,
      author: {
        name: post.author.name,
        image: post.author.image,
      },
      tags: post.tags.map((t) => t.tag),
    }))
  } catch {
    return []
  }
}

// Posts Section Component
async function PostsSection() {
  const posts = await getPosts()

  if (posts.length === 0) {
    return (
      <div className="text-center py-20">
        <h3 className="text-xl font-semibold text-slate-700 dark:text-slate-300 mb-4">
          Chưa có bài viết nào
        </h3>
        <p className="text-slate-500 dark:text-slate-400">
          Các bài viết mới sẽ sớm được cập nhật
        </p>
      </div>
    )
  }

  return <PostList posts={posts} showFeatured={posts.length > 3} columns={3} />
}

// Sidebar Component
async function Sidebar() {
  const [categories, tags, popularPosts] = await Promise.all([
    getCategories(),
    getPopularTags(),
    getPopularPosts(),
  ])

  return (
    <aside className="space-y-8">
      {/* Categories */}
      <div className="glass-card">
        <h3 className="text-lg font-serif font-semibold text-slate-900 dark:text-white mb-4">
          Danh mục
        </h3>
        <CategoryList categories={categories} />
      </div>

      {/* Popular Posts */}
      {popularPosts.length > 0 && (
        <div className="glass-card">
          <h3 className="text-lg font-serif font-semibold text-slate-900 dark:text-white mb-4">
            Bài viết phổ biến
          </h3>
          <PostList posts={popularPosts.slice(0, 4)} variant="compact" />
        </div>
      )}

      {/* Tags */}
      {tags.length > 0 && (
        <div className="glass-card">
          <h3 className="text-lg font-serif font-semibold text-slate-900 dark:text-white mb-4">
            Tags phổ biến
          </h3>
          <TagCloud tags={tags} maxTags={15} />
        </div>
      )}

      {/* Newsletter CTA */}
      <div className="glass-card bg-gradient-to-br from-blue-500/10 to-purple-500/10 dark:from-blue-500/20 dark:to-purple-500/20">
        <h3 className="text-lg font-serif font-semibold text-slate-900 dark:text-white mb-2">
          Đăng ký nhận bài viết mới
        </h3>
        <p className="text-sm text-slate-600 dark:text-slate-400 mb-4">
          Nhận thông báo khi có bài viết mới qua email
        </p>
        <Link href="/subscribe">
          <Button type="primary" block className="!rounded-xl cursor-pointer">
            Đăng ký ngay
          </Button>
        </Link>
      </div>
    </aside>
  )
}

export default function HomePage() {
  return (
    <div className="container-blog py-8">
      {/* Hero Section */}
      <section className="text-center py-12 md:py-16 mb-8">
        <h1 className="text-4xl md:text-5xl lg:text-6xl font-serif font-bold mb-6 animate-fade-in">
          <span className="gradient-text">Chào mừng đến với Blog</span>
        </h1>
        <p className="text-lg md:text-xl text-slate-600 dark:text-slate-400 max-w-2xl mx-auto mb-8 animate-slide-up">
          Khám phá những bài viết về công nghệ, lập trình, cuộc sống và nhiều chủ đề thú vị khác
        </p>
        <div className="flex items-center justify-center gap-4 animate-slide-up" style={{ animationDelay: '100ms' }}>
          <Link href="/posts">
            <Button type="primary" size="large" className="!rounded-xl !h-12 !px-8 cursor-pointer">
              Khám phá bài viết
              <ArrowRightOutlined className="ml-2" />
            </Button>
          </Link>
          <Link href="/about">
            <Button size="large" className="!rounded-xl !h-12 !px-8 cursor-pointer">
              Về tôi
            </Button>
          </Link>
        </div>
      </section>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Posts */}
        <section className="lg:col-span-8 xl:col-span-9">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-serif font-bold text-slate-900 dark:text-white">
              Bài viết mới nhất
            </h2>
            <Link
              href="/posts"
              className="flex items-center gap-1 text-sm font-medium text-blue-600 dark:text-blue-400 hover:underline cursor-pointer"
            >
              Xem tất cả
              <ArrowRightOutlined />
            </Link>
          </div>

          <Suspense fallback={<PostListSkeleton count={6} />}>
            <PostsSection />
          </Suspense>
        </section>

        {/* Sidebar */}
        <div className="lg:col-span-4 xl:col-span-3">
          <Suspense fallback={<SidebarSkeleton />}>
            <Sidebar />
          </Suspense>
        </div>
      </div>
    </div>
  )
}
