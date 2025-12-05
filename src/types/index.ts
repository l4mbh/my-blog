// Centralized Type Definitions
// Types dùng chung trong toàn bộ ứng dụng

import { Post, User, Category, Tag, Comment } from '@prisma/client'

// Post với relations
export interface PostWithRelations extends Post {
  author: Pick<User, 'id' | 'name' | 'image'>
  category: Category | null
  tags: Array<{
    tag: Tag
  }>
  _count?: {
    comments: number
    likes: number
  }
}

// Post card display
export interface PostCardData {
  id: string
  title: string
  slug: string
  excerpt: string | null
  coverImage: string | null
  publishedAt: Date | null
  readingTime: number | null
  author: {
    name: string | null
    image: string | null
  }
  category: {
    name: string
    slug: string
    color: string | null
  } | null
  tags: Array<{
    name: string
    slug: string
    color: string | null
  }>
  viewCount: number
  _count: {
    comments: number
    likes: number
  }
}

// API Response types
export interface ApiResponse<T> {
  success: boolean
  data?: T
  error?: string
  message?: string
}

export interface PaginatedResponse<T> {
  data: T[]
  pagination: {
    page: number
    limit: number
    total: number
    totalPages: number
    hasNext: boolean
    hasPrev: boolean
  }
}

// Filter và Sort options
export interface PostFilters {
  category?: string
  tag?: string
  author?: string
  status?: 'DRAFT' | 'PUBLISHED' | 'ARCHIVED'
  featured?: boolean
  search?: string
}

export interface SortOption {
  field: 'publishedAt' | 'viewCount' | 'title' | 'createdAt'
  order: 'asc' | 'desc'
}

// Comment với relations
export interface CommentWithUser extends Comment {
  user: Pick<User, 'id' | 'name' | 'image'>
  replies?: CommentWithUser[]
}

// Dashboard Statistics
export interface DashboardStats {
  totalPosts: number
  publishedPosts: number
  draftPosts: number
  totalViews: number
  totalComments: number
  totalLikes: number
  totalUsers: number
  totalSubscribers: number
}

export interface ViewStats {
  date: string
  views: number
}

export interface PopularPost {
  id: string
  title: string
  slug: string
  viewCount: number
  publishedAt: Date | null
}

// Theme types
export type ThemeMode = 'light' | 'dark' | 'system'

// Navigation types
export interface NavItem {
  label: string
  href: string
  icon?: React.ReactNode
  children?: NavItem[]
}

