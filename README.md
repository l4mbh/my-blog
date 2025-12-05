# My Blog - Personal Blog với NextJS & Notion CMS

Một trang blog cá nhân hiện đại, được xây dựng với NextJS 14, PostgreSQL và tích hợp Notion làm CMS.

![Next.js](https://img.shields.io/badge/Next.js-14-black?style=flat-square&logo=next.js)
![TypeScript](https://img.shields.io/badge/TypeScript-5-blue?style=flat-square&logo=typescript)
![Tailwind CSS](https://img.shields.io/badge/Tailwind-3-38B2AC?style=flat-square&logo=tailwind-css)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-15-336791?style=flat-square&logo=postgresql)

## ✨ Tính năng

### 🎨 Giao diện
- **Dark Mode / Light Mode**: Tự động detect system preference
- **Responsive Design**: Hỗ trợ đầy đủ mobile và desktop
- **Modern UI**: Giao diện Swiss Minimalism với Editorial Typography
- **Animations**: Smooth transitions với prefers-reduced-motion support

### 👤 Authentication
- Đăng nhập/Đăng ký với Email & Password
- SSO với Google OAuth
- SSO với Facebook OAuth
- Role-based access (User, Author, Admin)

### 📝 Blog Features
- Hiển thị bài viết với Categories, Tags, Authors
- Tìm kiếm bài viết
- Reading time estimation
- View count tracking
- Like & Comment system
- Related posts

### 🔧 Admin Dashboard
- Thống kê tổng quan
- Quản lý bài viết (CRUD)
- Quản lý Categories & Tags
- Đồng bộ từ Notion CMS
- Analytics & Reports

### 🔍 SEO Ready
- Meta tags optimization
- Open Graph support
- JSON-LD structured data
- Sitemap generation
- RSS Feed support

## 🚀 Bắt đầu

### Yêu cầu
- Node.js 18+
- PostgreSQL 14+
- npm hoặc yarn

### 1. Clone repository

```bash
git clone <repository-url>
cd my_blog
```

### 2. Cài đặt dependencies

```bash
npm install
```

### 3. Cấu hình Environment Variables

Tạo file `.env` từ template:

```bash
# Database - PostgreSQL
DATABASE_URL="postgresql://username:password@localhost:5432/my_blog?schema=public"

# NextAuth.js
NEXTAUTH_URL="http://localhost:3000"
NEXTAUTH_SECRET="your-secret-key-here"  # Tạo với: openssl rand -base64 32

# Google OAuth
GOOGLE_CLIENT_ID="your-google-client-id"
GOOGLE_CLIENT_SECRET="your-google-client-secret"

# Facebook OAuth
FACEBOOK_CLIENT_ID="your-facebook-app-id"
FACEBOOK_CLIENT_SECRET="your-facebook-app-secret"

# Notion API
NOTION_API_KEY="your-notion-integration-token"
NOTION_DATABASE_ID="your-notion-database-id"

# Site Configuration
NEXT_PUBLIC_SITE_URL="http://localhost:3000"
NEXT_PUBLIC_SITE_NAME="My Blog"
NEXT_PUBLIC_SITE_DESCRIPTION="A personal blog powered by NextJS and Notion"
```

### 4. Setup Database

```bash
# Generate Prisma Client
npx prisma generate

# Push schema to database
npx prisma db push

# (Optional) Seed initial data
npx prisma db seed
```

### 5. Chạy Development Server

```bash
npm run dev
```

Mở [http://localhost:3000](http://localhost:3000) trong browser.

## 📁 Cấu trúc Project

```
my_blog/
├── prisma/
│   └── schema.prisma      # Database schema
├── src/
│   ├── app/               # Next.js App Router
│   │   ├── (auth)/        # Auth routes (login, register)
│   │   ├── admin/         # Admin dashboard
│   │   ├── api/           # API routes
│   │   ├── posts/         # Blog posts
│   │   ├── categories/    # Categories pages
│   │   ├── tags/          # Tags pages
│   │   └── layout.tsx     # Root layout
│   ├── components/        # React components
│   │   ├── admin/         # Admin components
│   │   ├── blog/          # Blog components
│   │   ├── layout/        # Layout components
│   │   ├── providers/     # Context providers
│   │   └── ui/            # UI components
│   ├── context/           # React Context
│   ├── lib/               # Utilities
│   │   ├── auth.ts        # NextAuth configuration
│   │   ├── db.ts          # Prisma client
│   │   └── notion.ts      # Notion API client
│   └── types/             # TypeScript types
├── public/                # Static files
└── package.json
```

## 🔧 Cấu hình Notion CMS

### 1. Tạo Notion Integration

1. Truy cập [notion.so/my-integrations](https://www.notion.so/my-integrations)
2. Click "New integration"
3. Đặt tên và chọn workspace
4. Copy "Internal Integration Token" → `NOTION_API_KEY`

### 2. Cấu trúc Database

Tạo Database với các properties sau:

| Property | Type | Mô tả |
|----------|------|-------|
| Title/Name | Title | Tiêu đề bài viết |
| Slug | Text | URL slug |
| Excerpt | Text | Mô tả ngắn |
| Status | Select | Draft, Published, Archived |
| Category | Select | Danh mục |
| Tags | Multi-select | Tags |
| Featured | Checkbox | Bài viết nổi bật |
| Published | Date | Ngày xuất bản |

### 3. Kết nối Database

1. Mở Database trong Notion
2. Click "..." → "Add connections"
3. Chọn Integration vừa tạo
4. Copy Database ID từ URL → `NOTION_DATABASE_ID`

## 📝 Scripts

```bash
# Development
npm run dev          # Start dev server

# Build
npm run build        # Production build
npm run start        # Start production server

# Database
npx prisma studio    # Open Prisma Studio
npx prisma db push   # Push schema changes
npx prisma migrate   # Run migrations
npx prisma generate  # Generate Prisma Client

# Linting
npm run lint         # Run ESLint
```

## 🔒 Authentication Setup

### Google OAuth

1. Truy cập [Google Cloud Console](https://console.cloud.google.com/)
2. Tạo project mới hoặc chọn existing
3. Vào "APIs & Services" → "Credentials"
4. Create "OAuth 2.0 Client ID"
5. Add Authorized redirect URI: `http://localhost:3000/api/auth/callback/google`
6. Copy Client ID và Client Secret

### Facebook OAuth

1. Truy cập [Facebook Developers](https://developers.facebook.com/)
2. Tạo App mới
3. Vào Settings → Basic
4. Copy App ID và App Secret
5. Add redirect URI trong Facebook Login settings

## 🚀 Deployment

### Vercel (Recommended)

1. Push code lên GitHub
2. Import project trong [Vercel](https://vercel.com)
3. Add Environment Variables
4. Deploy

### Docker

```dockerfile
# Build image
docker build -t my-blog .

# Run container
docker run -p 3000:3000 --env-file .env my-blog
```

## 📄 License

MIT License - xem [LICENSE](LICENSE) để biết thêm chi tiết.

## 🤝 Contributing

Contributions are welcome! Vui lòng tạo issue hoặc pull request.

---

Made with ❤️ using Next.js & Notion
