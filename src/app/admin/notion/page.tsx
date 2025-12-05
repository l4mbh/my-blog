'use client'

// Admin Notion Sync Page
// Đồng bộ bài viết từ Notion CMS

import React, { useState, useEffect } from 'react'
import { Card, Button, Alert, Statistic, Space, List, message, Spin } from 'antd'
import {
  SyncOutlined,
  CheckCircleOutlined,
  CloudOutlined,
  FileTextOutlined,
  ClockCircleOutlined,
} from '@ant-design/icons'
import { format } from 'date-fns'
import { vi } from 'date-fns/locale'

interface SyncStatus {
  isConfigured: boolean
  syncedPosts: number
  lastSyncedAt: string | null
}

interface SyncResult {
  total: number
  synced: number
  created: number
  updated: number
  errors: string[]
}

export default function AdminNotionPage() {
  const [status, setStatus] = useState<SyncStatus | null>(null)
  const [loading, setLoading] = useState(true)
  const [syncing, setSyncing] = useState(false)
  const [lastSyncResult, setLastSyncResult] = useState<SyncResult | null>(null)

  // Fetch sync status
  const fetchStatus = async () => {
    try {
      const res = await fetch('/api/notion/sync')
      const data = await res.json()

      if (data.success) {
        setStatus(data.data)
      }
    } catch (error) {
      console.error('Fetch status error:', error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchStatus()
  }, [])

  // Handle sync
  const handleSync = async () => {
    setSyncing(true)
    setLastSyncResult(null)

    try {
      const res = await fetch('/api/notion/sync', {
        method: 'POST',
      })

      const data = await res.json()

      if (data.success) {
        message.success(data.message)
        setLastSyncResult(data.data)
        fetchStatus()
      } else {
        message.error(data.error || 'Đồng bộ thất bại')
      }
    } catch {
      message.error('Đã có lỗi xảy ra')
    } finally {
      setSyncing(false)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Spin size="large" />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-serif font-bold text-slate-900 dark:text-white">
          Notion Sync
        </h1>
        <p className="text-slate-600 dark:text-slate-400 mt-1">
          Đồng bộ bài viết từ Notion CMS
        </p>
      </div>

      {/* Configuration Status */}
      {!status?.isConfigured ? (
        <Alert
          message="Notion chưa được cấu hình"
          description={
            <div className="space-y-2">
              <p>Vui lòng cấu hình các biến môi trường sau trong file .env:</p>
              <ul className="list-disc list-inside text-sm">
                <li>NOTION_API_KEY: Token từ Notion Integration</li>
                <li>NOTION_DATABASE_ID: ID của Database chứa bài viết</li>
              </ul>
            </div>
          }
          type="warning"
          showIcon
          className="!rounded-xl"
        />
      ) : (
        <>
          {/* Stats */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <Card className="!rounded-2xl !border-slate-200 dark:!border-slate-700">
              <Statistic
                title="Trạng thái"
                value="Đã kết nối"
                prefix={<CheckCircleOutlined className="text-green-500" />}
                className="[&_.ant-statistic-content-value]:!text-green-500"
              />
            </Card>

            <Card className="!rounded-2xl !border-slate-200 dark:!border-slate-700">
              <Statistic
                title="Bài viết đã đồng bộ"
                value={status.syncedPosts}
                prefix={<FileTextOutlined className="text-blue-500" />}
              />
            </Card>

            <Card className="!rounded-2xl !border-slate-200 dark:!border-slate-700">
              <Statistic
                title="Đồng bộ lần cuối"
                value={
                  status.lastSyncedAt
                    ? format(new Date(status.lastSyncedAt), 'dd/MM/yyyy HH:mm', { locale: vi })
                    : 'Chưa đồng bộ'
                }
                prefix={<ClockCircleOutlined className="text-orange-500" />}
                valueStyle={{ fontSize: 16 }}
              />
            </Card>
          </div>

          {/* Sync Button */}
          <Card className="!rounded-2xl !border-slate-200 dark:!border-slate-700">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div>
                <h3 className="font-semibold text-slate-900 dark:text-white mb-1">
                  Đồng bộ từ Notion
                </h3>
                <p className="text-sm text-slate-500 dark:text-slate-400">
                  Lấy tất cả bài viết có Status = &quot;Published&quot; từ Notion Database
                </p>
              </div>

              <Button
                type="primary"
                icon={<SyncOutlined spin={syncing} />}
                onClick={handleSync}
                loading={syncing}
                size="large"
                className="!rounded-xl cursor-pointer"
              >
                {syncing ? 'Đang đồng bộ...' : 'Đồng bộ ngay'}
              </Button>
            </div>
          </Card>

          {/* Sync Result */}
          {lastSyncResult && (
            <Card
              title="Kết quả đồng bộ"
              className="!rounded-2xl !border-slate-200 dark:!border-slate-700"
            >
              <Space direction="vertical" className="w-full">
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                  <Statistic title="Tổng số" value={lastSyncResult.total} />
                  <Statistic
                    title="Đã đồng bộ"
                    value={lastSyncResult.synced}
                    valueStyle={{ color: '#52c41a' }}
                  />
                  <Statistic
                    title="Tạo mới"
                    value={lastSyncResult.created}
                    valueStyle={{ color: '#1890ff' }}
                  />
                  <Statistic
                    title="Cập nhật"
                    value={lastSyncResult.updated}
                    valueStyle={{ color: '#faad14' }}
                  />
                </div>

                {lastSyncResult.errors.length > 0 && (
                  <Alert
                    message={`${lastSyncResult.errors.length} lỗi`}
                    description={
                      <List
                        size="small"
                        dataSource={lastSyncResult.errors}
                        renderItem={(error) => <List.Item>{error}</List.Item>}
                      />
                    }
                    type="error"
                    className="!mt-4 !rounded-xl"
                  />
                )}
              </Space>
            </Card>
          )}

          {/* Setup Guide */}
          <Card
            title={
              <span className="flex items-center gap-2">
                <CloudOutlined />
                Hướng dẫn cài đặt Notion
              </span>
            }
            className="!rounded-2xl !border-slate-200 dark:!border-slate-700"
          >
            <div className="space-y-4 text-sm text-slate-600 dark:text-slate-400">
              <div>
                <h4 className="font-medium text-slate-900 dark:text-white mb-2">
                  1. Tạo Notion Integration
                </h4>
                <p>
                  Truy cập{' '}
                  <a
                    href="https://www.notion.so/my-integrations"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-blue-600 dark:text-blue-400 hover:underline"
                  >
                    notion.so/my-integrations
                  </a>{' '}
                  để tạo Integration mới và copy Token.
                </p>
              </div>

              <div>
                <h4 className="font-medium text-slate-900 dark:text-white mb-2">
                  2. Cấu trúc Database
                </h4>
                <p>Database cần có các properties sau:</p>
                <ul className="list-disc list-inside mt-2 space-y-1">
                  <li>
                    <strong>Title/Name</strong> (Title): Tiêu đề bài viết
                  </li>
                  <li>
                    <strong>Slug</strong> (Text): URL slug
                  </li>
                  <li>
                    <strong>Excerpt</strong> (Text): Mô tả ngắn
                  </li>
                  <li>
                    <strong>Status</strong> (Select): Draft, Published, Archived
                  </li>
                  <li>
                    <strong>Category</strong> (Select): Danh mục
                  </li>
                  <li>
                    <strong>Tags</strong> (Multi-select): Tags
                  </li>
                  <li>
                    <strong>Featured</strong> (Checkbox): Bài viết nổi bật
                  </li>
                  <li>
                    <strong>Published</strong> (Date): Ngày xuất bản
                  </li>
                </ul>
              </div>

              <div>
                <h4 className="font-medium text-slate-900 dark:text-white mb-2">
                  3. Kết nối Database
                </h4>
                <p>
                  Mở Database, click &quot;...&quot; ở góc phải, chọn &quot;Add Connections&quot; và
                  chọn Integration vừa tạo.
                </p>
              </div>
            </div>
          </Card>
        </>
      )}
    </div>
  )
}

