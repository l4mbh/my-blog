// Root Layout
// Main layout wrapper với providers, navbar, footer

import type { Metadata, Viewport } from 'next'
import { Newsreader, Inter } from 'next/font/google'
import { AntdRegistry } from '@ant-design/nextjs-registry'
import { ThemeProvider } from '@/context/ThemeContext'
import AuthProvider from '@/components/providers/AuthProvider'
import { LoadingProvider } from '@/components/providers/LoadingProvider'
import Navbar from '@/components/layout/Navbar'
import Footer from '@/components/layout/Footer'
import './globals.css'

// Google Fonts với Next.js optimization
// Newsreader cho headings - elegant editorial feel
const newsreader = Newsreader({
  subsets: ['latin', 'vietnamese'],
  weight: ['400', '500', '600', '700'],
  style: ['normal', 'italic'],
  variable: '--font-newsreader',
  display: 'swap',
})

// Inter cho body & UI - modern, readable, mềm mại
const inter = Inter({
  subsets: ['latin', 'vietnamese'],
  weight: ['300', '400', '500', '600', '700'],
  variable: '--font-inter',
  display: 'swap',
})

// SEO Metadata
export const metadata: Metadata = {
  title: {
    default: 'My Blog - Personal Blog & Articles',
    template: '%s | My Blog',
  },
  description:
    'Chia sẻ kiến thức, trải nghiệm và những suy nghĩ về công nghệ, cuộc sống và nhiều hơn nữa.',
  keywords: ['blog', 'technology', 'programming', 'lifestyle', 'personal'],
  authors: [{ name: 'My Blog' }],
  creator: 'My Blog',
  publisher: 'My Blog',
  formatDetection: {
    email: false,
    telephone: false,
  },
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'),
  alternates: {
    canonical: '/',
  },
  openGraph: {
    type: 'website',
    locale: 'vi_VN',
    url: '/',
    title: 'My Blog - Personal Blog & Articles',
    description:
      'Chia sẻ kiến thức, trải nghiệm và những suy nghĩ về công nghệ, cuộc sống và nhiều hơn nữa.',
    siteName: 'My Blog',
    images: [
      {
        url: '/og-image.png',
        width: 1200,
        height: 630,
        alt: 'My Blog',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'My Blog - Personal Blog & Articles',
    description:
      'Chia sẻ kiến thức, trải nghiệm và những suy nghĩ về công nghệ, cuộc sống và nhiều hơn nữa.',
    images: ['/og-image.png'],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  verification: {
    google: 'your-google-verification-code',
  },
}

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#F8FAFC' },
    { media: '(prefers-color-scheme: dark)', color: '#0F172A' },
  ],
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="vi" suppressHydrationWarning className={`${newsreader.variable} ${inter.variable}`}>
      <body className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-slate-100 antialiased font-sans">
        <AuthProvider>
          <AntdRegistry>
            <ThemeProvider>
              <LoadingProvider>
                <Navbar />
                <main className="flex-1">{children}</main>
                <Footer />
              </LoadingProvider>
            </ThemeProvider>
          </AntdRegistry>
        </AuthProvider>
      </body>
    </html>
  )
}
