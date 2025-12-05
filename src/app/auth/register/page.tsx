'use client'

// Register Page
// Đăng ký tài khoản mới

import React, { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { signIn } from 'next-auth/react'
import { Form, Input, Button, Divider, message } from 'antd'
import {
  UserOutlined,
  MailOutlined,
  LockOutlined,
  GoogleOutlined,
  FacebookOutlined,
} from '@ant-design/icons'

interface RegisterForm {
  name: string
  email: string
  password: string
  confirmPassword: string
}

export default function RegisterPage() {
  const router = useRouter()
  const [loading, setLoading] = useState(false)

  const onFinish = async (values: RegisterForm) => {
    setLoading(true)
    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: values.name,
          email: values.email,
          password: values.password,
        }),
      })

      const data = await res.json()

      if (!res.ok) {
        message.error(data.error || 'Đăng ký thất bại')
        return
      }

      message.success('Đăng ký thành công! Đang đăng nhập...')

      // Auto login after register
      const result = await signIn('credentials', {
        email: values.email,
        password: values.password,
        redirect: false,
      })

      if (result?.ok) {
        router.push('/')
        router.refresh()
      } else {
        router.push('/auth/login')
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
      await signIn(provider, { callbackUrl: '/' })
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
            Tạo tài khoản mới
          </h1>
          <p className="text-slate-600 dark:text-slate-400">
            Đăng ký để khám phá My Blog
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
              Đăng ký với Google
            </Button>
            <Button
              block
              size="large"
              icon={<FacebookOutlined />}
              onClick={() => handleOAuthSignIn('facebook')}
              disabled={loading}
              className="!h-12 !rounded-xl !flex !items-center !justify-center !gap-2 cursor-pointer"
            >
              Đăng ký với Facebook
            </Button>
          </div>

          <Divider plain className="!text-slate-400 !text-sm">
            hoặc đăng ký với email
          </Divider>

          {/* Register Form */}
          <Form
            name="register"
            layout="vertical"
            onFinish={onFinish}
            autoComplete="off"
            requiredMark={false}
          >
            <Form.Item
              name="name"
              rules={[{ required: true, message: 'Vui lòng nhập tên' }]}
            >
              <Input
                prefix={<UserOutlined className="text-slate-400" />}
                placeholder="Họ và tên"
                size="large"
                className="!rounded-xl"
              />
            </Form.Item>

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
              rules={[
                { required: true, message: 'Vui lòng nhập mật khẩu' },
                { min: 6, message: 'Mật khẩu phải có ít nhất 6 ký tự' },
              ]}
            >
              <Input.Password
                prefix={<LockOutlined className="text-slate-400" />}
                placeholder="Mật khẩu"
                size="large"
                className="!rounded-xl"
              />
            </Form.Item>

            <Form.Item
              name="confirmPassword"
              dependencies={['password']}
              rules={[
                { required: true, message: 'Vui lòng xác nhận mật khẩu' },
                ({ getFieldValue }) => ({
                  validator(_, value) {
                    if (!value || getFieldValue('password') === value) {
                      return Promise.resolve()
                    }
                    return Promise.reject(new Error('Mật khẩu không khớp'))
                  },
                }),
              ]}
            >
              <Input.Password
                prefix={<LockOutlined className="text-slate-400" />}
                placeholder="Xác nhận mật khẩu"
                size="large"
                className="!rounded-xl"
              />
            </Form.Item>

            <Form.Item>
              <Button
                type="primary"
                htmlType="submit"
                block
                size="large"
                loading={loading}
                className="!h-12 !rounded-xl cursor-pointer"
              >
                Đăng ký
              </Button>
            </Form.Item>
          </Form>

          {/* Login Link */}
          <p className="text-center text-sm text-slate-600 dark:text-slate-400 mt-6">
            Đã có tài khoản?{' '}
            <Link
              href="/auth/login"
              className="text-blue-600 dark:text-blue-400 font-medium hover:underline cursor-pointer"
            >
              Đăng nhập
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}

