import Image from 'next/image'
import Link from 'next/link'
import { DISCORD_URL, GITHUB_URL, INSTAGRAM_URL } from '@/lib/links'

export const SECTION = 'mx-auto w-full max-w-[1120px] px-4 py-12 md:px-6 md:py-16'
export const HEADING = 'font-bold text-[28px] text-[#EBEBEB] leading-tight tracking-[-0.6px] md:text-[34px]'

/**
 * 원본은 '행사 이미지' 폴더에 있고, 줄여서 public/stories 에 두었어요 (1000×750)
 * 첫 사진은 두 칸을 차지해서 1600×600으로 잘랐어요. 11장 + 한 칸 더 = 데스크톱 4칸 × 3줄
 */
const PHOTOS = [
  { src: '/stories/2026-06-swift-students-cafe-pohang.jpg', caption: '포항 · 26년 6월' },
  { src: '/stories/2026-04-swift-students-cafe-tokyo.jpg', caption: '도쿄 · 26년 4월' },
  { src: '/stories/2026-04-swift-students-cafe-tokyo-2.jpg', caption: '도쿄 · 26년 4월' },
  { src: '/stories/2026-02-swift-students-cafe-seoul.jpg', caption: '서울 · 26년 2월' },
  { src: '/stories/2026-01-ssc-getting-started-seoul.jpg', caption: '서울 · 26년 1월' },
  { src: '/stories/2026-01-ssc-getting-started-tokyo.jpg', caption: '도쿄 · 26년 1월' },
  { src: '/stories/2026-01-ssc-getting-started-singapore.jpg', caption: '싱가포르 · 26년 1월' },
  { src: '/stories/2026-01-swift-students-cafe-founders-winners.jpg', caption: '도쿄 · 26년 1월' },
  { src: '/stories/2025-06-wwdc25-watch-party.jpg', caption: '서울 · 25년 6월' },
  { src: '/stories/2025-01-winners-day.jpg', caption: '서울 · 25년 1월' },
  { src: '/stories/2025-community-for-swift-students.jpg', caption: '서울 · 25년' },
] as const

/**
 * 행사 현장 사진
 * 높이는 칸 안의 빈 div 가 비율로 정해요. 칸(li) 자체에 aspect-ratio 를 주면 격자가 늘이는 브라우저(Safari 등)에서 납작해져요
 * 첫 사진은 두 칸. 데스크톱에서는 같은 줄 사진 높이에 맞춰 늘어나요
 */
export function StoriesBlock() {
  return (
    <section aria-labelledby="stories-heading" className={SECTION}>
      <h2 className={`${HEADING} mb-6`} id="stories-heading">
        현장 사진
      </h2>
      <ul className="grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-6">
        {PHOTOS.map(({ src, caption }, index) => {
          const featured = index === 0
          return (
            <li
              className={`relative overflow-hidden rounded-2xl bg-[#212121] ${featured ? 'col-span-2' : ''}`}
              key={src}
            >
              <div className={featured ? 'aspect-[165/61] md:hidden' : 'aspect-[165/122] md:aspect-[250/196]'} />
              <Image
                alt={caption}
                className="object-cover"
                fill
                sizes={featured ? '(min-width: 768px) 520px, 100vw' : '(min-width: 768px) 250px, 50vw'}
                src={src}
              />
              <span className="absolute bottom-3 left-3 max-w-[calc(100%-24px)] truncate rounded-lg bg-[rgba(0,0,0,0.6)] px-2 py-1 text-white text-xs">
                {caption}
              </span>
            </li>
          )
        })}
      </ul>
    </section>
  )
}

/** 링크가 정해지지 않은 채널은 '#' 자리 표시 */
const CHANNELS = [
  { name: '디스코드', description: '스터디와 챌린지 소식', action: '들어가기', href: DISCORD_URL },
  { name: '인스타그램', description: '새 행사를 가장 먼저', action: '팔로우', href: INSTAGRAM_URL },
  { name: 'Luma 캘린더', description: '구독하면 새 행사 알림', action: '구독하기', href: '#' },
  { name: 'GitHub', description: '수상작 코드와 제출작', action: '둘러보기', href: GITHUB_URL },
  { name: '파트너 문의', description: '장소·후원·공동 개최', action: '문의하기', href: '#' },
] as const

export interface ChannelCardProps {
  name: string
  description: string
  action: string
  href: string
}

/** 동작 문구가 이미 › 나 ↗ 로 끝나면 › 를 더 붙이지 않아요 */
const ENDS_WITH_ARROW = /[›↗]$/

/** 이름, 한 줄 설명, 파란 동작 링크로 된 카드. '#' 이면 자리 표시 */
export function ChannelCard({ name, description, action, href }: ChannelCardProps) {
  const external = href.startsWith('http')
  return (
    <a
      className="group flex h-full flex-col gap-3 rounded-[18px] bg-[#191919] p-5 transition-colors hover:bg-[#212121]"
      href={href}
      {...(external ? { rel: 'noopener noreferrer', target: '_blank' } : {})}
    >
      <span className="font-bold text-[#EBEBEB] text-lg leading-7">{name}</span>
      <span className="text-fd-muted-foreground text-sm leading-5">{description}</span>
      <span className="font-bold text-[#6AA6FF] text-sm leading-5 group-hover:underline">
        {ENDS_WITH_ARROW.test(action) ? action : `${action} ›`}
      </span>
    </a>
  )
}

export function ChannelsBlock() {
  return (
    <section aria-labelledby="channels-heading" className={`${SECTION} scroll-mt-16`} id="channels">
      <h2 className={`${HEADING} mb-6`} id="channels-heading">
        참여 채널
      </h2>
      <ul className="grid gap-3 md:grid-cols-5 md:gap-5">
        {CHANNELS.map((channel) => (
          <li key={channel.name}>
            <ChannelCard {...channel} />
          </li>
        ))}
      </ul>
    </section>
  )
}

export function HomeFooter() {
  return (
    <footer className="mt-4 border-fd-border border-t">
      <div className="mx-auto flex w-full max-w-[1120px] flex-col gap-2 px-4 pt-8 pb-12 text-[13px] leading-[21px] md:px-6">
        <p className="break-keep text-fd-muted-foreground">
          Community for Swift Students는 Apple과 관계없는 독립 학생 커뮤니티입니다. Apple, Swift, WWDC는 Apple Inc.의
          상표입니다
        </p>
        <p className="text-[#EBEBEB]">
          <Link className="hover:underline" href="/events/guidelines/code-of-conduct">
            행동강령
          </Link>
          {' · '}
          {/* 자리 표시: 문의 링크가 정해지면 바꿔요 */}
          <span>문의</span>
        </p>
      </div>
    </footer>
  )
}
