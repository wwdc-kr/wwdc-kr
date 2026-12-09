import type { BaseLayoutProps } from 'fumadocs-ui/layouts/shared'
import Link from 'next/link'

export const baseOptions: BaseLayoutProps = {
  nav: {
    title: (
      <span className="flex items-center gap-2">
        {/* 흰색 로고를 마스크로 써서 글자색을 따라가요 */}
        <span
          aria-hidden="true"
          className="inline-block size-6 flex-none bg-current [mask:url(/logo-swift-white.svg)_center/contain_no-repeat]"
        />
        Community for Swift Students
      </span>
    ),
  },
  // 사이트를 다크 모드로 고정해서 전환 버튼은 숨겨요
  themeSwitch: { enabled: false },
  // 창 폭이 좁을 때 메뉴 글자가 두 줄로 꺾이지 않게 해요
  links: [
    { type: 'main', text: <span className="whitespace-nowrap">소개</span>, url: '/ssc-guide', active: 'url' },
    {
      type: 'main',
      text: <span className="whitespace-nowrap">워크숍</span>,
      url: '/workshop',
      active: 'nested-url',
    },
    { type: 'main', text: <span className="whitespace-nowrap">행사</span>, url: '/events', active: 'nested-url' },
    {
      type: 'main',
      text: <span className="whitespace-nowrap">Swift Students Cafe</span>,
      url: '/#cafe',
      active: 'none',
    },
    {
      type: 'main',
      text: <span className="whitespace-nowrap">수상작</span>,
      url: '/#winner-apps-heading',
      active: 'none',
    },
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
