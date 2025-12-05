// Script liệt kê tất cả users
// Chạy: npx tsx scripts/list-users.ts

import 'dotenv/config'
import { PrismaClient } from '@prisma/client'
import { Pool } from 'pg'
import { PrismaPg } from '@prisma/adapter-pg'

const connectionString = process.env.DATABASE_URL!
const pool = new Pool({ connectionString })
const adapter = new PrismaPg(pool)
const prisma = new PrismaClient({ adapter })

async function listUsers() {
  const users = await prisma.user.findMany({
    select: {
      id: true,
      email: true,
      name: true,
      role: true,
      createdAt: true,
    },
    orderBy: { createdAt: 'desc' },
  })

  console.log('\n📋 Danh sách Users:\n')
  console.log('─'.repeat(80))
  
  users.forEach((user, index) => {
    console.log(`${index + 1}. ${user.email}`)
    console.log(`   Name: ${user.name || 'N/A'}`)
    console.log(`   Role: ${user.role}`)
    console.log(`   Created: ${user.createdAt.toLocaleString()}`)
    console.log('─'.repeat(80))
  })
  
  console.log(`\nTổng: ${users.length} user(s)`)
}

listUsers()
  .catch(console.error)
  .finally(async () => {
    await prisma.$disconnect()
    await pool.end()
  })

