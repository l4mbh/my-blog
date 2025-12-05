// Admin Layout
// Layout cho admin dashboard với sidebar navigation

import { redirect } from 'next/navigation'
import { auth } from '@/lib/auth'
import AdminSidebar from '@/components/admin/AdminSidebar'

export const metadata = {
  title: 'Admin Dashboard',
}

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const session = await auth()

  // Check authentication and authorization
  if (!session?.user) {
    redirect('/auth/login?callbackUrl=/admin')
  }

  if (session.user.role === 'USER') {
    redirect('/')
  }

  return (
    <div className="flex min-h-[calc(100vh-80px)]">
      <AdminSidebar user={session.user} />
      <main className="flex-1 p-6 lg:p-8 bg-slate-50 dark:bg-slate-900/50">
        {children}
      </main>
    </div>
  )
}

