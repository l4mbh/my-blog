'use client'

// Theme Context Provider
// Quản lý dark/light mode với localStorage persistence

import React, {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useSyncExternalStore,
  useRef,
} from 'react'
import { ConfigProvider, theme } from 'antd'
import { ThemeMode } from '@/types'

interface ThemeContextType {
  mode: ThemeMode
  isDark: boolean
  toggleTheme: () => void
  setTheme: (mode: ThemeMode) => void
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined)

// Custom hook to safely access localStorage
function useLocalStorage(key: string, defaultValue: string) {
  const getSnapshot = () => {
    if (typeof window === 'undefined') return defaultValue
    return localStorage.getItem(key) || defaultValue
  }

  const getServerSnapshot = () => defaultValue

  const subscribe = (callback: () => void) => {
    window.addEventListener('storage', callback)
    return () => window.removeEventListener('storage', callback)
  }

  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot)
}

// Custom hook to get system dark mode preference
function useSystemDarkMode() {
  const getSnapshot = () => {
    if (typeof window === 'undefined') return false
    return window.matchMedia('(prefers-color-scheme: dark)').matches
  }

  const getServerSnapshot = () => false

  const subscribe = (callback: () => void) => {
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)')
    mediaQuery.addEventListener('change', callback)
    return () => mediaQuery.removeEventListener('change', callback)
  }

  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot)
}

// Custom hook to track mount status without state
function useMounted() {
  const mountedRef = useRef(false)

  useEffect(() => {
    mountedRef.current = true
    return () => {
      mountedRef.current = false
    }
  }, [])

  // For initial render detection, use useSyncExternalStore
  const getSnapshot = () => mountedRef.current
  const getServerSnapshot = () => false
  const subscribe = (callback: () => void) => {
    // Trigger callback on next frame after mount
    const id = requestAnimationFrame(callback)
    return () => cancelAnimationFrame(id)
  }

  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot)
}

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const storedTheme = useLocalStorage('theme', 'system') as ThemeMode
  const systemDark = useSystemDarkMode()
  const mounted = useMounted()

  // Calculate isDark based on stored theme and system preference
  const isDark = storedTheme === 'system' ? systemDark : storedTheme === 'dark'

  // Update document class when isDark changes
  useEffect(() => {
    if (mounted) {
      document.documentElement.classList.toggle('dark', isDark)
    }
  }, [isDark, mounted])

  // Toggle between light and dark
  const toggleTheme = () => {
    const newMode: ThemeMode = isDark ? 'light' : 'dark'
    localStorage.setItem('theme', newMode)
    // Trigger storage event for useSyncExternalStore
    window.dispatchEvent(new Event('storage'))
  }

  // Set specific theme
  const setTheme = (newMode: ThemeMode) => {
    localStorage.setItem('theme', newMode)
    window.dispatchEvent(new Event('storage'))
  }

  // Ant Design theme configuration - sử dụng Inter font
  const antTheme = useMemo(
    () => ({
      algorithm: isDark ? theme.darkAlgorithm : theme.defaultAlgorithm,
      token: {
        colorPrimary: '#3B82F6',
        colorSuccess: '#10B981',
        colorWarning: '#F59E0B',
        colorError: '#EF4444',
        colorInfo: '#3B82F6',
        borderRadius: 8,
        // Sử dụng Inter font cho Ant Design - hiện đại và mềm mại
        fontFamily: "var(--font-inter), system-ui, -apple-system, 'Segoe UI', sans-serif",
        fontSize: 14,
        lineHeight: 1.5715,
      },
      components: {
        Button: {
          fontWeight: 500,
          controlHeight: 40,
          controlHeightLG: 48,
          controlHeightSM: 32,
          paddingContentHorizontal: 20,
        },
        Input: {
          controlHeight: 44,
          controlHeightLG: 52,
          paddingBlock: 10,
          paddingInline: 14,
        },
        Select: {
          controlHeight: 44,
        },
        Modal: {
          borderRadiusLG: 16,
        },
        Card: {
          borderRadiusLG: 16,
        },
        Tag: {
          borderRadiusSM: 6,
        },
      },
    }),
    [isDark]
  )

  // Prevent flash of unstyled content
  if (!mounted) {
    return null
  }

  return (
    <ThemeContext.Provider value={{ mode: storedTheme, isDark, toggleTheme, setTheme }}>
      <ConfigProvider theme={antTheme}>{children}</ConfigProvider>
    </ThemeContext.Provider>
  )
}

export function useTheme() {
  const context = useContext(ThemeContext)
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider')
  }
  return context
}
