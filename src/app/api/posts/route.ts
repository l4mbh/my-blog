// Posts API Route
// CRUD operations cho bài viết

import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db'
import { auth } from '@/lib/auth'
import { PostFilters } from '@/types'

// GET - Lấy danh sách bài viết
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)

    // Parse query params
    const page = parseInt(searchParams.get('page') || '1')
    const limit = parseInt(searchParams.get('limit') || '10')
    const category = searchParams.get('category')
    const tag = searchParams.get('tag')
    const author = searchParams.get('author')
    const status = searchParams.get('status') as PostFilters['status']
    const featured = searchParams.get('featured') === 'true'
    const search = searchParams.get('search')
    const sort = searchParams.get('sort') || 'publishedAt'
    const order = searchParams.get('order') || 'desc'

    // Build where clause
    const where: {
      status?: 'DRAFT' | 'PUBLISHED' | 'ARCHIVED'
      featured?: boolean
      category?: { slug: string }
      authorId?: string
      tags?: { some: { tag: { slug: string } } }
      OR?: Array<{ title?: { contains: string; mode: 'insensitive' } } | { excerpt?: { contains: string; mode: 'insensitive' } }>
    } = {}

    // Public API only shows published posts by default
    const session = await auth()
    if (!session?.user || session.user.role === 'USER') {
      where.status = 'PUBLISHED'
    } else if (status) {
      where.status = status
    }

    if (featured) where.featured = true
    if (category) where.category = { slug: category }
    if (author) where.authorId = author
    if (tag) where.tags = { some: { tag: { slug: tag } } }

    if (search) {
      where.OR = [
        { title: { contains: search, mode: 'insensitive' } },
        { excerpt: { contains: search, mode: 'insensitive' } },
      ]
    }

    // Count total
    const total = await prisma.post.count({ where })

    // Fetch posts
    const posts = await prisma.post.findMany({
      where,
      select: {
        id: true,
        title: true,
        slug: true,
        excerpt: true,
        coverImage: true,
        publishedAt: true,
        readingTime: true,
        viewCount: true,
        status: true,
        featured: true,
        author: {
          select: {
            id: true,
            name: true,
            image: true,
          },
        },
        category: {
          select: {
            id: true,
            name: true,
            slug: true,
            color: true,
          },
        },
        tags: {
          select: {
            tag: {
              select: {
                id: true,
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
        [sort]: order,
      },
      skip: (page - 1) * limit,
      take: limit,
    })

    return NextResponse.json({
      success: true,
      data: posts.map((post) => ({
        ...post,
        tags: post.tags.map((t) => t.tag),
      })),
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
        hasNext: page * limit < total,
        hasPrev: page > 1,
      },
    })
  } catch (error) {
    console.error('Get posts error:', error)
    return NextResponse.json(
      { success: false, error: 'Không thể lấy danh sách bài viết' },
      { status: 500 }
    )
  }
}

// POST - Tạo bài viết mới
export async function POST(request: NextRequest) {
  try {
    const session = await auth()

    if (!session?.user) {
      return NextResponse.json(
        { success: false, error: 'Bạn cần đăng nhập' },
        { status: 401 }
      )
    }

    if (session.user.role === 'USER') {
      return NextResponse.json(
        { success: false, error: 'Bạn không có quyền tạo bài viết' },
        { status: 403 }
      )
    }

    const body = await request.json()
    const {
      title,
      slug,
      excerpt,
      content,
      coverImage,
      categoryId,
      tagIds,
      status = 'DRAFT',
      featured = false,
      metaTitle,
      metaDescription,
      metaKeywords,
    } = body

    // Validate required fields
    if (!title || !slug) {
      return NextResponse.json(
        { success: false, error: 'Tiêu đề và slug là bắt buộc' },
        { status: 400 }
      )
    }

    // Check slug exists
    const existingPost = await prisma.post.findUnique({
      where: { slug },
    })

    if (existingPost) {
      return NextResponse.json(
        { success: false, error: 'Slug đã tồn tại' },
        { status: 400 }
      )
    }

    // Calculate reading time (rough estimate: 200 words per minute)
    const wordCount = content ? content.split(/\s+/).length : 0
    const readingTime = Math.ceil(wordCount / 200)

    // Create post
    const post = await prisma.post.create({
      data: {
        title,
        slug,
        excerpt,
        content,
        coverImage,
        categoryId,
        status,
        featured,
        readingTime,
        metaTitle,
        metaDescription,
        metaKeywords,
        authorId: session.user.id,
        publishedAt: status === 'PUBLISHED' ? new Date() : null,
        tags: tagIds?.length
          ? {
              create: tagIds.map((tagId: string) => ({
                tag: { connect: { id: tagId } },
              })),
            }
          : undefined,
      },
      include: {
        author: {
          select: { id: true, name: true, image: true },
        },
        category: true,
        tags: {
          include: { tag: true },
        },
      },
    })

    return NextResponse.json(
      {
        success: true,
        message: 'Tạo bài viết thành công',
        data: post,
      },
      { status: 201 }
    )
  } catch (error) {
    console.error('Create post error:', error)
    return NextResponse.json(
      { success: false, error: 'Không thể tạo bài viết' },
      { status: 500 }
    )
  }
}

