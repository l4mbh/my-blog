'use client'

// Navbar Component
// Navigation chính với responsive, dark mode toggle, user menu

import React, { useState, useEffect } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useSession, signOut } from 'next-auth/react'
import { useTheme } from '@/context/ThemeContext'
import { Button, Dropdown, Avatar, Badge, Drawer } from 'antd'
import type { MenuProps } from 'antd'
import {
  SearchOutlined,
  SunOutlined,
  MoonOutlined,
  MenuOutlined,
  CloseOutlined,
  UserOutlined,
  SettingOutlined,
  LogoutOutlined,
  DashboardOutlined,
  EditOutlined,
} from '@ant-design/icons'

const navLinks = [
  { label: 'Trang chủ', href: '/' },
  { label: 'Bài viết', href: '/posts' },
  { label: 'Danh mục', href: '/categories' },
  { label: 'Tags', href: '/tags' },
  { label: 'Về tôi', href: '/about' },
]

export default function Navbar() {
  const pathname = usePathname()
  const { data: session } = useSession()
  const { isDark, toggleTheme } = useTheme()
  const [isScrolled, setIsScrolled] = useState(false)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  // Detect scroll for navbar background
  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20)
    }
    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  // User dropdown menu items
  const userMenuItems: MenuProps['items'] = [
    {
      key: 'profile',
      icon: <UserOutlined />,
      label: <Link href="/profile">Hồ sơ</Link>,
    },
    ...(session?.user?.role === 'ADMIN' || session?.user?.role === 'AUTHOR'
      ? [
          {
            key: 'dashboard',
            icon: <DashboardOutlined />,
            label: <Link href="/admin">Dashboard</Link>,
          },
          {
            key: 'write',
            icon: <EditOutlined />,
            label: <Link href="/admin/posts/new">Viết bài</Link>,
          },
        ]
      : []),
    {
      key: 'settings',
      icon: <SettingOutlined />,
      label: <Link href="/settings">Cài đặt</Link>,
    },
    { type: 'divider' },
    {
      key: 'logout',
      icon: <LogoutOutlined />,
      label: 'Đăng xuất',
      onClick: () => signOut(),
      danger: true,
    },
  ]

  return (
    <>
      <header
        className={`
          fixed top-4 left-4 right-4 z-50 
          transition-all duration-300 ease-out
          rounded-2xl
          ${
            isScrolled
              ? 'bg-white/90 dark:bg-slate-900/90 backdrop-blur-xl shadow-lg shadow-slate-200/50 dark:shadow-slate-900/50'
              : 'bg-white/70 dark:bg-slate-900/70 backdrop-blur-md'
          }
          border border-slate-200/50 dark:border-slate-700/50
        `}
      >
        <nav className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            {/* Logo */}
            <Link
              href="/"
              className="flex items-center gap-2 group cursor-pointer"
            >
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center shadow-lg shadow-blue-500/30 group-hover:shadow-blue-500/50 transition-shadow">
                <span className="text-white font-bold text-lg">B</span>
              </div>
              <span className="font-serif text-xl font-semibold text-slate-900 dark:text-white hidden sm:block">
                My Blog
              </span>
            </Link>

            {/* Desktop Navigation */}
            <div className="hidden lg:flex items-center gap-1">
              {navLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`
                    px-4 py-2 rounded-lg text-sm font-medium
                    transition-all duration-200 cursor-pointer
                    ${
                      pathname === link.href
                        ? 'bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400'
                        : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                    }
                  `}
                >
                  {link.label}
                </Link>
              ))}
            </div>

            {/* Actions */}
            <div className="flex items-center gap-2">
              {/* Search Button */}
              <Button
                type="text"
                icon={<SearchOutlined />}
                className="!w-10 !h-10 !rounded-xl flex items-center justify-center cursor-pointer"
                aria-label="Tìm kiếm"
              />

              {/* Theme Toggle */}
              <Button
                type="text"
                icon={isDark ? <SunOutlined /> : <MoonOutlined />}
                onClick={toggleTheme}
                className="!w-10 !h-10 !rounded-xl flex items-center justify-center cursor-pointer"
                aria-label="Chuyển đổi theme"
              />

              {/* User Menu / Auth Buttons */}
              {session ? (
                <Dropdown
                  menu={{ items: userMenuItems }}
                  placement="bottomRight"
                  trigger={['click']}
                >
                  <button className="flex items-center gap-2 p-1.5 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer">
                    <Badge dot status="success" offset={[-4, 32]}>
                      <Avatar
                        src={session.user?.image}
                        icon={!session.user?.image && <UserOutlined />}
                        className="!w-8 !h-8"
                      />
                    </Badge>
                    <span className="text-sm font-medium text-slate-700 dark:text-slate-200 hidden md:block">
                      {session.user?.name?.split(' ')[0]}
                    </span>
                  </button>
                </Dropdown>
              ) : (
                <div className="hidden sm:flex items-center gap-2">
                  <Link href="/auth/login">
                    <Button type="text" className="cursor-pointer">Đăng nhập</Button>
                  </Link>
                  <Link href="/auth/register">
                    <Button type="primary" className="!rounded-xl cursor-pointer">
                      Đăng ký
                    </Button>
                  </Link>
                </div>
              )}

              {/* Mobile Menu Button */}
              <Button
                type="text"
                icon={mobileMenuOpen ? <CloseOutlined /> : <MenuOutlined />}
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="!w-10 !h-10 !rounded-xl lg:hidden flex items-center justify-center cursor-pointer"
                aria-label="Menu"
              />
            </div>
          </div>
        </nav>
      </header>

      {/* Mobile Menu Drawer */}
      <Drawer
        open={mobileMenuOpen}
        onClose={() => setMobileMenuOpen(false)}
        placement="right"
        width={280}
        className="lg:hidden"
        styles={{
          body: { padding: 0 },
        }}
      >
        <div className="flex flex-col h-full">
          {/* Mobile Nav Links */}
          <div className="flex-1 p-4">
            <div className="space-y-1">
              {navLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`
                    block px-4 py-3 rounded-xl text-base font-medium
                    transition-all duration-200 cursor-pointer
                    ${
                      pathname === link.href
                        ? 'bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400'
                        : 'text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
                    }
                  `}
                >
                  {link.label}
                </Link>
              ))}
            </div>
          </div>

          {/* Mobile Auth Buttons */}
          {!session && (
            <div className="p-4 border-t border-slate-200 dark:border-slate-700">
              <div className="space-y-2">
                <Link href="/auth/login" className="block">
                  <Button block size="large" className="!rounded-xl cursor-pointer">
                    Đăng nhập
                  </Button>
                </Link>
                <Link href="/auth/register" className="block">
                  <Button block type="primary" size="large" className="!rounded-xl cursor-pointer">
                    Đăng ký
                  </Button>
                </Link>
              </div>
            </div>
          )}
        </div>
      </Drawer>

      {/* Spacer for fixed navbar */}
      <div className="h-24" />
    </>
  )
}

