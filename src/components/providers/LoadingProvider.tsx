'use client'

// Loading Provider
// Top loading bar khi chuyển trang (NProgress style)

import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react'
import { usePathname, useSearchParams } from 'next/navigation'

interface LoadingContextType {
  isLoading: boolean
  startLoading: () => void
  stopLoading: () => void
}

const LoadingContext = createContext<LoadingContextType | undefined>(undefined)

export function LoadingProvider({ children }: { children: React.ReactNode }) {
  const [isLoading, setIsLoading] = useState(false)
  const [progress, setProgress] = useState(0)
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const prevPathRef = useRef(pathname)
  const prevSearchRef = useRef(searchParams.toString())

  const startLoading = useCallback(() => {
    setIsLoading(true)
    setProgress(0)
  }, [])

  const stopLoading = useCallback(() => {
    setProgress(100)
    const timer = setTimeout(() => {
      setIsLoading(false)
      setProgress(0)
    }, 200)
    return () => clearTimeout(timer)
  }, [])

  // Progress animation
  useEffect(() => {
    if (!isLoading) return

    const timer = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 90) return prev
        const increment = Math.random() * 10
        return Math.min(prev + increment, 90)
      })
    }, 200)

    return () => clearInterval(timer)
  }, [isLoading])

  // Detect route changes and stop loading
  useEffect(() => {
    const currentPath = pathname
    const currentSearch = searchParams.toString()
    
    // Check if route actually changed
    if (prevPathRef.current !== currentPath || prevSearchRef.current !== currentSearch) {
      prevPathRef.current = currentPath
      prevSearchRef.current = currentSearch
      
      // Use setTimeout to avoid synchronous setState in effect
      const timer = setTimeout(() => {
        setProgress(100)
        setTimeout(() => {
          setIsLoading(false)
          setProgress(0)
        }, 200)
      }, 0)
      
      return () => clearTimeout(timer)
    }
  }, [pathname, searchParams])

  return (
    <LoadingContext.Provider value={{ isLoading, startLoading, stopLoading }}>
      {/* Top Loading Bar */}
      {isLoading && (
        <div className="fixed top-0 left-0 right-0 z-[100] h-1 bg-slate-200/50 dark:bg-slate-800/50">
          <div
            className="h-full bg-gradient-to-r from-blue-500 via-blue-600 to-purple-600 transition-all duration-200 ease-out"
            style={{ width: `${progress}%` }}
          >
            <div className="absolute right-0 top-0 h-full w-24 bg-gradient-to-r from-transparent to-white/30 animate-pulse" />
          </div>
        </div>
      )}
      {children}
    </LoadingContext.Provider>
  )
}

export function useLoading() {
  const context = useContext(LoadingContext)
  if (!context) {
    throw new Error('useLoading must be used within a LoadingProvider')
  }
  return context
}

// Hook to trigger loading on link click
export function useNavigationLoading() {
  const { startLoading } = useLoading()

  const handleClick = useCallback(
    (e: React.MouseEvent<HTMLAnchorElement>) => {
      const href = e.currentTarget.getAttribute('href')
      // Only trigger for internal links
      if (href && href.startsWith('/')) {
        startLoading()
      }
    },
    [startLoading]
  )

  return { handleClick }
}
