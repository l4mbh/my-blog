# Git Setup Script
# Chạy script này để setup Git repository

Write-Host "🚀 Git Setup Script" -ForegroundColor Cyan
Write-Host ""

# Check if git is installed
try {
    $gitVersion = git --version
    Write-Host "✅ Git đã được cài đặt: $gitVersion" -ForegroundColor Green
} catch {
    Write-Host "❌ Git chưa được cài đặt!" -ForegroundColor Red
    Write-Host ""
    Write-Host "Vui lòng cài đặt Git từ: https://git-scm.com/download/win" -ForegroundColor Yellow
    Write-Host "Sau đó chạy lại script này." -ForegroundColor Yellow
    exit 1
}

Write-Host ""
Write-Host "📋 Các bước tiếp theo:" -ForegroundColor Cyan
Write-Host ""
Write-Host "1. Tạo repository trên GitHub:" -ForegroundColor Yellow
Write-Host "   - Vào https://github.com/new" -ForegroundColor White
Write-Host "   - Đặt tên repository (ví dụ: my-blog)" -ForegroundColor White
Write-Host "   - KHÔNG check 'Initialize with README'" -ForegroundColor White
Write-Host "   - Click 'Create repository'" -ForegroundColor White
Write-Host ""
Write-Host "2. Chạy các lệnh sau trong terminal:" -ForegroundColor Yellow
Write-Host ""
Write-Host "   git init" -ForegroundColor Green
Write-Host "   git add ." -ForegroundColor Green
Write-Host "   git commit -m 'Initial commit'" -ForegroundColor Green
Write-Host "   git remote add origin https://github.com/YOUR_USERNAME/REPO_NAME.git" -ForegroundColor Green
Write-Host "   git branch -M main" -ForegroundColor Green
Write-Host "   git push -u origin main" -ForegroundColor Green
Write-Host ""
Write-Host "⚠️  Lưu ý: Thay YOUR_USERNAME và REPO_NAME bằng thông tin của bạn!" -ForegroundColor Red
Write-Host ""

# Check if already a git repo
if (Test-Path .git) {
    Write-Host "ℹ️  Repository đã được khởi tạo rồi!" -ForegroundColor Yellow
    Write-Host ""
    Write-Host "Để xem status:" -ForegroundColor Cyan
    Write-Host "   git status" -ForegroundColor Green
} else {
    Write-Host "💡 Bạn có muốn khởi tạo Git repository ngay bây giờ? (y/n)" -ForegroundColor Cyan
    $response = Read-Host
    
    if ($response -eq 'y' -or $response -eq 'Y') {
        Write-Host ""
        Write-Host "🔄 Đang khởi tạo Git repository..." -ForegroundColor Yellow
        git init
        Write-Host "✅ Đã khởi tạo Git repository!" -ForegroundColor Green
        Write-Host ""
        Write-Host "Tiếp theo:" -ForegroundColor Cyan
        Write-Host "   1. Tạo repository trên GitHub" -ForegroundColor White
        Write-Host "   2. Chạy: git add ." -ForegroundColor Green
        Write-Host "   3. Chạy: git commit -m 'Initial commit'" -ForegroundColor Green
        Write-Host "   4. Chạy: git remote add origin <your-repo-url>" -ForegroundColor Green
        Write-Host "   5. Chạy: git push -u origin main" -ForegroundColor Green
    }
}

Write-Host ""
Write-Host "📚 Xem thêm hướng dẫn chi tiết trong file GITHUB_SETUP.md" -ForegroundColor Cyan

