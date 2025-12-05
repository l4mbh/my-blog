// Categories API Route
// CRUD operations cho danh mục

import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db'
import { auth } from '@/lib/auth'

// GET - Lấy danh sách categories
export async function GET() {
  try {
    const categories = await prisma.category.findMany({
      include: {
        _count: {
          select: { posts: true },
        },
      },
      orderBy: {
        sortOrder: 'asc',
      },
    })

    return NextResponse.json({
      success: true,
      data: categories,
    })
  } catch (error) {
    console.error('Get categories error:', error)
    return NextResponse.json(
      { success: false, error: 'Không thể lấy danh sách danh mục' },
      { status: 500 }
    )
  }
}

// POST - Tạo category mới
export async function POST(request: NextRequest) {
  try {
    const session = await auth()

    if (!session?.user || session.user.role !== 'ADMIN') {
      return NextResponse.json(
        { success: false, error: 'Bạn không có quyền thực hiện' },
        { status: 403 }
      )
    }

    const body = await request.json()
    const { name, slug, description, color, icon, sortOrder } = body

    if (!name || !slug) {
      return NextResponse.json(
        { success: false, error: 'Tên và slug là bắt buộc' },
        { status: 400 }
      )
    }

    // Check if exists
    const existing = await prisma.category.findFirst({
      where: {
        OR: [{ name }, { slug }],
      },
    })

    if (existing) {
      return NextResponse.json(
        { success: false, error: 'Danh mục đã tồn tại' },
        { status: 400 }
      )
    }

    const category = await prisma.category.create({
      data: {
        name,
        slug,
        description,
        color,
        icon,
        sortOrder: sortOrder || 0,
      },
    })

    return NextResponse.json(
      {
        success: true,
        message: 'Tạo danh mục thành công',
        data: category,
      },
      { status: 201 }
    )
  } catch (error) {
    console.error('Create category error:', error)
    return NextResponse.json(
      { success: false, error: 'Không thể tạo danh mục' },
      { status: 500 }
    )
  }
}

