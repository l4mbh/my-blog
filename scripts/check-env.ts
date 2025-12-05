// Script kiểm tra env variables
import 'dotenv/config'

console.log('🔍 Kiểm tra Environment Variables:\n')

const notionKey = process.env.NOTION_API_KEY
const notionDb = process.env.NOTION_DATABASE_ID

console.log('NOTION_API_KEY:')
console.log('  - Exists:', !!notionKey)
console.log('  - Length:', notionKey?.length || 0)
console.log('  - Starts with:', notionKey?.substring(0, 10) + '...')
console.log('  - Ends with:', '...' + notionKey?.substring(notionKey.length - 5))
console.log('')

console.log('NOTION_DATABASE_ID:')
console.log('  - Exists:', !!notionDb)
console.log('  - Length:', notionDb?.length || 0)
console.log('  - Value:', notionDb)
console.log('')

if (notionKey && notionDb) {
  console.log('✅ Cả 2 biến đều được cấu hình!')
} else {
  console.log('❌ Thiếu biến môi trường!')
}

