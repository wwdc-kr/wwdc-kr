import Link from 'next/link'
import { DISCORD_URL, GITHUB_URL, INSTAGRAM_URL } from '@/lib/links'

export const SECTION = 'mx-auto w-full max-w-[1120px] px-4 py-12 md:px-6 md:py-16'
export const HEADING = 'font-bold text-[28px] text-[#EBEBEB] leading-tight tracking-[-0.6px] md:text-[34px]'

/** 자리 표시: 실제 사진·후기가 정해지면 바꿔요 */
const PHOTOS = [
  '[Swift Students Cafe 서울 · 2026년 2월]',
  '[SSC 시작하기 · 2026년 1월]',
  '[Swift Students Cafe 포항 · 2026년 6월]',
  '[WWDC26 워치 파티]',
] as const

const QUOTES = [
  { quote: '[실제 참가자 후기 · ‘처음이었는데…’ 같은 입문자 목소리]', by: '[이름 · 행사명 · 첫 참가]' },
  { quote: '[실제 참가자 후기 · ‘처음이었는데…’ 같은 입문자 목소리]', by: '[이름 · 행사명 · 첫 참가]' },
  { quote: '[실제 참가자 후기 · ‘처음이었는데…’ 같은 입문자 목소리]', by: '[이름 · 행사명]' },
] as const

/** 현장 사진과 참가 후기. 승인 전 제안이라 배지를 달고 자리 표시로 채워요 */
export function StoriesBlock() {
  return (
    <section aria-labelledby="stories-heading" className={SECTION}>
      <div className="mb-6 flex flex-col items-start gap-2">
        <span className="rounded-full border border-fd-muted-foreground border-dashed px-2.5 py-[3px] text-fd-muted-foreground text-xs">
          제안 · 승인 전
        </span>
        <h2 className={HEADING} id="stories-heading">
          현장 사진과 참가 후기
        </h2>
      </div>
      <ul className="grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-6">
        {PHOTOS.map((caption) => (
          <li
            className="flex aspect-[250/196] items-end overflow-hidden rounded-2xl bg-[#212121] p-3 max-md:aspect-[165/122]"
            key={caption}
          >
            <span className="truncate rounded-xl bg-[#1A1A1A] px-2 py-1 text-fd-muted-foreground text-xs">
              {caption}
            </span>
          </li>
        ))}
      </ul>
      <ul className="mt-6 grid gap-4 md:grid-cols-3 md:gap-6">
        {QUOTES.map(({ quote, by }, index) => (
          // 자리 표시라 문구가 같아서 순서로 구분해요
          <li className="flex flex-col gap-4 rounded-[20px] bg-[#191919] p-6" key={index}>
            <p className="break-keep text-[17px] text-fd-muted-foreground leading-6">“{quote}”</p>
            <p className="text-[13px] text-fd-muted-foreground leading-[21px]">{by}</p>
          </li>
        ))}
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
      <span className="font-bold text-[#6AA6FF] text-sm leading-5 group-hover:underline">{action} ›</span>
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
