// Single Post API Route
// GET, PUT, DELETE cho một bài viết

import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db'
import { auth } from '@/lib/auth'

interface RouteParams {
  params: Promise<{ slug: string }>
}

// GET - Lấy chi tiết bài viết
export async function GET(
  request: NextRequest,
  { params }: RouteParams
) {
  try {
    const { slug } = await params
    const incrementView = request.nextUrl.searchParams.get('view') === 'true'

    const post = await prisma.post.findUnique({
      where: { slug },
      include: {
        author: {
          select: {
            id: true,
            name: true,
            image: true,
            bio: true,
          },
        },
        category: true,
        tags: {
          include: { tag: true },
        },
        _count: {
          select: {
            comments: true,
            likes: true,
          },
        },
      },
    })

    if (!post) {
      return NextResponse.json(
        { success: false, error: 'Bài viết không tồn tại' },
        { status: 404 }
      )
    }

    // Check access for non-published posts
    const session = await auth()
    if (post.status !== 'PUBLISHED') {
      if (!session?.user || (session.user.role === 'USER' && session.user.id !== post.authorId)) {
        return NextResponse.json(
          { success: false, error: 'Bài viết không tồn tại' },
          { status: 404 }
        )
      }
    }

    // Increment view count
    if (incrementView && post.status === 'PUBLISHED') {
      await prisma.post.update({
        where: { id: post.id },
        data: { viewCount: { increment: 1 } },
      })

      // Track page view
      await prisma.pageView.create({
        data: {
          path: `/posts/${slug}`,
          postId: post.id,
        },
      })
    }

    return NextResponse.json({
      success: true,
      data: {
        ...post,
        tags: post.tags.map((t) => t.tag),
      },
    })
  } catch (error) {
    console.error('Get post error:', error)
    return NextResponse.json(
      { success: false, error: 'Không thể lấy bài viết' },
      { status: 500 }
    )
  }
}

// PUT - Cập nhật bài viết
export async function PUT(
  request: NextRequest,
  { params }: RouteParams
) {
  try {
    const session = await auth()
    const { slug } = await params

    if (!session?.user) {
      return NextResponse.json(
        { success: false, error: 'Bạn cần đăng nhập' },
        { status: 401 }
      )
    }

    const post = await prisma.post.findUnique({
      where: { slug },
    })

    if (!post) {
      return NextResponse.json(
        { success: false, error: 'Bài viết không tồn tại' },
        { status: 404 }
      )
    }

    // Check permission
    if (session.user.role === 'USER' || (session.user.role === 'AUTHOR' && post.authorId !== session.user.id)) {
      return NextResponse.json(
        { success: false, error: 'Bạn không có quyền sửa bài viết này' },
        { status: 403 }
      )
    }

    const body = await request.json()
    const {
      title,
      newSlug,
      excerpt,
      content,
      coverImage,
      categoryId,
      tagIds,
      status,
      featured,
      metaTitle,
      metaDescription,
      metaKeywords,
    } = body

    // Check new slug if changed
    if (newSlug && newSlug !== slug) {
      const existing = await prisma.post.findUnique({
        where: { slug: newSlug },
      })
      if (existing) {
        return NextResponse.json(
          { success: false, error: 'Slug đã tồn tại' },
          { status: 400 }
        )
      }
    }

    // Calculate reading time
    const wordCount = content ? content.split(/\s+/).length : 0
    const readingTime = Math.ceil(wordCount / 200)

    // Update tags if provided
    if (tagIds) {
      await prisma.postTag.deleteMany({
        where: { postId: post.id },
      })
    }

    // Determine publishedAt
    let publishedAt = post.publishedAt
    if (status === 'PUBLISHED' && !post.publishedAt) {
      publishedAt = new Date()
    } else if (status !== 'PUBLISHED') {
      publishedAt = null
    }

    const updatedPost = await prisma.post.update({
      where: { id: post.id },
      data: {
        title,
        slug: newSlug || slug,
        excerpt,
        content,
        coverImage,
        categoryId,
        status,
        featured,
        readingTime,
        publishedAt,
        metaTitle,
        metaDescription,
        metaKeywords,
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

    return NextResponse.json({
      success: true,
      message: 'Cập nhật bài viết thành công',
      data: updatedPost,
    })
  } catch (error) {
    console.error('Update post error:', error)
    return NextResponse.json(
      { success: false, error: 'Không thể cập nhật bài viết' },
      { status: 500 }
    )
  }
}

// DELETE - Xóa bài viết
export async function DELETE(
  request: NextRequest,
  { params }: RouteParams
) {
  try {
    const session = await auth()
    const { slug } = await params

    if (!session?.user) {
      return NextResponse.json(
        { success: false, error: 'Bạn cần đăng nhập' },
        { status: 401 }
      )
    }

    const post = await prisma.post.findUnique({
      where: { slug },
    })

    if (!post) {
      return NextResponse.json(
        { success: false, error: 'Bài viết không tồn tại' },
        { status: 404 }
      )
    }

    // Check permission - only admin or post author can delete
    if (session.user.role === 'USER' || (session.user.role === 'AUTHOR' && post.authorId !== session.user.id)) {
      return NextResponse.json(
        { success: false, error: 'Bạn không có quyền xóa bài viết này' },
        { status: 403 }
      )
    }

    await prisma.post.delete({
      where: { id: post.id },
    })

    return NextResponse.json({
      success: true,
      message: 'Xóa bài viết thành công',
    })
  } catch (error) {
    console.error('Delete post error:', error)
    return NextResponse.json(
      { success: false, error: 'Không thể xóa bài viết' },
      { status: 500 }
    )
  }
}

