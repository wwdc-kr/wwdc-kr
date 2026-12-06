import './global.css'
import 'katex/dist/katex.css'

import { SquircleNoScript } from '@squircle-js/react'
import { RootProvider } from 'fumadocs-ui/provider/next'
import type { Metadata } from 'next'
import type { ReactNode } from 'react'

const SITE_URL = 'https://wwdc.kr'
const OG_IMAGE = {
  url: '/og-main.png',
  width: 1280,
  height: 640,
  alt: 'Community for Swift Students 로고',
}

export const metadata: Metadata = {
  // 링크 미리보기(메신저·SNS)가 이미지를 찾을 수 있게 절대 주소의 기준을 정해요. 없으면 localhost 로 나가요
  metadataBase: new URL(SITE_URL),
  title: '🇰🇷 Community for Swift Students & WWDC Winners Korea',
  description: 'Apple WWDC Scholarship 수상자들이 모여 Swift를 공부하는 학생들을 위한 커뮤니티를 만들어가고 있습니다.',
  openGraph: {
    title: '🇰🇷 Community for Swift Students',
    description:
      'Apple WWDC Scholarship 수상자들이 모여 Swift를 공부하는 학생들을 위한 커뮤니티를 만들어가고 있습니다.',
    type: 'website',
    locale: 'ko_KR',
    siteName: 'WWDC KR',
    images: [OG_IMAGE],
  },
  twitter: {
    card: 'summary_large_image',
    images: [OG_IMAGE],
  },
}

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <html lang="ko" suppressHydrationWarning>
      <head>
        <link
          as="style"
          crossOrigin="anonymous"
          href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/variable/pretendardvariable-dynamic-subset.min.css"
          rel="stylesheet"
        />
      </head>
      <body className="flex min-h-screen flex-col font-sans">
        <SquircleNoScript />
        <RootProvider
          search={{
            options: {
              type: 'static',
            },
          }}
          // 기기 설정과 관계없이 다크 모드로 고정해요
          theme={{ forcedTheme: 'dark', defaultTheme: 'dark' }}
        >
          {children}
        </RootProvider>
      </body>
    </html>
  )
}
