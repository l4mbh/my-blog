'use client'

// Footer Component
// Footer với social links, navigation, newsletter signup

import React from 'react'
import Link from 'next/link'
import { Input, Button, Divider } from 'antd'
import {
  GithubOutlined,
  TwitterOutlined,
  LinkedinOutlined,
  MailOutlined,
  HeartFilled,
} from '@ant-design/icons'

const footerLinks = {
  navigation: [
    { label: 'Trang chủ', href: '/' },
    { label: 'Bài viết', href: '/posts' },
    { label: 'Danh mục', href: '/categories' },
    { label: 'Tags', href: '/tags' },
  ],
  resources: [
    { label: 'Về tôi', href: '/about' },
    { label: 'Liên hệ', href: '/contact' },
    { label: 'RSS Feed', href: '/feed.xml' },
    { label: 'Sitemap', href: '/sitemap.xml' },
  ],
  legal: [
    { label: 'Điều khoản sử dụng', href: '/terms' },
    { label: 'Chính sách bảo mật', href: '/privacy' },
    { label: 'Affiliate Disclosure', href: '/disclosure' },
  ],
}

const socialLinks = [
  { icon: <GithubOutlined />, href: 'https://github.com', label: 'GitHub' },
  { icon: <TwitterOutlined />, href: 'https://twitter.com', label: 'Twitter' },
  { icon: <LinkedinOutlined />, href: 'https://linkedin.com', label: 'LinkedIn' },
  { icon: <MailOutlined />, href: 'mailto:hello@example.com', label: 'Email' },
]

export default function Footer() {
  const currentYear = new Date().getFullYear()

  return (
    <footer className="bg-slate-50 dark:bg-slate-900/50 border-t border-slate-200 dark:border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Main Footer Content */}
        <div className="py-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-8">
          {/* Brand & Newsletter */}
          <div className="lg:col-span-2">
            <Link href="/" className="inline-flex items-center gap-2 mb-4 cursor-pointer">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center shadow-lg shadow-blue-500/30">
                <span className="text-white font-bold text-lg">B</span>
              </div>
              <span className="font-serif text-xl font-semibold text-slate-900 dark:text-white">
                My Blog
              </span>
            </Link>

            <p className="text-slate-600 dark:text-slate-400 text-sm mb-6 max-w-sm">
              Chia sẻ kiến thức, trải nghiệm và những suy nghĩ về công nghệ, cuộc sống và nhiều hơn
              nữa.
            </p>

            {/* Newsletter Form */}
            <div className="space-y-3">
              <h4 className="font-semibold text-slate-900 dark:text-white text-sm">
                Đăng ký nhận bài viết mới
              </h4>
              <div className="flex gap-2">
                <Input
                  placeholder="Email của bạn"
                  prefix={<MailOutlined className="text-slate-400" />}
                  className="!rounded-xl"
                />
                <Button type="primary" className="!rounded-xl !px-6 cursor-pointer">
                  Đăng ký
                </Button>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-500">
                Không spam. Hủy đăng ký bất cứ lúc nào.
              </p>
            </div>
          </div>

          {/* Navigation Links */}
          <div>
            <h4 className="font-semibold text-slate-900 dark:text-white text-sm mb-4">
              Điều hướng
            </h4>
            <ul className="space-y-2">
              {footerLinks.navigation.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-sm text-slate-600 dark:text-slate-400 hover:text-blue-600 dark:hover:text-blue-400 transition-colors cursor-pointer"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Resources Links */}
          <div>
            <h4 className="font-semibold text-slate-900 dark:text-white text-sm mb-4">Tài nguyên</h4>
            <ul className="space-y-2">
              {footerLinks.resources.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-sm text-slate-600 dark:text-slate-400 hover:text-blue-600 dark:hover:text-blue-400 transition-colors cursor-pointer"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Legal Links */}
          <div>
            <h4 className="font-semibold text-slate-900 dark:text-white text-sm mb-4">Pháp lý</h4>
            <ul className="space-y-2">
              {footerLinks.legal.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-sm text-slate-600 dark:text-slate-400 hover:text-blue-600 dark:hover:text-blue-400 transition-colors cursor-pointer"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <Divider className="!my-0" />

        {/* Bottom Bar */}
        <div className="py-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          {/* Copyright */}
          <p className="text-sm text-slate-600 dark:text-slate-400 text-center sm:text-left">
            © {currentYear} My Blog. Made with{' '}
            <HeartFilled className="text-red-500 mx-1" />
            using Next.js & Notion
          </p>

          {/* Social Links */}
          <div className="flex items-center gap-2">
            {socialLinks.map((social) => (
              <a
                key={social.label}
                href={social.href}
                target="_blank"
                rel="noopener noreferrer"
                className="w-10 h-10 rounded-xl flex items-center justify-center text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-800 hover:text-blue-600 dark:hover:text-blue-400 transition-colors cursor-pointer"
                aria-label={social.label}
              >
                {social.icon}
              </a>
            ))}
          </div>
        </div>
      </div>
    </footer>
  )
}

