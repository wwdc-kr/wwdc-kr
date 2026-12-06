import type { BaseLayoutProps } from 'fumadocs-ui/layouts/shared'
import Link from 'next/link'

export const baseOptions: BaseLayoutProps = {
  nav: {
    title: (
      <span className="flex items-center gap-2">
        {/* 흰색 로고를 마스크로 써서 글자색을 따라가요 */}
        <span
          aria-hidden="true"
          className="inline-block size-6 bg-current [mask:url(/logo-swift-white.svg)_center/contain_no-repeat]"
        />
        Community for Swift Students
      </span>
    ),
  },
  // 사이트를 다크 모드로 고정해서 전환 버튼은 숨겨요
  themeSwitch: { enabled: false },
  links: [
    { type: 'main', text: '소개', url: '/docs', active: 'nested-url' },
    { type: 'main', text: '행사', url: '/events', active: 'nested-url' },
    { type: 'main', text: 'Swift Students Cafe', url: '/#cafe', active: 'none' },
    { type: 'main', text: 'SSC 가이드', url: '/docs/applying', active: 'none' },
    { type: 'main', text: '수상작', url: '/#winner-apps-heading', active: 'none' },
    {
      type: 'custom',
      secondary: true,
      on: 'nav',
      children: (
        <Link
          className="inline-flex h-8 items-center rounded-full bg-white px-3.5 font-bold text-black text-sm transition-colors hover:bg-white/85"
          href="/#channels"
        >
          참여하기
        </Link>
      ),
    },
  ],
}
