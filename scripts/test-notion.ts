// Test Notion API connection
import 'dotenv/config'
import { Client } from '@notionhq/client'

async function testNotion() {
  console.log('🔍 Testing Notion API...\n')

  const apiKey = process.env.NOTION_API_KEY
  const databaseId = process.env.NOTION_DATABASE_ID

  if (!apiKey || !databaseId) {
    console.error('❌ Missing env variables')
    return
  }

  console.log('API Key:', apiKey.substring(0, 15) + '...')
  console.log('Database ID:', databaseId)
  console.log('')

  try {
    const notion = new Client({ auth: apiKey })
    
    console.log('✅ Notion client created')
    console.log('Type of notion.databases:', typeof notion.databases)
    console.log('Type of notion.databases.query:', typeof notion.databases?.query)
    console.log('')

    // Test query
    console.log('📡 Querying database...')
    const response = await notion.databases.query({
      database_id: databaseId,
      page_size: 5,
    })

    console.log('✅ Query successful!')
    console.log('Results count:', response.results.length)
    
    if (response.results.length > 0) {
      console.log('\n📄 First page ID:', response.results[0].id)
    }
  } catch (error) {
    console.error('❌ Error:', error)
  }
}

testNotion()

