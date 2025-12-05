'use client'

// Admin Posts Page
// Quản lý danh sách bài viết

import React, { useState, useEffect, useCallback } from 'react'
import Link from 'next/link'
import {
  Table,
  Button,
  Input,
  Select,
  Tag,
  Space,
  Popconfirm,
  message,
  Card,
  Avatar,
} from 'antd'
import type { ColumnsType, TablePaginationConfig } from 'antd/es/table'
import {
  PlusOutlined,
  SearchOutlined,
  EditOutlined,
  DeleteOutlined,
  EyeOutlined,
  UserOutlined,
} from '@ant-design/icons'
import { format } from 'date-fns'
import { vi } from 'date-fns/locale'

interface PostItem {
  id: string
  title: string
  slug: string
  status: 'DRAFT' | 'PUBLISHED' | 'ARCHIVED'
  featured: boolean
  viewCount: number
  publishedAt: string | null
  createdAt: string
  author: {
    id: string
    name: string | null
    image: string | null
  }
  category: {
    id: string
    name: string
    color: string | null
  } | null
  _count: {
    comments: number
    likes: number
  }
}

export default function AdminPostsPage() {
  const [posts, setPosts] = useState<PostItem[]>([])
  const [loading, setLoading] = useState(true)
  const [pagination, setPagination] = useState({
    current: 1,
    pageSize: 10,
    total: 0,
  })
  const [filters, setFilters] = useState({
    search: '',
    status: '',
  })

  // Fetch posts
  const fetchPosts = useCallback(async (page: number, pageSize: number, search: string, status: string) => {
    setLoading(true)
    try {
      const params = new URLSearchParams({
        page: page.toString(),
        limit: pageSize.toString(),
      })

      if (search) params.set('search', search)
      if (status) params.set('status', status)

      const res = await fetch(`/api/posts?${params}`)
      const data = await res.json()

      if (data.success) {
        setPosts(data.data)
        setPagination((prev) => ({
          ...prev,
          total: data.pagination.total,
        }))
      }
    } catch (error) {
      console.error('Fetch posts error:', error)
      message.error('Không thể tải danh sách bài viết')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchPosts(pagination.current, pagination.pageSize, filters.search, filters.status)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fetchPosts, pagination.current, pagination.pageSize, filters.search, filters.status])

  // Handle table change
  const handleTableChange = (paginationConfig: TablePaginationConfig) => {
    setPagination((prev) => ({
      ...prev,
      current: paginationConfig.current || 1,
      pageSize: paginationConfig.pageSize || 10,
    }))
  }

  // Handle delete
  const handleDelete = async (slug: string) => {
    try {
      const res = await fetch(`/api/posts/${slug}`, {
        method: 'DELETE',
      })

      if (res.ok) {
        message.success('Xóa bài viết thành công')
        fetchPosts(pagination.current, pagination.pageSize, filters.search, filters.status)
      } else {
        const data = await res.json()
        message.error(data.error || 'Không thể xóa bài viết')
      }
    } catch {
      message.error('Đã có lỗi xảy ra')
    }
  }

  // Table columns
  const columns: ColumnsType<PostItem> = [
    {
      title: 'Tiêu đề',
      dataIndex: 'title',
      key: 'title',
      width: 300,
      render: (title, record) => (
        <div className="flex flex-col">
          <Link
            href={`/admin/posts/${record.slug}`}
            className="font-medium text-slate-900 dark:text-white hover:text-blue-600 dark:hover:text-blue-400 line-clamp-1 cursor-pointer"
          >
            {title}
          </Link>
          {record.featured && (
            <Tag color="gold" className="!mt-1 !w-fit !text-xs">
              Featured
            </Tag>
          )}
        </div>
      ),
    },
    {
      title: 'Tác giả',
      dataIndex: 'author',
      key: 'author',
      width: 150,
      render: (author) => (
        <div className="flex items-center gap-2">
          <Avatar
            src={author.image}
            icon={!author.image && <UserOutlined />}
            size={24}
          />
          <span className="text-sm truncate">{author.name || 'Anonymous'}</span>
        </div>
      ),
    },
    {
      title: 'Danh mục',
      dataIndex: 'category',
      key: 'category',
      width: 120,
      render: (category) =>
        category ? (
          <Tag color={category.color || 'default'}>{category.name}</Tag>
        ) : (
          <span className="text-slate-400">—</span>
        ),
    },
    {
      title: 'Trạng thái',
      dataIndex: 'status',
      key: 'status',
      width: 120,
      render: (status) => {
        const statusConfig = {
          PUBLISHED: { color: 'green', text: 'Đã xuất bản' },
          DRAFT: { color: 'orange', text: 'Bản nháp' },
          ARCHIVED: { color: 'default', text: 'Đã lưu trữ' },
        }
        const config = statusConfig[status as keyof typeof statusConfig]
        return <Tag color={config.color}>{config.text}</Tag>
      },
    },
    {
      title: 'Lượt xem',
      dataIndex: 'viewCount',
      key: 'viewCount',
      width: 100,
      align: 'center',
      render: (count) => (
        <span className="flex items-center justify-center gap-1 text-slate-500 dark:text-slate-400">
          <EyeOutlined />
          {count.toLocaleString()}
        </span>
      ),
    },
    {
      title: 'Ngày tạo',
      dataIndex: 'createdAt',
      key: 'createdAt',
      width: 130,
      render: (date) => (
        <span className="text-sm text-slate-500 dark:text-slate-400">
          {date ? format(new Date(date), 'dd/MM/yyyy', { locale: vi }) : '—'}
        </span>
      ),
    },
    {
      title: 'Hành động',
      key: 'actions',
      width: 120,
      fixed: 'right',
      render: (_, record) => (
        <Space>
          <Link href={`/posts/${record.slug}`} target="_blank">
            <Button type="text" icon={<EyeOutlined />} size="small" className="cursor-pointer" />
          </Link>
          <Link href={`/admin/posts/${record.slug}/edit`}>
            <Button type="text" icon={<EditOutlined />} size="small" className="cursor-pointer" />
          </Link>
          <Popconfirm
            title="Xóa bài viết?"
            description="Bạn có chắc muốn xóa bài viết này?"
            onConfirm={() => handleDelete(record.slug)}
            okText="Xóa"
            cancelText="Hủy"
            okButtonProps={{ danger: true }}
          >
            <Button type="text" danger icon={<DeleteOutlined />} size="small" className="cursor-pointer" />
          </Popconfirm>
        </Space>
      ),
    },
  ]

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-serif font-bold text-slate-900 dark:text-white">
            Quản lý bài viết
          </h1>
          <p className="text-slate-600 dark:text-slate-400 mt-1">
            Tổng số: {pagination.total} bài viết
          </p>
        </div>

        <Link href="/admin/posts/new">
          <Button type="primary" icon={<PlusOutlined />} className="!rounded-xl cursor-pointer">
            Tạo bài viết
          </Button>
        </Link>
      </div>

      {/* Filters */}
      <Card className="!rounded-2xl !border-slate-200 dark:!border-slate-700">
        <div className="flex flex-col sm:flex-row gap-4">
          <Input
            placeholder="Tìm kiếm bài viết..."
            prefix={<SearchOutlined className="text-slate-400" />}
            value={filters.search}
            onChange={(e) => setFilters((prev) => ({ ...prev, search: e.target.value }))}
            className="!rounded-xl sm:!w-64"
            allowClear
          />

          <Select
            placeholder="Trạng thái"
            value={filters.status || undefined}
            onChange={(value) => setFilters((prev) => ({ ...prev, status: value || '' }))}
            className="!rounded-xl sm:!w-40"
            allowClear
            options={[
              { value: 'PUBLISHED', label: 'Đã xuất bản' },
              { value: 'DRAFT', label: 'Bản nháp' },
              { value: 'ARCHIVED', label: 'Đã lưu trữ' },
            ]}
          />
        </div>
      </Card>

      {/* Posts Table */}
      <Card className="!rounded-2xl !border-slate-200 dark:!border-slate-700 !overflow-hidden">
        <Table
          columns={columns}
          dataSource={posts}
          rowKey="id"
          loading={loading}
          pagination={{
            ...pagination,
            showSizeChanger: true,
            showTotal: (total, range) => `${range[0]}-${range[1]} / ${total}`,
          }}
          onChange={handleTableChange}
          scroll={{ x: 900 }}
        />
      </Card>
    </div>
  )
}
