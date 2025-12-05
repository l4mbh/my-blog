// Post Detail Loading

export default function PostDetailLoading() {
  return (
    <div className="container-blog py-8 animate-pulse">
      {/* Breadcrumb */}
      <div className="flex gap-2 mb-6">
        <div className="h-5 w-20 bg-slate-200 dark:bg-slate-700 rounded" />
        <div className="h-5 w-4 bg-slate-200 dark:bg-slate-700 rounded" />
        <div className="h-5 w-16 bg-slate-200 dark:bg-slate-700 rounded" />
        <div className="h-5 w-4 bg-slate-200 dark:bg-slate-700 rounded" />
        <div className="h-5 w-32 bg-slate-200 dark:bg-slate-700 rounded" />
      </div>

      {/* Header */}
      <header className="max-w-4xl mx-auto text-center mb-10">
        <div className="h-7 w-24 bg-blue-100 dark:bg-blue-900/30 rounded-lg mx-auto mb-4" />
        <div className="space-y-3 mb-6">
          <div className="h-10 md:h-14 bg-slate-200 dark:bg-slate-700 rounded-xl w-full" />
          <div className="h-10 md:h-14 bg-slate-200 dark:bg-slate-700 rounded-xl w-3/4 mx-auto" />
        </div>
        <div className="space-y-2 mb-8">
          <div className="h-6 bg-slate-200 dark:bg-slate-700 rounded w-full max-w-2xl mx-auto" />
          <div className="h-6 bg-slate-200 dark:bg-slate-700 rounded w-2/3 mx-auto" />
        </div>
        <div className="flex flex-wrap items-center justify-center gap-4">
          <div className="flex items-center gap-2">
            <div className="w-9 h-9 bg-slate-200 dark:bg-slate-700 rounded-full" />
            <div className="h-5 w-24 bg-slate-200 dark:bg-slate-700 rounded" />
          </div>
          <div className="h-5 w-28 bg-slate-200 dark:bg-slate-700 rounded" />
          <div className="h-5 w-24 bg-slate-200 dark:bg-slate-700 rounded" />
          <div className="h-5 w-28 bg-slate-200 dark:bg-slate-700 rounded" />
        </div>
      </header>

      {/* Cover Image */}
      <div className="w-full max-w-5xl mx-auto aspect-[21/9] bg-slate-200 dark:bg-slate-700 rounded-2xl mb-12" />

      {/* Content */}
      <div className="max-w-3xl mx-auto space-y-4">
        {[...Array(8)].map((_, i) => (
          <div key={i} className="space-y-2">
            <div className="h-5 bg-slate-200 dark:bg-slate-700 rounded w-full" />
            <div className="h-5 bg-slate-200 dark:bg-slate-700 rounded w-11/12" />
            <div className="h-5 bg-slate-200 dark:bg-slate-700 rounded w-4/5" />
          </div>
        ))}
      </div>
    </div>
  )
}

