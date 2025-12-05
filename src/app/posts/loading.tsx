// Posts Page Loading

import { GridSkeleton } from '@/components/ui/Loading'

export default function PostsLoading() {
  return (
    <div className="container-blog py-8">
      {/* Header Skeleton */}
      <header className="text-center mb-10 animate-pulse">
        <div className="h-10 md:h-12 bg-slate-200 dark:bg-slate-700 rounded-xl w-64 mx-auto mb-4" />
        <div className="h-5 bg-slate-200 dark:bg-slate-700 rounded w-96 max-w-full mx-auto" />
      </header>

      {/* Category Filter Skeleton */}
      <div className="mb-8 flex justify-center">
        <div className="flex flex-wrap gap-2 animate-pulse">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="h-9 w-24 bg-slate-200 dark:bg-slate-700 rounded-xl" />
          ))}
        </div>
      </div>

      {/* Posts Grid */}
      <GridSkeleton count={12} />
    </div>
  )
}

