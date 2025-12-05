// About Page
// Trang giới thiệu về blog và tác giả

import { Avatar } from 'antd'
import {
  GithubOutlined,
  TwitterOutlined,
  LinkedinOutlined,
  MailOutlined,
  UserOutlined,
} from '@ant-design/icons'

export const metadata = {
  title: 'Về tôi',
  description: 'Tìm hiểu thêm về tác giả và câu chuyện đằng sau blog',
}

// Social links
const socialLinks = [
  { icon: <GithubOutlined />, href: 'https://github.com', label: 'GitHub' },
  { icon: <TwitterOutlined />, href: 'https://twitter.com', label: 'Twitter' },
  { icon: <LinkedinOutlined />, href: 'https://linkedin.com', label: 'LinkedIn' },
  { icon: <MailOutlined />, href: 'mailto:hello@example.com', label: 'Email' },
]

// Skills/Interests
const skills = [
  'JavaScript/TypeScript',
  'React/Next.js',
  'Node.js',
  'PostgreSQL',
  'UI/UX Design',
  'Technical Writing',
]

export default function AboutPage() {
  return (
    <div className="container-blog py-8">
      <div className="max-w-3xl mx-auto">
        {/* Hero Section */}
        <section className="text-center mb-16">
          <Avatar
            size={150}
            icon={<UserOutlined />}
            className="mb-6 !bg-gradient-to-br !from-blue-500 !to-purple-600"
          />
          <h1 className="text-3xl md:text-4xl font-serif font-bold text-slate-900 dark:text-white mb-4">
            Xin chào! Tôi là Tác giả
          </h1>
          <p className="text-lg text-slate-600 dark:text-slate-400 mb-6">
            Developer | Writer | Creator
          </p>

          {/* Social Links */}
          <div className="flex items-center justify-center gap-4">
            {socialLinks.map((social) => (
              <a
                key={social.label}
                href={social.href}
                target="_blank"
                rel="noopener noreferrer"
                className="w-12 h-12 rounded-xl flex items-center justify-center text-lg text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-blue-600 dark:hover:text-blue-400 transition-colors cursor-pointer"
                aria-label={social.label}
              >
                {social.icon}
              </a>
            ))}
          </div>
        </section>

        {/* About Content */}
        <section className="prose-blog mb-16">
          <h2>Về blog này</h2>
          <p>
            Chào mừng bạn đến với blog cá nhân của tôi! Đây là nơi tôi chia sẻ những kiến thức,
            kinh nghiệm và suy nghĩ của mình về công nghệ, lập trình, và cuộc sống.
          </p>

          <p>
            Blog được xây dựng với niềm đam mê viết lách và mong muốn đóng góp cho cộng đồng
            developer Việt Nam. Mỗi bài viết đều được tôi chau chuốt kỹ lưỡng với hy vọng
            mang lại giá trị thực sự cho người đọc.
          </p>

          <h2>Tôi viết về gì?</h2>
          <ul>
            <li>
              <strong>Lập trình web</strong>: React, Next.js, Node.js và các công nghệ frontend/backend hiện đại
            </li>
            <li>
              <strong>Thiết kế UI/UX</strong>: Nguyên tắc thiết kế, best practices, và công cụ hữu ích
            </li>
            <li>
              <strong>Career & Life</strong>: Kinh nghiệm làm việc, học hỏi và phát triển bản thân
            </li>
            <li>
              <strong>Side Projects</strong>: Chia sẻ quá trình xây dựng các dự án cá nhân
            </li>
          </ul>

          <h2>Công nghệ blog</h2>
          <p>Blog này được xây dựng với các công nghệ hiện đại:</p>
          <ul>
            <li><strong>Framework</strong>: Next.js 14 với App Router</li>
            <li><strong>Database</strong>: PostgreSQL với Prisma ORM</li>
            <li><strong>CMS</strong>: Notion API</li>
            <li><strong>Authentication</strong>: NextAuth.js với OAuth</li>
            <li><strong>Styling</strong>: Tailwind CSS + Ant Design</li>
            <li><strong>Deployment</strong>: Vercel</li>
          </ul>
        </section>

        {/* Skills */}
        <section className="mb-16">
          <h2 className="text-2xl font-serif font-bold text-slate-900 dark:text-white mb-6 text-center">
            Skills & Interests
          </h2>
          <div className="flex flex-wrap justify-center gap-3">
            {skills.map((skill) => (
              <span
                key={skill}
                className="px-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-sm font-medium"
              >
                {skill}
              </span>
            ))}
          </div>
        </section>

        {/* Contact CTA */}
        <section className="text-center p-8 rounded-2xl bg-gradient-to-br from-blue-50 to-purple-50 dark:from-blue-900/20 dark:to-purple-900/20 border border-slate-200 dark:border-slate-700">
          <h2 className="text-2xl font-serif font-bold text-slate-900 dark:text-white mb-4">
            Hãy kết nối với tôi!
          </h2>
          <p className="text-slate-600 dark:text-slate-400 mb-6">
            Nếu bạn có câu hỏi, góp ý hoặc muốn hợp tác, đừng ngần ngại liên hệ nhé.
          </p>
          <a
            href="mailto:hello@example.com"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-medium transition-colors cursor-pointer"
          >
            <MailOutlined />
            Gửi email cho tôi
          </a>
        </section>
      </div>
    </div>
  )
}

