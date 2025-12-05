'use client'

// Login Page
// Đăng nhập với email/password hoặc OAuth

import React, { useState } from 'react'
import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
import { signIn } from 'next-auth/react'
import { Form, Input, Button, Divider, message } from 'antd'
import { MailOutlined, LockOutlined, GoogleOutlined, FacebookOutlined } from '@ant-design/icons'

interface LoginForm {
  email: string
  password: string
}

export default function LoginPage() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const callbackUrl = searchParams.get('callbackUrl') || '/'
  const [loading, setLoading] = useState(false)

  const onFinish = async (values: LoginForm) => {
    setLoading(true)
    try {
      const result = await signIn('credentials', {
        email: values.email,
        password: values.password,
        redirect: false,
      })

      if (result?.error) {
        message.error('Email hoặc mật khẩu không đúng')
      } else {
        message.success('Đăng nhập thành công!')
        router.push(callbackUrl)
        router.refresh()
      }
    } catch {
      message.error('Đã có lỗi xảy ra')
    } finally {
      setLoading(false)
    }
  }

  const handleOAuthSignIn = async (provider: 'google' | 'facebook') => {
    setLoading(true)
    try {
      await signIn(provider, { callbackUrl })
    } catch {
      message.error('Đã có lỗi xảy ra')
      setLoading(false)
    }
  }

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md">
        {/* Header */}
        <div className="text-center mb-8">
          <Link href="/" className="inline-flex items-center gap-2 mb-6 cursor-pointer">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center shadow-lg shadow-blue-500/30">
              <span className="text-white font-bold text-xl">B</span>
            </div>
          </Link>
          <h1 className="text-2xl font-serif font-bold text-slate-900 dark:text-white mb-2">
            Chào mừng trở lại
          </h1>
          <p className="text-slate-600 dark:text-slate-400">
            Đăng nhập để tiếp tục với My Blog
          </p>
        </div>

        {/* Form Card */}
        <div className="glass-card">
          {/* OAuth Buttons */}
          <div className="space-y-3 mb-6">
            <Button
              block
              size="large"
              icon={<GoogleOutlined />}
              onClick={() => handleOAuthSignIn('google')}
              disabled={loading}
              className="!h-12 !rounded-xl !flex !items-center !justify-center !gap-2 cursor-pointer"
            >
              Tiếp tục với Google
            </Button>
            <Button
              block
              size="large"
              icon={<FacebookOutlined />}
              onClick={() => handleOAuthSignIn('facebook')}
              disabled={loading}
              className="!h-12 !rounded-xl !flex !items-center !justify-center !gap-2 cursor-pointer"
            >
              Tiếp tục với Facebook
            </Button>
          </div>

          <Divider plain className="!text-slate-400 !text-sm">
            hoặc đăng nhập với email
          </Divider>

          {/* Login Form */}
          <Form
            name="login"
            layout="vertical"
            onFinish={onFinish}
            autoComplete="off"
            requiredMark={false}
          >
            <Form.Item
              name="email"
              rules={[
                { required: true, message: 'Vui lòng nhập email' },
                { type: 'email', message: 'Email không hợp lệ' },
              ]}
            >
              <Input
                prefix={<MailOutlined className="text-slate-400" />}
                placeholder="Email"
                size="large"
                className="!rounded-xl"
              />
            </Form.Item>

            <Form.Item
              name="password"
              rules={[{ required: true, message: 'Vui lòng nhập mật khẩu' }]}
            >
              <Input.Password
                prefix={<LockOutlined className="text-slate-400" />}
                placeholder="Mật khẩu"
                size="large"
                className="!rounded-xl"
              />
            </Form.Item>

            <div className="flex items-center justify-end mb-4">
              <Link
                href="/auth/forgot-password"
                className="text-sm text-blue-600 dark:text-blue-400 hover:underline cursor-pointer"
              >
                Quên mật khẩu?
              </Link>
            </div>

            <Form.Item>
              <Button
                type="primary"
                htmlType="submit"
                block
                size="large"
                loading={loading}
                className="!h-12 !rounded-xl cursor-pointer"
              >
                Đăng nhập
              </Button>
            </Form.Item>
          </Form>

          {/* Register Link */}
          <p className="text-center text-sm text-slate-600 dark:text-slate-400 mt-6">
            Chưa có tài khoản?{' '}
            <Link
              href="/auth/register"
              className="text-blue-600 dark:text-blue-400 font-medium hover:underline cursor-pointer"
            >
              Đăng ký ngay
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}

