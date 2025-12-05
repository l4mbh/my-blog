'use client'

// Pagination Component
// Phân trang với URL-based navigation

import React from 'react'
import Link from 'next/link'
import { LeftOutlined, RightOutlined } from '@ant-design/icons'

interface PaginationProps {
  current: number
  total: number
  pageSize: number
  basePath: string
  searchParams?: Record<string, string | undefined>
}

export default function PaginationComponent({
  current,
  total,
  pageSize,
  basePath,
  searchParams = {},
}: PaginationProps) {
  const totalPages = Math.ceil(total / pageSize)

  if (totalPages <= 1) return null

  // Build URL with search params
  const buildUrl = (page: number) => {
    const params = new URLSearchParams()
    params.set('page', page.toString())

    Object.entries(searchParams).forEach(([key, value]) => {
      if (value) params.set(key, value)
    })

    return `${basePath}?${params.toString()}`
  }

  // Generate page numbers to show
  const getPageNumbers = () => {
    const pages: (number | 'ellipsis')[] = []
    const showPages = 5

    if (totalPages <= showPages + 2) {
      // Show all pages
      for (let i = 1; i <= totalPages; i++) {
        pages.push(i)
      }
    } else {
      // Always show first page
      pages.push(1)

      if (current > 3) {
        pages.push('ellipsis')
      }

      // Show pages around current
      const start = Math.max(2, current - 1)
      const end = Math.min(totalPages - 1, current + 1)

      for (let i = start; i <= end; i++) {
        pages.push(i)
      }

      if (current < totalPages - 2) {
        pages.push('ellipsis')
      }

      // Always show last page
      pages.push(totalPages)
    }

    return pages
  }

  const pageNumbers = getPageNumbers()

  return (
    <nav className="flex items-center gap-1" aria-label="Pagination">
      {/* Previous Button */}
      {current > 1 ? (
        <Link
          href={buildUrl(current - 1)}
          className="flex items-center justify-center w-10 h-10 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors cursor-pointer"
          aria-label="Previous page"
        >
          <LeftOutlined className="text-sm" />
        </Link>
      ) : (
        <span className="flex items-center justify-center w-10 h-10 rounded-lg bg-slate-100 dark:bg-slate-800/50 text-slate-400 cursor-not-allowed">
          <LeftOutlined className="text-sm" />
        </span>
      )}

      {/* Page Numbers */}
      {pageNumbers.map((page, index) => {
        if (page === 'ellipsis') {
          return (
            <span
              key={`ellipsis-${index}`}
              className="flex items-center justify-center w-10 h-10 text-slate-400"
            >
              ...
            </span>
          )
        }

        const isActive = page === current

        return isActive ? (
          <span
            key={page}
            className="flex items-center justify-center w-10 h-10 rounded-lg bg-blue-600 text-white font-medium"
            aria-current="page"
          >
            {page}
          </span>
        ) : (
          <Link
            key={page}
            href={buildUrl(page)}
            className="flex items-center justify-center w-10 h-10 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors cursor-pointer"
          >
            {page}
          </Link>
        )
      })}

      {/* Next Button */}
      {current < totalPages ? (
        <Link
          href={buildUrl(current + 1)}
          className="flex items-center justify-center w-10 h-10 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors cursor-pointer"
          aria-label="Next page"
        >
          <RightOutlined className="text-sm" />
        </Link>
      ) : (
        <span className="flex items-center justify-center w-10 h-10 rounded-lg bg-slate-100 dark:bg-slate-800/50 text-slate-400 cursor-not-allowed">
          <RightOutlined className="text-sm" />
        </span>
      )}
    </nav>
  )
}

