// Root Loading
// Loading state khi chuyển trang

import { GridSkeleton } from '@/components/ui/Loading'

export default function Loading() {
  return (
    <div className="container-blog py-8">
      {/* Hero Skeleton */}
      <div className="text-center py-12 md:py-16 mb-8 animate-pulse">
        <div className="h-12 md:h-16 bg-slate-200 dark:bg-slate-700 rounded-xl w-3/4 mx-auto mb-6" />
        <div className="h-6 bg-slate-200 dark:bg-slate-700 rounded w-2/3 mx-auto mb-4" />
        <div className="h-6 bg-slate-200 dark:bg-slate-700 rounded w-1/2 mx-auto mb-8" />
        <div className="flex items-center justify-center gap-4">
          <div className="h-12 w-40 bg-slate-200 dark:bg-slate-700 rounded-xl" />
          <div className="h-12 w-32 bg-slate-200 dark:bg-slate-700 rounded-xl" />
        </div>
      </div>

      {/* Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-8 xl:col-span-9">
          <div className="flex items-center justify-between mb-6">
            <div className="h-8 w-48 bg-slate-200 dark:bg-slate-700 rounded animate-pulse" />
            <div className="h-5 w-24 bg-slate-200 dark:bg-slate-700 rounded animate-pulse" />
          </div>
          <GridSkeleton count={6} />
        </div>

        {/* Sidebar Skeleton */}
        <div className="lg:col-span-4 xl:col-span-3 space-y-8">
          <div className="rounded-2xl bg-white dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700/50 p-6 animate-pulse">
            <div className="h-6 w-24 bg-slate-200 dark:bg-slate-700 rounded mb-4" />
            <div className="flex flex-wrap gap-2">
              {[1, 2, 3, 4, 5].map((i) => (
                <div key={i} className="h-8 w-20 bg-slate-200 dark:bg-slate-700 rounded-xl" />
              ))}
            </div>
          </div>

          <div className="rounded-2xl bg-white dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700/50 p-6 animate-pulse">
            <div className="h-6 w-32 bg-slate-200 dark:bg-slate-700 rounded mb-4" />
            <div className="space-y-3">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="flex gap-3">
                  <div className="w-16 h-16 bg-slate-200 dark:bg-slate-700 rounded-lg flex-shrink-0" />
                  <div className="flex-1 space-y-2">
                    <div className="h-4 bg-slate-200 dark:bg-slate-700 rounded w-full" />
                    <div className="h-3 bg-slate-200 dark:bg-slate-700 rounded w-20" />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

