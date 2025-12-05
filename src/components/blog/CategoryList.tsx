'use client'

// CategoryList Component
// Danh sách categories dạng horizontal scrollable

import React from 'react'
import Link from 'next/link'
import { Tag } from 'antd'

interface Category {
  id: string
  name: string
  slug: string
  color: string | null
  _count?: {
    posts: number
  }
}

interface CategoryListProps {
  categories: Category[]
  activeSlug?: string
  showCount?: boolean
}

export default function CategoryList({
  categories,
  activeSlug,
  showCount = true,
}: CategoryListProps) {
  return (
    <div className="flex flex-wrap gap-2">
      {/* All button */}
      <Link href="/posts">
        <Tag
          className={`!px-4 !py-1.5 !text-sm !font-medium !rounded-xl !border cursor-pointer transition-all duration-200 ${
            !activeSlug
              ? '!bg-blue-600 !text-white !border-blue-600'
              : '!bg-white dark:!bg-slate-800 !text-slate-700 dark:!text-slate-300 !border-slate-200 dark:!border-slate-700 hover:!border-blue-500'
          }`}
        >
          Tất cả
        </Tag>
      </Link>

      {/* Category tags */}
      {categories.map((category) => (
        <Link key={category.id} href={`/categories/${category.slug}`}>
          <Tag
            color={activeSlug === category.slug ? (category.color || 'blue') : undefined}
            className={`!px-4 !py-1.5 !text-sm !font-medium !rounded-xl !border cursor-pointer transition-all duration-200 ${
              activeSlug === category.slug
                ? '!border-transparent'
                : '!bg-white dark:!bg-slate-800 !text-slate-700 dark:!text-slate-300 !border-slate-200 dark:!border-slate-700 hover:!border-blue-500'
            }`}
          >
            {category.name}
            {showCount && category._count && (
              <span className="ml-1.5 opacity-60">({category._count.posts})</span>
            )}
          </Tag>
        </Link>
      ))}
    </div>
  )
}

