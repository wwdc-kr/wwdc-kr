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
  title: 'Community for Swift Students & WWDC Winners Korea',
  description: 'Apple WWDC Scholarship 수상자들이 모여 Swift를 공부하는 학생들을 위한 커뮤니티를 만들어가고 있습니다.',
  openGraph: {
    title: 'Community for Swift Students',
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
  // 탭 아이콘이에요. SVG 는 밝기에 따라 색이 바뀌고, SVG 를 못 쓰는 브라우저는 PNG 를 써요
  // SVG 파일이 커서 app/icon.svg 로 두면 Turbopack 빌드가 멈춰서, 아이콘을 public/ 에 두고 여기서 걸어요
  // favicon.ico 는 app/ 파일 규칙으로 함께 나가요
  icons: {
    icon: [
      { url: '/icon.svg', type: 'image/svg+xml' },
      { url: '/icon.png', type: 'image/png', sizes: '192x192' },
    ],
    apple: [{ url: '/apple-icon.png', sizes: '180x180' }],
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
          // 검색 결과가 잘 맞지 않아서 검색 버튼과 단축키를 꺼 두었어요
          search={{ enabled: false }}
          // 기기 설정과 관계없이 다크 모드로 고정해요
          theme={{ forcedTheme: 'dark', defaultTheme: 'dark' }}
        >
          {children}
        </RootProvider>
      </body>
    </html>
  )
}
