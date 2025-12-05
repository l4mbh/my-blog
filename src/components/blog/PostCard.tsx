'use client'

// PostCard Component
// Card hiển thị bài viết với thumbnail, meta info, tags

import React from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { Avatar, Tag } from 'antd'
import {
  ClockCircleOutlined,
  EyeOutlined,
  HeartOutlined,
  MessageOutlined,
  CalendarOutlined,
  UserOutlined,
} from '@ant-design/icons'
import { format } from 'date-fns'
import { vi } from 'date-fns/locale'
import { PostCardData } from '@/types'

interface PostCardProps {
  post: PostCardData
  variant?: 'default' | 'featured' | 'compact'
}

export default function PostCard({ post, variant = 'default' }: PostCardProps) {
  const formattedDate = post.publishedAt
    ? format(new Date(post.publishedAt), 'dd MMM, yyyy', { locale: vi })
    : 'Chưa xuất bản'

  // Featured variant - Large horizontal card
  if (variant === 'featured') {
    return (
      <article className="group relative overflow-hidden rounded-2xl bg-white dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700/50 shadow-sm hover:shadow-xl transition-all duration-300 cursor-pointer">
        <Link href={`/posts/${post.slug}`} className="flex flex-col lg:flex-row">
          {/* Image */}
          <div className="relative w-full lg:w-1/2 aspect-[16/9] lg:aspect-auto lg:min-h-[400px] overflow-hidden">
            {post.coverImage ? (
              <Image
                src={post.coverImage}
                alt={post.title}
                fill
                className="object-cover group-hover:scale-105 transition-transform duration-500"
              />
            ) : (
              <div className="absolute inset-0 bg-gradient-to-br from-blue-500 to-purple-600" />
            )}
            {/* Category Badge */}
            {post.category && (
              <div className="absolute top-4 left-4">
                <Tag
                  color={post.category.color || 'blue'}
                  className="!px-3 !py-1 !text-sm !font-medium !rounded-lg !border-0"
                >
                  {post.category.name}
                </Tag>
              </div>
            )}
          </div>

          {/* Content */}
          <div className="flex-1 p-6 lg:p-8 flex flex-col justify-center">
            <div className="space-y-4">
              {/* Tags */}
              <div className="flex flex-wrap gap-2">
                {post.tags.slice(0, 3).map((tag) => (
                  <span
                    key={tag.slug}
                    className="text-xs font-medium text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-900/30 px-2.5 py-1 rounded-md"
                  >
                    #{tag.name}
                  </span>
                ))}
              </div>

              {/* Title */}
              <h2 className="text-2xl lg:text-3xl font-serif font-bold text-slate-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors line-clamp-2">
                {post.title}
              </h2>

              {/* Excerpt */}
              <p className="text-slate-600 dark:text-slate-300 line-clamp-3 text-base">
                {post.excerpt}
              </p>

              {/* Meta Info */}
              <div className="flex items-center gap-4 pt-4 border-t border-slate-100 dark:border-slate-700">
                {/* Author */}
                <div className="flex items-center gap-2">
                  <Avatar
                    src={post.author.image}
                    icon={!post.author.image && <UserOutlined />}
                    size={36}
                  />
                  <span className="text-sm font-medium text-slate-700 dark:text-slate-200">
                    {post.author.name || 'Anonymous'}
                  </span>
                </div>

                {/* Date & Reading Time */}
                <div className="flex items-center gap-4 text-sm text-slate-500 dark:text-slate-400">
                  <span className="flex items-center gap-1">
                    <CalendarOutlined />
                    {formattedDate}
                  </span>
                  {post.readingTime && (
                    <span className="flex items-center gap-1">
                      <ClockCircleOutlined />
                      {post.readingTime} phút đọc
                    </span>
                  )}
                </div>
              </div>

              {/* Stats */}
              <div className="flex items-center gap-4 text-sm text-slate-500 dark:text-slate-400">
                <span className="flex items-center gap-1">
                  <EyeOutlined />
                  {post.viewCount.toLocaleString()}
                </span>
                <span className="flex items-center gap-1">
                  <HeartOutlined />
                  {post._count.likes}
                </span>
                <span className="flex items-center gap-1">
                  <MessageOutlined />
                  {post._count.comments}
                </span>
              </div>
            </div>
          </div>
        </Link>
      </article>
    )
  }

  // Compact variant - Horizontal small card
  if (variant === 'compact') {
    return (
      <article className="group flex gap-4 p-4 rounded-xl bg-white dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700/50 hover:shadow-md transition-all duration-300 cursor-pointer">
        <Link href={`/posts/${post.slug}`} className="flex gap-4 w-full">
          {/* Thumbnail */}
          <div className="relative w-20 h-20 flex-shrink-0 rounded-lg overflow-hidden">
            {post.coverImage ? (
              <Image
                src={post.coverImage}
                alt={post.title}
                fill
                className="object-cover"
              />
            ) : (
              <div className="absolute inset-0 bg-gradient-to-br from-blue-500 to-purple-600" />
            )}
          </div>

          {/* Content */}
          <div className="flex-1 min-w-0">
            <h3 className="font-medium text-slate-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors line-clamp-2 text-sm">
              {post.title}
            </h3>
            <div className="flex items-center gap-3 mt-2 text-xs text-slate-500 dark:text-slate-400">
              <span>{formattedDate}</span>
              <span className="flex items-center gap-1">
                <EyeOutlined />
                {post.viewCount}
              </span>
            </div>
          </div>
        </Link>
      </article>
    )
  }

  // Default variant - Standard card
  return (
    <article className="group overflow-hidden rounded-2xl bg-white dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700/50 shadow-sm hover:shadow-xl transition-all duration-300 cursor-pointer">
      <Link href={`/posts/${post.slug}`}>
        {/* Image */}
        <div className="relative aspect-[16/10] overflow-hidden">
          {post.coverImage ? (
            <Image
              src={post.coverImage}
              alt={post.title}
              fill
              className="object-cover group-hover:scale-105 transition-transform duration-500"
            />
          ) : (
            <div className="absolute inset-0 bg-gradient-to-br from-blue-500 via-purple-500 to-pink-500" />
          )}

          {/* Category Badge */}
          {post.category && (
            <div className="absolute top-4 left-4">
              <Tag
                color={post.category.color || 'blue'}
                className="!px-3 !py-1 !text-sm !font-medium !rounded-lg !border-0"
              >
                {post.category.name}
              </Tag>
            </div>
          )}

          {/* Reading Time Badge */}
          {post.readingTime && (
            <div className="absolute top-4 right-4">
              <span className="flex items-center gap-1 px-2.5 py-1 bg-black/50 backdrop-blur-sm text-white text-xs rounded-lg">
                <ClockCircleOutlined />
                {post.readingTime} phút
              </span>
            </div>
          )}
        </div>

        {/* Content */}
        <div className="p-5">
          {/* Tags */}
          <div className="flex flex-wrap gap-2 mb-3">
            {post.tags.slice(0, 2).map((tag) => (
              <span
                key={tag.slug}
                className="text-xs font-medium text-blue-600 dark:text-blue-400"
              >
                #{tag.name}
              </span>
            ))}
          </div>

          {/* Title */}
          <h2 className="text-lg font-serif font-bold text-slate-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors line-clamp-2 mb-2">
            {post.title}
          </h2>

          {/* Excerpt */}
          <p className="text-slate-600 dark:text-slate-400 text-sm line-clamp-2 mb-4">
            {post.excerpt}
          </p>

          {/* Footer */}
          <div className="flex items-center justify-between pt-4 border-t border-slate-100 dark:border-slate-700">
            {/* Author */}
            <div className="flex items-center gap-2">
              <Avatar
                src={post.author.image}
                icon={!post.author.image && <UserOutlined />}
                size={28}
              />
              <div className="text-xs">
                <p className="font-medium text-slate-700 dark:text-slate-200">
                  {post.author.name || 'Anonymous'}
                </p>
                <p className="text-slate-500 dark:text-slate-400">{formattedDate}</p>
              </div>
            </div>

            {/* Stats */}
            <div className="flex items-center gap-3 text-xs text-slate-500 dark:text-slate-400">
              <span className="flex items-center gap-1">
                <EyeOutlined />
                {post.viewCount}
              </span>
              <span className="flex items-center gap-1">
                <HeartOutlined />
                {post._count.likes}
              </span>
            </div>
          </div>
        </div>
      </Link>
    </article>
  )
}

