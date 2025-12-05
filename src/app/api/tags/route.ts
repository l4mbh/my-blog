// Tags API Route
// CRUD operations cho tags

import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db'
import { auth } from '@/lib/auth'

// GET - Lấy danh sách tags
export async function GET() {
  try {
    const tags = await prisma.tag.findMany({
      include: {
        _count: {
          select: { posts: true },
        },
      },
      orderBy: {
        posts: {
          _count: 'desc',
        },
      },
    })

    return NextResponse.json({
      success: true,
      data: tags,
    })
  } catch (error) {
    console.error('Get tags error:', error)
    return NextResponse.json(
      { success: false, error: 'Không thể lấy danh sách tags' },
      { status: 500 }
    )
  }
}

// POST - Tạo tag mới
export async function POST(request: NextRequest) {
  try {
    const session = await auth()

    if (!session?.user || session.user.role === 'USER') {
      return NextResponse.json(
        { success: false, error: 'Bạn không có quyền thực hiện' },
        { status: 403 }
      )
    }

    const body = await request.json()
    const { name, slug, color } = body

    if (!name || !slug) {
      return NextResponse.json(
        { success: false, error: 'Tên và slug là bắt buộc' },
        { status: 400 }
      )
    }

    // Check if exists
    const existing = await prisma.tag.findFirst({
      where: {
        OR: [{ name }, { slug }],
      },
    })

    if (existing) {
      return NextResponse.json(
        { success: false, error: 'Tag đã tồn tại' },
        { status: 400 }
      )
    }

    const tag = await prisma.tag.create({
      data: {
        name,
        slug,
        color,
      },
    })

    return NextResponse.json(
      {
        success: true,
        message: 'Tạo tag thành công',
        data: tag,
      },
      { status: 201 }
    )
  } catch (error) {
    console.error('Create tag error:', error)
    return NextResponse.json(
      { success: false, error: 'Không thể tạo tag' },
      { status: 500 }
    )
  }
}

