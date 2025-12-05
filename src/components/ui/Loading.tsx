'use client'

// Loading Components
// Các component loading cho different contexts

import React from 'react'

// Spinner Loading
export function Spinner({ size = 'md', className = '' }: { size?: 'sm' | 'md' | 'lg'; className?: string }) {
  const sizeClasses = {
    sm: 'w-4 h-4 border-2',
    md: 'w-8 h-8 border-3',
    lg: 'w-12 h-12 border-4',
  }

  return (
    <div
      className={`${sizeClasses[size]} border-slate-200 dark:border-slate-700 border-t-blue-500 rounded-full animate-spin ${className}`}
    />
  )
}

// Dots Loading
export function DotsLoading({ className = '' }: { className?: string }) {
  return (
    <div className={`flex items-center gap-1 ${className}`}>
      <div className="w-2 h-2 bg-blue-500 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
      <div className="w-2 h-2 bg-blue-500 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
      <div className="w-2 h-2 bg-blue-500 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
    </div>
  )
}

// Pulse Loading
export function PulseLoading({ className = '' }: { className?: string }) {
  return (
    <div className={`flex items-center gap-2 ${className}`}>
      <div className="w-3 h-3 bg-blue-500 rounded-full animate-pulse" />
      <span className="text-sm text-slate-500 dark:text-slate-400 animate-pulse">Đang tải...</span>
    </div>
  )
}

// Page Loading - Full page overlay
export function PageLoading() {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-white/80 dark:bg-slate-900/80 backdrop-blur-sm">
      <div className="flex flex-col items-center gap-4">
        <div className="relative">
          <div className="w-16 h-16 border-4 border-slate-200 dark:border-slate-700 rounded-full" />
          <div className="absolute top-0 left-0 w-16 h-16 border-4 border-transparent border-t-blue-500 rounded-full animate-spin" />
        </div>
        <p className="text-sm font-medium text-slate-600 dark:text-slate-400">Đang tải...</p>
      </div>
    </div>
  )
}

// Content Loading - For sections
export function ContentLoading({ text = 'Đang tải nội dung...' }: { text?: string }) {
  return (
    <div className="flex flex-col items-center justify-center py-20">
      <Spinner size="lg" />
      <p className="mt-4 text-sm text-slate-500 dark:text-slate-400">{text}</p>
    </div>
  )
}

// Card Skeleton
export function CardSkeleton() {
  return (
    <div className="rounded-2xl bg-white dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700/50 overflow-hidden animate-pulse">
      <div className="aspect-[16/10] bg-slate-200 dark:bg-slate-700" />
      <div className="p-5 space-y-4">
        <div className="flex gap-2">
          <div className="h-5 w-16 bg-slate-200 dark:bg-slate-700 rounded" />
          <div className="h-5 w-12 bg-slate-200 dark:bg-slate-700 rounded" />
        </div>
        <div className="space-y-2">
          <div className="h-6 bg-slate-200 dark:bg-slate-700 rounded w-full" />
          <div className="h-6 bg-slate-200 dark:bg-slate-700 rounded w-3/4" />
        </div>
        <div className="space-y-2">
          <div className="h-4 bg-slate-200 dark:bg-slate-700 rounded w-full" />
          <div className="h-4 bg-slate-200 dark:bg-slate-700 rounded w-5/6" />
        </div>
        <div className="flex items-center justify-between pt-4 border-t border-slate-100 dark:border-slate-700">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-slate-200 dark:bg-slate-700 rounded-full" />
            <div className="h-4 w-20 bg-slate-200 dark:bg-slate-700 rounded" />
          </div>
          <div className="flex gap-3">
            <div className="h-4 w-10 bg-slate-200 dark:bg-slate-700 rounded" />
            <div className="h-4 w-10 bg-slate-200 dark:bg-slate-700 rounded" />
          </div>
        </div>
      </div>
    </div>
  )
}

// Grid Skeleton
export function GridSkeleton({ count = 6 }: { count?: number }) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {Array.from({ length: count }).map((_, i) => (
        <CardSkeleton key={i} />
      ))}
    </div>
  )
}

// Inline Loading - For buttons, small areas
export function InlineLoading({ text }: { text?: string }) {
  return (
    <span className="inline-flex items-center gap-2">
      <Spinner size="sm" />
      {text && <span>{text}</span>}
    </span>
  )
}

