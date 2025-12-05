// Notion Sync API Route
// Đồng bộ bài viết từ Notion CMS

import { NextResponse } from 'next/server'
import { prisma } from '@/lib/db'
import { auth } from '@/lib/auth'
import {
  getNotionPosts,
  getNotionPageContent,
  renderNotionBlocks,
} from '@/lib/notion'

// POST - Sync posts from Notion
export async function POST() {
  try {
    const session = await auth()

    if (!session?.user || session.user.role !== 'ADMIN') {
      return NextResponse.json(
        { success: false, error: 'Bạn không có quyền thực hiện' },
        { status: 403 }
      )
    }

    // Check if Notion is configured
    if (!process.env.NOTION_API_KEY || !process.env.NOTION_DATABASE_ID) {
      return NextResponse.json(
        { success: false, error: 'Notion chưa được cấu hình' },
        { status: 400 }
      )
    }

    // Get posts from Notion
    const notionPosts = await getNotionPosts('Published')

    let synced = 0
    let created = 0
    let updated = 0
    const errors: string[] = []

    for (const notionPost of notionPosts) {
      try {
        // Get content
        const blocks = await getNotionPageContent(notionPost.id)
        const content = renderNotionBlocks(blocks)

        // Calculate reading time
        const wordCount = content.split(/\s+/).length
        const readingTime = Math.ceil(wordCount / 200)

        // Check if post exists
        const existingPost = await prisma.post.findUnique({
          where: { notionPageId: notionPost.id },
        })

        // Find or create category
        let categoryId: string | null = null
        if (notionPost.category) {
          const category = await prisma.category.upsert({
            where: { slug: notionPost.category.toLowerCase().replace(/\s+/g, '-') },
            update: {},
            create: {
              name: notionPost.category,
              slug: notionPost.category.toLowerCase().replace(/\s+/g, '-'),
            },
          })
          categoryId = category.id
        }

        // Upsert post
        const postData = {
          title: notionPost.title,
          slug: notionPost.slug || notionPost.title.toLowerCase().replace(/\s+/g, '-'),
          excerpt: notionPost.excerpt,
          content,
          coverImage: notionPost.coverImage,
          notionPageId: notionPost.id,
          status: 'PUBLISHED' as const,
          featured: notionPost.featured,
          readingTime,
          publishedAt: notionPost.publishedAt ? new Date(notionPost.publishedAt) : new Date(),
          categoryId,
          authorId: session.user.id,
        }

        if (existingPost) {
          await prisma.post.update({
            where: { id: existingPost.id },
            data: postData,
          })
          updated++
        } else {
          await prisma.post.create({
            data: postData,
          })
          created++
        }

        // Sync tags
        const post = await prisma.post.findUnique({
          where: { notionPageId: notionPost.id },
        })

        if (post && notionPost.tags.length > 0) {
          // Clear existing tags
          await prisma.postTag.deleteMany({
            where: { postId: post.id },
          })

          // Add new tags
          for (const tagName of notionPost.tags) {
            const tag = await prisma.tag.upsert({
              where: { slug: tagName.toLowerCase().replace(/\s+/g, '-') },
              update: {},
              create: {
                name: tagName,
                slug: tagName.toLowerCase().replace(/\s+/g, '-'),
              },
            })

            await prisma.postTag.create({
              data: {
                postId: post.id,
                tagId: tag.id,
              },
            })
          }
        }

        synced++
      } catch (error) {
        console.error(`Error syncing post ${notionPost.id}:`, error)
        errors.push(`${notionPost.title}: ${(error as Error).message}`)
      }
    }

    return NextResponse.json({
      success: true,
      message: `Đồng bộ thành công ${synced} bài viết`,
      data: {
        total: notionPosts.length,
        synced,
        created,
        updated,
        errors,
      },
    })
  } catch (error) {
    console.error('Notion sync error:', error)
    return NextResponse.json(
      { success: false, error: 'Không thể đồng bộ từ Notion' },
      { status: 500 }
    )
  }
}

// GET - Get sync status
export async function GET() {
  try {
    const session = await auth()

    if (!session?.user || session.user.role !== 'ADMIN') {
      return NextResponse.json(
        { success: false, error: 'Bạn không có quyền thực hiện' },
        { status: 403 }
      )
    }

    // Get posts with notionPageId
    const syncedPosts = await prisma.post.count({
      where: {
        notionPageId: { not: null },
      },
    })

    const lastSyncedPost = await prisma.post.findFirst({
      where: {
        notionPageId: { not: null },
      },
      orderBy: {
        updatedAt: 'desc',
      },
      select: {
        updatedAt: true,
      },
    })

    return NextResponse.json({
      success: true,
      data: {
        isConfigured: !!(process.env.NOTION_API_KEY && process.env.NOTION_DATABASE_ID),
        syncedPosts,
        lastSyncedAt: lastSyncedPost?.updatedAt || null,
      },
    })
  } catch (error) {
    console.error('Get sync status error:', error)
    return NextResponse.json(
      { success: false, error: 'Không thể lấy trạng thái đồng bộ' },
      { status: 500 }
    )
  }
}

