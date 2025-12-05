'use client'

// PostList Component
// Grid hiển thị danh sách bài viết với các variants

import React from 'react'
import { Empty, Spin } from 'antd'
import PostCard from './PostCard'
import { PostCardData } from '@/types'

interface PostListProps {
  posts: PostCardData[]
  loading?: boolean
  variant?: 'grid' | 'list' | 'compact'
  columns?: 1 | 2 | 3 | 4
  showFeatured?: boolean
}

export default function PostList({
  posts,
  loading = false,
  variant = 'grid',
  columns = 3,
  showFeatured = false,
}: PostListProps) {
  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Spin size="large" />
      </div>
    )
  }

  if (!posts.length) {
    return (
      <div className="py-20">
        <Empty
          description="Chưa có bài viết nào"
          className="!text-slate-500"
        />
      </div>
    )
  }

  // Get column classes based on columns prop
  const getGridCols = () => {
    switch (columns) {
      case 1:
        return 'grid-cols-1'
      case 2:
        return 'grid-cols-1 md:grid-cols-2'
      case 3:
        return 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3'
      case 4:
        return 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4'
      default:
        return 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3'
    }
  }

  // Show first post as featured
  if (showFeatured && posts.length > 0) {
    const [featuredPost, ...restPosts] = posts

    return (
      <div className="space-y-8">
        {/* Featured Post */}
        <PostCard post={featuredPost} variant="featured" />

        {/* Rest of posts in grid */}
        {restPosts.length > 0 && (
          <div className={`grid ${getGridCols()} gap-6`}>
            {restPosts.map((post) => (
              <PostCard key={post.id} post={post} variant="default" />
            ))}
          </div>
        )}
      </div>
    )
  }

  // List variant - Compact horizontal cards
  if (variant === 'list') {
    return (
      <div className="space-y-4">
        {posts.map((post) => (
          <PostCard key={post.id} post={post} variant="compact" />
        ))}
      </div>
    )
  }

  // Compact variant - Small cards in grid
  if (variant === 'compact') {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {posts.map((post) => (
          <PostCard key={post.id} post={post} variant="compact" />
        ))}
      </div>
    )
  }

  // Default grid variant
  return (
    <div className={`grid ${getGridCols()} gap-6`}>
      {posts.map((post) => (
        <PostCard key={post.id} post={post} variant="default" />
      ))}
    </div>
  )
}

