// Admin Stats API Route
// Thống kê cho dashboard

import { NextResponse } from 'next/server'
import { prisma } from '@/lib/db'
import { auth } from '@/lib/auth'
import { subDays, startOfDay, format } from 'date-fns'

// GET - Lấy thống kê dashboard
export async function GET() {
  try {
    const session = await auth()

    if (!session?.user || session.user.role === 'USER') {
      return NextResponse.json(
        { success: false, error: 'Bạn không có quyền truy cập' },
        { status: 403 }
      )
    }

    // Get date range for chart (last 30 days)
    const thirtyDaysAgo = startOfDay(subDays(new Date(), 30))

    // Parallel queries for better performance
    const [
      totalStats,
      viewsByDay,
      topPosts,
      recentComments,
    ] = await Promise.all([
      // Total stats
      Promise.all([
        prisma.post.count(),
        prisma.post.count({ where: { status: 'PUBLISHED' } }),
        prisma.post.count({ where: { status: 'DRAFT' } }),
        prisma.post.aggregate({ _sum: { viewCount: true } }),
        prisma.comment.count(),
        prisma.like.count(),
        prisma.user.count(),
        prisma.subscriber.count({ where: { confirmed: true } }),
      ]),

      // Views by day (from PageView)
      prisma.pageView.groupBy({
        by: ['createdAt'],
        where: {
          createdAt: { gte: thirtyDaysAgo },
        },
        _count: true,
        orderBy: { createdAt: 'asc' },
      }),

      // Top posts by views
      prisma.post.findMany({
        where: { status: 'PUBLISHED' },
        select: {
          id: true,
          title: true,
          slug: true,
          viewCount: true,
          publishedAt: true,
        },
        orderBy: { viewCount: 'desc' },
        take: 10,
      }),

      // Recent comments
      prisma.comment.findMany({
        include: {
          user: {
            select: { name: true, image: true },
          },
          post: {
            select: { title: true, slug: true },
          },
        },
        orderBy: { createdAt: 'desc' },
        take: 10,
      }),
    ])

    // Process view stats by day
    const viewStatsMap = new Map<string, number>()
    viewsByDay.forEach((item) => {
      const date = format(new Date(item.createdAt), 'yyyy-MM-dd')
      viewStatsMap.set(date, (viewStatsMap.get(date) || 0) + item._count)
    })

    // Generate complete date range
    const viewStats = []
    for (let i = 30; i >= 0; i--) {
      const date = format(subDays(new Date(), i), 'yyyy-MM-dd')
      viewStats.push({
        date,
        views: viewStatsMap.get(date) || 0,
      })
    }

    return NextResponse.json({
      success: true,
      data: {
        stats: {
          totalPosts: totalStats[0],
          publishedPosts: totalStats[1],
          draftPosts: totalStats[2],
          totalViews: totalStats[3]._sum.viewCount || 0,
          totalComments: totalStats[4],
          totalLikes: totalStats[5],
          totalUsers: totalStats[6],
          totalSubscribers: totalStats[7],
        },
        viewStats,
        topPosts,
        recentComments,
      },
    })
  } catch (error) {
    console.error('Get stats error:', error)
    return NextResponse.json(
      { success: false, error: 'Không thể lấy thống kê' },
      { status: 500 }
    )
  }
}

