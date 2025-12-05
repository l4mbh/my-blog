'use client'

// Admin Sidebar Component
// Navigation sidebar cho admin dashboard

import React, { useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Avatar, Button } from 'antd'
import {
  DashboardOutlined,
  FileTextOutlined,
  FolderOutlined,
  TagsOutlined,
  UserOutlined,
  SettingOutlined,
  SyncOutlined,
  CommentOutlined,
  BarChartOutlined,
  MenuFoldOutlined,
  MenuUnfoldOutlined,
} from '@ant-design/icons'

interface AdminSidebarProps {
  user: {
    name?: string | null
    image?: string | null
    role: string
  }
}

const menuItems = [
  {
    key: 'dashboard',
    label: 'Dashboard',
    href: '/admin',
    icon: <DashboardOutlined />,
  },
  {
    key: 'posts',
    label: 'Bài viết',
    href: '/admin/posts',
    icon: <FileTextOutlined />,
  },
  {
    key: 'categories',
    label: 'Danh mục',
    href: '/admin/categories',
    icon: <FolderOutlined />,
  },
  {
    key: 'tags',
    label: 'Tags',
    href: '/admin/tags',
    icon: <TagsOutlined />,
  },
  {
    key: 'comments',
    label: 'Bình luận',
    href: '/admin/comments',
    icon: <CommentOutlined />,
  },
  {
    key: 'analytics',
    label: 'Thống kê',
    href: '/admin/analytics',
    icon: <BarChartOutlined />,
  },
  {
    key: 'users',
    label: 'Người dùng',
    href: '/admin/users',
    icon: <UserOutlined />,
    adminOnly: true,
  },
  {
    key: 'notion',
    label: 'Notion Sync',
    href: '/admin/notion',
    icon: <SyncOutlined />,
  },
  {
    key: 'settings',
    label: 'Cài đặt',
    href: '/admin/settings',
    icon: <SettingOutlined />,
    adminOnly: true,
  },
]

export default function AdminSidebar({ user }: AdminSidebarProps) {
  const pathname = usePathname()
  const [collapsed, setCollapsed] = useState(false)

  const isAdmin = user.role === 'ADMIN'

  const filteredMenuItems = menuItems.filter(
    (item) => !item.adminOnly || isAdmin
  )

  return (
    <aside
      className={`
        ${collapsed ? 'w-20' : 'w-64'}
        flex-shrink-0 bg-white dark:bg-slate-800 border-r border-slate-200 dark:border-slate-700
        transition-all duration-300 hidden lg:block
      `}
    >
      <div className="flex flex-col h-full">
        {/* Header */}
        <div className="p-4 border-b border-slate-200 dark:border-slate-700">
          <div className="flex items-center justify-between">
            {!collapsed && (
              <div className="flex items-center gap-3">
                <Avatar
                  src={user.image}
                  icon={!user.image && <UserOutlined />}
                  size={40}
                />
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-slate-900 dark:text-white truncate">
                    {user.name}
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {user.role}
                  </p>
                </div>
              </div>
            )}
            <Button
              type="text"
              icon={collapsed ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />}
              onClick={() => setCollapsed(!collapsed)}
              className="!w-8 !h-8 !p-0 cursor-pointer"
            />
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
          {filteredMenuItems.map((item) => {
            const isActive =
              pathname === item.href ||
              (item.href !== '/admin' && pathname.startsWith(item.href))

            return (
              <Link
                key={item.key}
                href={item.href}
                className={`
                  flex items-center gap-3 px-3 py-2.5 rounded-xl
                  transition-all duration-200 cursor-pointer
                  ${
                    isActive
                      ? 'bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 font-medium'
                      : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700'
                  }
                  ${collapsed ? 'justify-center' : ''}
                `}
                title={collapsed ? item.label : undefined}
              >
                <span className="text-lg">{item.icon}</span>
                {!collapsed && <span>{item.label}</span>}
              </Link>
            )
          })}
        </nav>

        {/* Footer */}
        {!collapsed && (
          <div className="p-4 border-t border-slate-200 dark:border-slate-700">
            <Link
              href="/"
              className="flex items-center justify-center gap-2 px-4 py-2 rounded-xl text-sm text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors cursor-pointer"
            >
              ← Về trang chủ
            </Link>
          </div>
        )}
      </div>
    </aside>
  )
}

