'use client'

// Stat Card Component
// Card hiển thị thống kê với icon và trend

import { Card } from 'antd'
import { RiseOutlined, FallOutlined } from '@ant-design/icons'

interface StatCardProps {
  title: string
  value: number
  icon: React.ReactNode
  trend?: 'up' | 'down'
  trendValue?: string
  color?: string
}

const colorClasses: Record<string, string> = {
  blue: 'bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400',
  green: 'bg-green-50 dark:bg-green-900/30 text-green-600 dark:text-green-400',
  purple: 'bg-purple-50 dark:bg-purple-900/30 text-purple-600 dark:text-purple-400',
  orange: 'bg-orange-50 dark:bg-orange-900/30 text-orange-600 dark:text-orange-400',
  pink: 'bg-pink-50 dark:bg-pink-900/30 text-pink-600 dark:text-pink-400',
  cyan: 'bg-cyan-50 dark:bg-cyan-900/30 text-cyan-600 dark:text-cyan-400',
}

export default function StatCard({
  title,
  value,
  icon,
  trend,
  trendValue,
  color = 'blue',
}: StatCardProps) {
  return (
    <Card className="!rounded-2xl !border-slate-200 dark:!border-slate-700 hover:!shadow-lg transition-shadow">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm text-slate-500 dark:text-slate-400 mb-1">{title}</p>
          <p className="text-2xl font-semibold text-slate-900 dark:text-white">
            {value.toLocaleString()}
          </p>
          {trend && trendValue && (
            <p
              className={`text-xs mt-2 flex items-center gap-1 ${
                trend === 'up' ? 'text-green-500' : 'text-red-500'
              }`}
            >
              {trend === 'up' ? <RiseOutlined /> : <FallOutlined />}
              {trendValue} so với tháng trước
            </p>
          )}
        </div>
        <div className={`w-12 h-12 rounded-xl ${colorClasses[color]} flex items-center justify-center text-xl`}>
          {icon}
        </div>
      </div>
    </Card>
  )
}

