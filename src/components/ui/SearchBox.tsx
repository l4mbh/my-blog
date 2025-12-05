'use client'

// SearchBox Component
// Tìm kiếm bài viết với autocomplete

import React, { useState, useRef, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Input, Modal, List, Empty, Spin } from 'antd'
import { SearchOutlined, FileTextOutlined } from '@ant-design/icons'

interface SearchResult {
  id: string
  title: string
  slug: string
  excerpt: string | null
}

interface SearchBoxProps {
  placeholder?: string
}

export default function SearchBox({ placeholder = 'Tìm kiếm bài viết...' }: SearchBoxProps) {
  const router = useRouter()
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [results, setResults] = useState<SearchResult[]>([])
  const [loading, setLoading] = useState(false)
  const debounceRef = useRef<NodeJS.Timeout | null>(null)

  // Debounced search function
  const searchPosts = async (searchQuery: string) => {
    if (!searchQuery.trim()) {
      setResults([])
      setLoading(false)
      return
    }

    try {
      const res = await fetch(`/api/posts/search?q=${encodeURIComponent(searchQuery)}`)
      const data = await res.json()
      setResults(data.data || [])
    } catch (error) {
      console.error('Search error:', error)
      setResults([])
    } finally {
      setLoading(false)
    }
  }

  // Handle search input change with debounce
  const handleSearch = (value: string) => {
    setQuery(value)
    setLoading(true)

    // Clear previous timeout
    if (debounceRef.current) {
      clearTimeout(debounceRef.current)
    }

    // Set new timeout
    debounceRef.current = setTimeout(() => {
      searchPosts(value)
    }, 300)
  }

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (debounceRef.current) {
        clearTimeout(debounceRef.current)
      }
    }
  }, [])

  const handleSelect = (slug: string) => {
    setOpen(false)
    setQuery('')
    setResults([])
    router.push(`/posts/${slug}`)
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (query.trim()) {
      setOpen(false)
      router.push(`/posts?search=${encodeURIComponent(query)}`)
    }
  }

  return (
    <>
      {/* Trigger Button */}
      <button
        onClick={() => setOpen(true)}
        className="flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors w-full max-w-xs cursor-pointer"
      >
        <SearchOutlined />
        <span className="text-sm">{placeholder}</span>
        <kbd className="ml-auto hidden sm:inline-flex items-center gap-1 px-2 py-0.5 text-xs bg-white dark:bg-slate-700 rounded border border-slate-200 dark:border-slate-600">
          ⌘K
        </kbd>
      </button>

      {/* Search Modal */}
      <Modal
        open={open}
        onCancel={() => setOpen(false)}
        footer={null}
        width={600}
        closable={false}
        className="search-modal"
        styles={{
          body: { padding: 0 },
        }}
      >
        <form onSubmit={handleSubmit}>
          <Input
            autoFocus
            size="large"
            prefix={<SearchOutlined className="text-slate-400" />}
            placeholder={placeholder}
            value={query}
            onChange={(e) => handleSearch(e.target.value)}
            className="!border-0 !shadow-none !text-lg"
            suffix={
              loading ? (
                <Spin size="small" />
              ) : (
                <kbd className="text-xs text-slate-400 bg-slate-100 dark:bg-slate-700 px-2 py-1 rounded">
                  ESC
                </kbd>
              )
            }
          />
        </form>

        {/* Results */}
        <div className="border-t border-slate-200 dark:border-slate-700 max-h-96 overflow-y-auto">
          {results.length > 0 ? (
            <List
              dataSource={results}
              renderItem={(item) => (
                <List.Item
                  className="!px-4 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer transition-colors"
                  onClick={() => handleSelect(item.slug)}
                >
                  <List.Item.Meta
                    avatar={
                      <div className="w-10 h-10 rounded-lg bg-blue-50 dark:bg-blue-900/30 flex items-center justify-center">
                        <FileTextOutlined className="text-blue-600 dark:text-blue-400" />
                      </div>
                    }
                    title={
                      <span className="text-slate-900 dark:text-white font-medium">
                        {item.title}
                      </span>
                    }
                    description={
                      <span className="text-slate-500 dark:text-slate-400 text-sm line-clamp-1">
                        {item.excerpt}
                      </span>
                    }
                  />
                </List.Item>
              )}
            />
          ) : query && !loading ? (
            <div className="py-12">
              <Empty description="Không tìm thấy kết quả" />
            </div>
          ) : null}
        </div>

        {/* Hints */}
        <div className="border-t border-slate-200 dark:border-slate-700 px-4 py-3 flex items-center gap-4 text-xs text-slate-500">
          <span className="flex items-center gap-1">
            <kbd className="px-1.5 py-0.5 bg-slate-100 dark:bg-slate-700 rounded">↵</kbd>
            để chọn
          </span>
          <span className="flex items-center gap-1">
            <kbd className="px-1.5 py-0.5 bg-slate-100 dark:bg-slate-700 rounded">↑↓</kbd>
            để di chuyển
          </span>
          <span className="flex items-center gap-1">
            <kbd className="px-1.5 py-0.5 bg-slate-100 dark:bg-slate-700 rounded">ESC</kbd>
            để đóng
          </span>
        </div>
      </Modal>
    </>
  )
}
