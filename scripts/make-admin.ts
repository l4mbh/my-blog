// Script để đổi user thành ADMIN
// Chạy: npx tsx scripts/make-admin.ts

import 'dotenv/config'
import { PrismaClient } from '@prisma/client'
import { Pool } from 'pg'
import { PrismaPg } from '@prisma/adapter-pg'

const connectionString = process.env.DATABASE_URL!
console.log('🔗 Connecting to database...')

const pool = new Pool({ connectionString })
const adapter = new PrismaPg(pool)
const prisma = new PrismaClient({ adapter })

async function makeAdmin() {
  // Lấy user mới nhất
  const user = await prisma.user.findFirst({
    orderBy: { createdAt: 'desc' },
  })

  if (!user) {
    console.log('❌ Không tìm thấy user nào!')
    return
  }

  console.log(`📧 User tìm thấy: ${user.email}`)
  console.log(`👤 Role hiện tại: ${user.role}`)

  if (user.role === 'ADMIN') {
    console.log('✅ User đã là ADMIN rồi!')
    return
  }

  // Update role thành ADMIN
  await prisma.user.update({
    where: { id: user.id },
    data: { role: 'ADMIN' },
  })

  console.log('✅ Đã đổi role thành ADMIN!')
  console.log('🔄 Hãy logout và login lại để áp dụng!')
}

makeAdmin()
  .catch(console.error)
  .finally(async () => {
    await prisma.$disconnect()
    await pool.end()
  })
