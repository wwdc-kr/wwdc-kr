import type { BaseLayoutProps } from 'fumadocs-ui/layouts/shared'

export const baseOptions: BaseLayoutProps = {
  nav: {
    title: (
      <span className="flex items-center gap-2">
        {/* 흰색 로고를 마스크로 써서 글자색을 따라가요. 라이트 모드에서도 보여요 */}
        <span
          aria-hidden="true"
          className="inline-block size-6 bg-current [mask:url(/logo-swift-white.svg)_center/contain_no-repeat]"
        />
        Community for Swift Students
      </span>
    ),
  },
  links: [
    {
      type: 'main',
      text: '톺아보기',
      url: '/docs',
      active: 'nested-url',
    },
    {
      type: 'main',
      text: '이벤트',
      url: '/events',
      active: 'nested-url',
    },
  ],
}
