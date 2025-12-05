// Register Loading

export default function RegisterLoading() {
  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md animate-pulse">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="w-12 h-12 bg-slate-200 dark:bg-slate-700 rounded-xl mx-auto mb-6" />
          <div className="h-8 bg-slate-200 dark:bg-slate-700 rounded w-48 mx-auto mb-2" />
          <div className="h-5 bg-slate-200 dark:bg-slate-700 rounded w-56 mx-auto" />
        </div>

        {/* Form Card */}
        <div className="rounded-2xl bg-white dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700/50 p-6">
          {/* OAuth Buttons */}
          <div className="space-y-3 mb-6">
            <div className="h-12 bg-slate-200 dark:bg-slate-700 rounded-xl" />
            <div className="h-12 bg-slate-200 dark:bg-slate-700 rounded-xl" />
          </div>

          {/* Divider */}
          <div className="flex items-center gap-4 my-6">
            <div className="flex-1 h-px bg-slate-200 dark:bg-slate-700" />
            <div className="h-4 w-36 bg-slate-200 dark:bg-slate-700 rounded" />
            <div className="flex-1 h-px bg-slate-200 dark:bg-slate-700" />
          </div>

          {/* Form Fields */}
          <div className="space-y-4">
            <div className="h-12 bg-slate-200 dark:bg-slate-700 rounded-xl" />
            <div className="h-12 bg-slate-200 dark:bg-slate-700 rounded-xl" />
            <div className="h-12 bg-slate-200 dark:bg-slate-700 rounded-xl" />
            <div className="h-12 bg-slate-200 dark:bg-slate-700 rounded-xl" />
            <div className="h-12 bg-slate-200 dark:bg-slate-700 rounded-xl" />
          </div>

          {/* Login Link */}
          <div className="flex items-center justify-center gap-2 mt-6">
            <div className="h-4 w-28 bg-slate-200 dark:bg-slate-700 rounded" />
            <div className="h-4 w-20 bg-slate-200 dark:bg-slate-700 rounded" />
          </div>
        </div>
      </div>
    </div>
  )
}

