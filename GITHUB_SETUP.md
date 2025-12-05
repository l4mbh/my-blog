# 🚀 Hướng dẫn Setup GitHub

## Bước 1: Cài đặt Git (nếu chưa có)

### Windows:
1. Download Git từ: https://git-scm.com/download/win
2. Cài đặt với default options
3. Restart terminal/PowerShell

### Kiểm tra cài đặt:
```powershell
git --version
```

---

## Bước 2: Cấu hình Git (lần đầu tiên)

```powershell
git config --global user.name "Your Name"
git config --global user.email "your.email@example.com"
```

---

## Bước 3: Tạo Repository trên GitHub

1. Đăng nhập vào **https://github.com**
2. Click **"New repository"** (hoặc **"+"** → **"New repository"**)
3. Điền thông tin:
   - **Repository name**: `my-blog` (hoặc tên bạn muốn)
   - **Description**: `Personal blog built with Next.js and Notion CMS`
   - **Visibility**: Public hoặc Private
   - **⚠️ KHÔNG check** "Initialize with README" (vì project đã có code)
4. Click **"Create repository"**

---

## Bước 4: Initialize Git và Push Code

Mở terminal trong thư mục project và chạy:

```powershell
# Initialize git repository
git init

# Add tất cả files
git add .

# Commit lần đầu
git commit -m "Initial commit: Next.js blog with Notion CMS"

# Thêm remote repository (thay YOUR_USERNAME và REPO_NAME)
git remote add origin https://github.com/YOUR_USERNAME/REPO_NAME.git

# Push lên GitHub
git branch -M main
git push -u origin main
```

---

## Bước 5: Tạo .env.example (Optional)

Tạo file `.env.example` để hướng dẫn setup:

```env
# Database
DATABASE_URL="postgresql://user:password@localhost:5432/my_blog"

# NextAuth
NEXTAUTH_SECRET="your-secret-key-here"
NEXTAUTH_URL="http://localhost:3000"

# Notion
NOTION_API_KEY="your-notion-api-key"
NOTION_DATABASE_ID="your-notion-database-id"

# OAuth (Optional)
GOOGLE_CLIENT_ID=""
GOOGLE_CLIENT_SECRET=""
FACEBOOK_CLIENT_ID=""
FACEBOOK_CLIENT_SECRET=""

# Site URL
NEXT_PUBLIC_SITE_URL="http://localhost:3000"
```

---

## Bước 6: Tạo README.md (Optional)

Tạo file `README.md` với thông tin về project.

---

## 🔄 Các lệnh Git thường dùng

```powershell
# Xem status
git status

# Add files
git add .
git add src/app/page.tsx  # Add file cụ thể

# Commit
git commit -m "Your commit message"

# Push lên GitHub
git push

# Pull từ GitHub
git pull

# Xem log
git log --oneline

# Tạo branch mới
git checkout -b feature/new-feature

# Switch branch
git checkout main
```

---

## ⚠️ Lưu ý quan trọng

1. **KHÔNG commit file `.env`** - Chứa secrets!
2. **KHÔNG commit `node_modules/`** - Quá lớn, dùng `npm install`
3. **KHÔNG commit `.next/`** - Build folder, tự generate

---

## 🎯 Next Steps

Sau khi push lên GitHub, bạn có thể:
- Deploy lên **Vercel** (recommended cho Next.js)
- Setup **GitHub Actions** cho CI/CD
- Thêm **GitHub Pages** (nếu cần)

