'use client'

// TagCloud Component
// Hiển thị các tags phổ biến với kích thước dựa theo số lượng bài

import React from 'react'
import Link from 'next/link'

interface TagItem {
  id: string
  name: string
  slug: string
  color: string | null
  _count?: {
    posts: number
  }
}

interface TagCloudProps {
  tags: TagItem[]
  maxTags?: number
}

export default function TagCloud({ tags, maxTags = 20 }: TagCloudProps) {
  const displayTags = tags.slice(0, maxTags)

  // Calculate font size based on post count
  const maxCount = Math.max(...displayTags.map((t) => t._count?.posts || 1))
  const minCount = Math.min(...displayTags.map((t) => t._count?.posts || 1))

  const getFontSize = (count: number): string => {
    if (maxCount === minCount) return 'text-sm'
    const ratio = (count - minCount) / (maxCount - minCount)
    if (ratio > 0.8) return 'text-lg font-semibold'
    if (ratio > 0.5) return 'text-base font-medium'
    return 'text-sm'
  }

  return (
    <div className="flex flex-wrap gap-2">
      {displayTags.map((tag) => (
        <Link
          key={tag.id}
          href={`/tags/${tag.slug}`}
          className={`
            px-3 py-1.5 rounded-lg
            bg-slate-100 dark:bg-slate-800
            text-slate-700 dark:text-slate-300
            hover:bg-blue-50 dark:hover:bg-blue-900/30
            hover:text-blue-600 dark:hover:text-blue-400
            transition-colors duration-200
            cursor-pointer
            ${getFontSize(tag._count?.posts || 1)}
          `}
        >
          #{tag.name}
        </Link>
      ))}
    </div>
  )
}

