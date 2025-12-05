// Tags Page
// Trang hiển thị tất cả tags

import Link from 'next/link'
import { TagsOutlined } from '@ant-design/icons'
import { prisma } from '@/lib/db'

export const metadata = {
  title: 'Tags',
  description: 'Khám phá tất cả tags bài viết',
}

// Fetch all tags
async function getTags() {
  return prisma.tag.findMany({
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
  })
}

export default async function TagsPage() {
  const tags = await getTags()

  // Calculate font size based on post count
  const maxCount = Math.max(...tags.map((t) => t._count.posts), 1)
  const minCount = Math.min(...tags.map((t) => t._count.posts), 1)

  const getSize = (count: number) => {
    if (maxCount === minCount) return 'text-base'
    const ratio = (count - minCount) / (maxCount - minCount)
    if (ratio > 0.8) return 'text-2xl font-bold'
    if (ratio > 0.6) return 'text-xl font-semibold'
    if (ratio > 0.4) return 'text-lg font-medium'
    if (ratio > 0.2) return 'text-base'
    return 'text-sm'
  }

  return (
    <div className="container-blog py-8">
      {/* Header */}
      <header className="text-center mb-12">
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 mb-4">
          <TagsOutlined className="text-2xl" />
        </div>
        <h1 className="text-3xl md:text-4xl font-serif font-bold text-slate-900 dark:text-white mb-4">
          Tags
        </h1>
        <p className="text-slate-600 dark:text-slate-400 max-w-2xl mx-auto">
          Tìm kiếm bài viết theo các tags phổ biến
        </p>
      </header>

      {/* Tags Cloud */}
      <div className="max-w-4xl mx-auto">
        <div className="flex flex-wrap items-center justify-center gap-4">
          {tags.map((tag) => (
            <Link
              key={tag.id}
              href={`/tags/${tag.slug}`}
              className={`
                px-4 py-2 rounded-xl
                bg-slate-100 dark:bg-slate-800
                text-slate-700 dark:text-slate-300
                hover:bg-blue-50 dark:hover:bg-blue-900/30
                hover:text-blue-600 dark:hover:text-blue-400
                transition-all duration-200
                cursor-pointer
                ${getSize(tag._count.posts)}
              `}
            >
              #{tag.name}
              <span className="ml-2 text-xs text-slate-500 dark:text-slate-500 font-normal">
                ({tag._count.posts})
              </span>
            </Link>
          ))}
        </div>
      </div>

      {tags.length === 0 && (
        <div className="text-center py-20">
          <p className="text-slate-500 dark:text-slate-400">
            Chưa có tag nào
          </p>
        </div>
      )}
    </div>
  )
}

