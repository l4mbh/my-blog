// Admin Dashboard Page
// Trang tổng quan với các thống kê chính

import { Card, Row, Col } from 'antd'
import {
  FileTextOutlined,
  EyeOutlined,
  CommentOutlined,
  HeartOutlined,
  UserOutlined,
  MailOutlined,
} from '@ant-design/icons'
import { prisma } from '@/lib/db'
import { DashboardStats, PopularPost } from '@/types'
import Link from 'next/link'
import StatCard from '@/components/admin/StatCard'

// Fetch dashboard statistics
async function getDashboardStats(): Promise<DashboardStats> {
  const [
    totalPosts,
    publishedPosts,
    draftPosts,
    totalViews,
    totalComments,
    totalLikes,
    totalUsers,
    totalSubscribers,
  ] = await Promise.all([
    prisma.post.count(),
    prisma.post.count({ where: { status: 'PUBLISHED' } }),
    prisma.post.count({ where: { status: 'DRAFT' } }),
    prisma.post.aggregate({
      _sum: { viewCount: true },
    }),
    prisma.comment.count(),
    prisma.like.count(),
    prisma.user.count(),
    prisma.subscriber.count({ where: { confirmed: true } }),
  ])

  return {
    totalPosts,
    publishedPosts,
    draftPosts,
    totalViews: totalViews._sum.viewCount || 0,
    totalComments,
    totalLikes,
    totalUsers,
    totalSubscribers,
  }
}

// Fetch popular posts
async function getPopularPosts(): Promise<PopularPost[]> {
  return prisma.post.findMany({
    where: { status: 'PUBLISHED' },
    select: {
      id: true,
      title: true,
      slug: true,
      viewCount: true,
      publishedAt: true,
    },
    orderBy: { viewCount: 'desc' },
    take: 5,
  })
}

// Fetch recent posts
async function getRecentPosts() {
  return prisma.post.findMany({
    select: {
      id: true,
      title: true,
      slug: true,
      status: true,
      createdAt: true,
      author: {
        select: { name: true },
      },
    },
    orderBy: { createdAt: 'desc' },
    take: 5,
  })
}

export default async function AdminDashboard() {
  const [stats, popularPosts, recentPosts] = await Promise.all([
    getDashboardStats(),
    getPopularPosts(),
    getRecentPosts(),
  ])

  return (
    <div className="space-y-8">
      {/* Page Header */}
      <div>
        <h1 className="text-2xl font-serif font-bold text-slate-900 dark:text-white">
          Dashboard
        </h1>
        <p className="text-slate-600 dark:text-slate-400 mt-1">
          Tổng quan về blog của bạn
        </p>
      </div>

      {/* Stats Grid */}
      <Row gutter={[16, 16]}>
        <Col xs={24} sm={12} lg={6}>
          <StatCard
            title="Tổng bài viết"
            value={stats.totalPosts}
            icon={<FileTextOutlined />}
            color="blue"
          />
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <StatCard
            title="Lượt xem"
            value={stats.totalViews}
            icon={<EyeOutlined />}
            color="green"
            trend="up"
            trendValue="+12%"
          />
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <StatCard
            title="Bình luận"
            value={stats.totalComments}
            icon={<CommentOutlined />}
            color="purple"
          />
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <StatCard
            title="Lượt thích"
            value={stats.totalLikes}
            icon={<HeartOutlined />}
            color="pink"
          />
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <StatCard
            title="Đã xuất bản"
            value={stats.publishedPosts}
            icon={<FileTextOutlined />}
            color="green"
          />
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <StatCard
            title="Bản nháp"
            value={stats.draftPosts}
            icon={<FileTextOutlined />}
            color="orange"
          />
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <StatCard
            title="Người dùng"
            value={stats.totalUsers}
            icon={<UserOutlined />}
            color="cyan"
          />
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <StatCard
            title="Subscribers"
            value={stats.totalSubscribers}
            icon={<MailOutlined />}
            color="purple"
          />
        </Col>
      </Row>

      {/* Content Grid */}
      <Row gutter={[24, 24]}>
        {/* Popular Posts */}
        <Col xs={24} lg={12}>
          <Card
            title="Bài viết phổ biến"
            className="!rounded-2xl !border-slate-200 dark:!border-slate-700"
            extra={
              <Link href="/admin/posts" className="text-blue-600 dark:text-blue-400 text-sm cursor-pointer">
                Xem tất cả
              </Link>
            }
          >
            <div className="space-y-4">
              {popularPosts.map((post, index) => (
                <div
                  key={post.id}
                  className="flex items-center gap-4 p-3 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                >
                  <span className="w-8 h-8 rounded-lg bg-slate-100 dark:bg-slate-700 flex items-center justify-center font-semibold text-slate-600 dark:text-slate-300">
                    {index + 1}
                  </span>
                  <div className="flex-1 min-w-0">
                    <Link
                      href={`/admin/posts/${post.slug}`}
                      className="font-medium text-slate-900 dark:text-white hover:text-blue-600 dark:hover:text-blue-400 truncate block"
                    >
                      {post.title}
                    </Link>
                  </div>
                  <div className="flex items-center gap-1 text-sm text-slate-500 dark:text-slate-400">
                    <EyeOutlined />
                    {post.viewCount.toLocaleString()}
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </Col>

        {/* Recent Posts */}
        <Col xs={24} lg={12}>
          <Card
            title="Bài viết gần đây"
            className="!rounded-2xl !border-slate-200 dark:!border-slate-700"
            extra={
              <Link href="/admin/posts/new" className="text-blue-600 dark:text-blue-400 text-sm cursor-pointer">
                + Tạo mới
              </Link>
            }
          >
            <div className="space-y-4">
              {recentPosts.map((post) => (
                <div
                  key={post.id}
                  className="flex items-center justify-between p-3 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                >
                  <div className="flex-1 min-w-0">
                    <Link
                      href={`/admin/posts/${post.slug}`}
                      className="font-medium text-slate-900 dark:text-white hover:text-blue-600 dark:hover:text-blue-400 truncate block"
                    >
                      {post.title}
                    </Link>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                      {post.author.name} •{' '}
                      {new Date(post.createdAt).toLocaleDateString('vi-VN')}
                    </p>
                  </div>
                  <span
                    className={`px-2.5 py-1 rounded-lg text-xs font-medium ${
                      post.status === 'PUBLISHED'
                        ? 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400'
                        : post.status === 'DRAFT'
                        ? 'bg-yellow-100 dark:bg-yellow-900/30 text-yellow-700 dark:text-yellow-400'
                        : 'bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-400'
                    }`}
                  >
                    {post.status === 'PUBLISHED'
                      ? 'Đã xuất bản'
                      : post.status === 'DRAFT'
                      ? 'Bản nháp'
                      : 'Đã lưu trữ'}
                  </span>
                </div>
              ))}
            </div>
          </Card>
        </Col>
      </Row>
    </div>
  )
}

