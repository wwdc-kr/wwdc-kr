import { HomeLayout } from 'fumadocs-ui/layouts/home'
import type { ReactNode } from 'react'
import { baseOptions } from '@/app/layout.config'

/** 이벤트 페이지는 랜딩페이지와 같은 상단 헤더만 쓰고 왼쪽 메뉴는 두지 않아요 */
export default function Layout({ children }: { children: ReactNode }) {
  return <HomeLayout {...baseOptions}>{children}</HomeLayout>
}
