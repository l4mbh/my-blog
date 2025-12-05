// Categories Page
// Trang hiển thị tất cả danh mục

import Link from 'next/link'
import { Tag } from 'antd'
import { FolderOutlined } from '@ant-design/icons'
import { prisma } from '@/lib/db'

export const metadata = {
  title: 'Danh mục',
  description: 'Khám phá tất cả danh mục bài viết',
}

// Fetch all categories
async function getCategories() {
  return prisma.category.findMany({
    include: {
      _count: {
        select: { posts: true },
      },
    },
    orderBy: { sortOrder: 'asc' },
  })
}

export default async function CategoriesPage() {
  const categories = await getCategories()

  return (
    <div className="container-blog py-8">
      {/* Header */}
      <header className="text-center mb-12">
        <h1 className="text-3xl md:text-4xl font-serif font-bold text-slate-900 dark:text-white mb-4">
          Danh mục
        </h1>
        <p className="text-slate-600 dark:text-slate-400 max-w-2xl mx-auto">
          Khám phá các chủ đề và danh mục bài viết
        </p>
      </header>

      {/* Categories Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {categories.map((category) => (
          <Link
            key={category.id}
            href={`/categories/${category.slug}`}
            className="group block p-6 rounded-2xl bg-white dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700/50 hover:shadow-xl transition-all duration-300 cursor-pointer"
          >
            <div className="flex items-start justify-between mb-4">
              <div
                className="w-12 h-12 rounded-xl flex items-center justify-center text-xl"
                style={{
                  backgroundColor: `${category.color || '#3B82F6'}20`,
                  color: category.color || '#3B82F6',
                }}
              >
                {category.icon || <FolderOutlined />}
              </div>
              <Tag
                color={category.color || 'blue'}
                className="!px-3 !py-1 !text-sm !rounded-lg !border-0"
              >
                {category._count.posts} bài
              </Tag>
            </div>

            <h2 className="text-xl font-serif font-semibold text-slate-900 dark:text-white mb-2 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
              {category.name}
            </h2>

            {category.description && (
              <p className="text-slate-600 dark:text-slate-400 text-sm line-clamp-2">
                {category.description}
              </p>
            )}
          </Link>
        ))}
      </div>

      {categories.length === 0 && (
        <div className="text-center py-20">
          <p className="text-slate-500 dark:text-slate-400">
            Chưa có danh mục nào
          </p>
        </div>
      )}
    </div>
  )
}

