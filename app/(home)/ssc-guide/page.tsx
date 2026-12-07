import type { Metadata } from 'next'
import { UpcomingEventCard } from '@/components/home/hero'
import { ChannelCard, HEADING, HomeFooter, SECTION } from '@/components/home/home-sections'
import { Schedule, type ScheduleItem } from '@/components/ssc-guide/schedule'
import { getEventButtonColors } from '@/lib/event-colors'
import { EVENTS, todayInSeoul } from '@/lib/events'
import { DISCORD_URL, INSTAGRAM_URL } from '@/lib/links'

export const metadata: Metadata = {
  title: '소개 | Community for Swift Students',
  description: 'Community for Swift Students 소개와 Swift Student Challenge 참가 자격, 제출 조건, 연간 일정, 준비 자료',
}

const APPLE_SSC_URL = 'https://developer.apple.com/kr/swift-student-challenge/'
const SUBMISSIONS_URL = 'https://github.com/wwdc-kr/submissions'
const TALKS_URL = 'https://github.com/wwdc-kr/community-for-swift-students'
const SCHOLARS_URL = 'https://www.wwdcscholars.com/'

/** swift.org 의 Swift 로고(새 모양)에서 새 path 만 가져왔어요 */
const SWIFT_BIRD_PATH =
  'M33.216 22.812 33.213 22.809C33.266 22.628 33.321 22.448 33.367 22.263 35.359 14.326 30.498 4.941 22.27 0 25.875 4.888 27.47 10.809 26.053 15.987 25.927 16.448 25.775 16.892 25.607 17.323 25.425 17.203 25.195 17.067 24.887 16.897 24.887 16.897 16.703 11.844 7.832 2.905 7.599 2.67 12.561 9.998 18.195 15.949 15.54 14.46 8.145 9.08 3.463 4.794 4.039 5.754 4.722 6.677 5.475 7.567 9.384 12.525 14.483 18.642 20.592 23.34 16.3 25.967 10.235 26.171 4.197 23.343 2.719 22.649 1.313 21.81 0 20.839 2.556 24.927 6.492 28.455 11.283 30.513 16.997 32.97 22.679 32.803 26.91 30.554L26.907 30.559C26.927 30.547 26.952 30.534 26.972 30.522 27.145 30.428 27.318 30.332 27.486 30.232 29.519 29.177 33.535 28.107 35.691 32.3 36.219 33.327 37.34 27.888 33.216 22.812Z'

function SwiftLogo({ className }: { className: string }) {
  return (
    <svg aria-hidden="true" className={className} fill="currentColor" viewBox="-5 -7 48 48">
      <path d={SWIFT_BIRD_PATH} />
    </svg>
  )
}

const ELIGIBILITY = [
  {
    label: '다음 중 하나',
    items: [
      '학교에 재학 중이거나 졸업한 지 90일 이내(Apple Developer Academy 포함)',
      'STEM 교육 과정에 참여 중',
      '고등학교 졸업 후 6개월 이내에 진학 예정',
    ],
  },
  { label: '공통 조건', items: ['개발자로 정규직 근무 중이 아님', 'Apple 개발자로 무료 등록'] },
] as const

const CONDITIONS = [
  { label: '제출 형식', value: 'Xcode 앱 또는\n앱 플레이그라운드' },
  { label: '경험 시간', value: '3분 안에 경험' },
  { label: '네트워크', value: '오프라인에서 동작' },
] as const

const REWARDS = [
  { label: '모든 수상자', value: 'Apple Developer Program 1년 멤버십 · 기념품' },
  { label: '우수 수상자(Distinguished Winner)', value: '쿠퍼티노 Apple 초청(항공·숙박 포함)' },
] as const

/** 행사 목록에 Asia Student App Challenge 가 있으면 그 링크로, 없으면 행사 페이지로 */
function asiaChallengeUrl() {
  return EVENTS.find((event) => event.title.startsWith('Asia Student App Challenge'))?.url ?? '/events'
}

function schedule(): ScheduleItem[] {
  return [
    {
      period: '12월',
      year: '2026',
      title: 'Asia Student App Challenge',
      description: 'CSS 행사',
      link: { label: '자세히 보기 ›', href: asiaChallengeUrl() },
      now: { from: '12-01', to: '12-31' },
    },
    {
      period: '12월–2월',
      year: '2026–2027',
      title: 'Apple 온라인 세션',
      description: '12월 10일 · 1월 14일 · 2월 4일 · Apple 주최',
      now: { from: '01-01', to: '02-07' },
    },
    {
      period: '2월 8–28일',
      year: '2027',
      title: '제출',
      description: '마감 한국 시간 3월 1일 오후 4시 59분',
      link: { label: 'Apple 공식 페이지 ↗', href: APPLE_SSC_URL },
      now: { from: '02-08', to: '02-29' },
    },
    {
      period: '3월–4월',
      year: '2027',
      title: '결과 발표',
      description: '결과는 Apple 제출 페이지에서 확인',
      now: { from: '03-01', to: '05-31' },
    },
    {
      period: '6월',
      year: '2027',
      title: 'WWDC',
      description: '수상자 발표 행사',
      now: { from: '06-01', to: '06-30' },
    },
  ]
}

/** 제목과 값 두 줄짜리 카드 (제출 조건, 수상 혜택) */
function ConditionCard({ label, value, className = 'p-5' }: { label: string; value: string; className?: string }) {
  return (
    <li className={`flex flex-col gap-2 rounded-[18px] bg-[#191919] ${className}`}>
      <span className="font-bold text-fd-muted-foreground text-sm leading-5">{label}</span>
      <span className="whitespace-pre-line font-bold text-[#EBEBEB] text-base leading-6">{value}</span>
    </li>
  )
}

/** 커뮤니티 소개(머리말)와 SSC 배너 */
function Banner() {
  return (
    <section
      aria-labelledby="about-heading"
      className="mx-auto flex w-full max-w-[1120px] flex-col gap-8 px-4 pt-8 pb-12 md:gap-12 md:px-6 md:pt-12 md:pb-16"
    >
      <div className="flex flex-col gap-3">
        <h1 className={HEADING} id="about-heading">
          Community for <br className="md:hidden" />
          Swift Students
        </h1>
        <p className="flex flex-col text-base text-fd-muted-foreground leading-6 md:text-lg md:leading-7">
          {/* 휴대폰에서는 문장마다 의미 단위로 한 번 더 나눠요 */}
          <span>
            Swift Student Challenge 수상자들이 <br className="md:hidden" />
            운영하는 학생 개발자 커뮤니티입니다
          </span>
          <span>
            행사를 열고 디스코드에서 <br className="md:hidden" />
            스터디와 챌린지 소식을 나눕니다
          </span>
        </p>
      </div>
      <section
        aria-labelledby="ssc-heading"
        className="flex h-[420px] flex-col justify-center gap-5 rounded-[32px] bg-[linear-gradient(to_right_bottom,#33B6E8_0%,#3B3CC4_50%,#1C0F5E_100%)] p-5 text-white md:h-[460px] md:p-12"
      >
        <SwiftLogo className="size-10 md:size-12" />
        <div className="flex flex-col gap-3">
          <h2
            className="font-black text-[36px] leading-[1.15] tracking-[-1px] md:text-[64px] md:leading-none md:tracking-[-2px]"
            id="ssc-heading"
          >
            Swift Student <br className="md:hidden" />
            Challenge
          </h2>
          <p className="text-base text-white/85 leading-6 md:text-lg md:leading-7">
            Apple이 학생 개발자를 위해 <br className="md:hidden" />
            매년 여는 챌린지
          </p>
        </div>
        <dl className="flex flex-col gap-1 md:flex-row md:gap-7">
          <div className="flex items-baseline gap-2">
            <dt className="text-[15px] text-white/75">주관</dt>
            <dd className="font-bold text-base">Apple</dd>
          </div>
          <div className="flex items-baseline gap-2">
            <dt className="text-[15px] text-white/75">지원 기간</dt>
            <dd className="font-bold text-base">2027년 2월 8–28일</dd>
          </div>
        </dl>
        <a
          className="inline-flex h-11 items-center self-start rounded-full bg-white px-[22px] font-bold text-black text-sm transition-colors hover:bg-white/85"
          href={APPLE_SSC_URL}
          rel="noopener noreferrer"
          target="_blank"
        >
          더 알아보기 ↗
        </a>
      </section>
    </section>
  )
}

export default async function SscGuidePage() {
  const buttonColors = await getEventButtonColors()
  const initialToday = todayInSeoul()

  return (
    <main className="flex flex-1 flex-col break-keep">
      <Banner />

      <section aria-labelledby="eligibility-heading" className={SECTION}>
        <h2 className={`${HEADING} mb-6`} id="eligibility-heading">
          참가 자격
        </h2>
        <dl className="rounded-[18px] bg-[#191919] px-5 py-2 md:px-6">
          {ELIGIBILITY.map((group) => (
            <div
              className="flex flex-col gap-1 border-white/10 border-b py-4 last:border-b-0 md:flex-row md:gap-4"
              key={group.label}
            >
              <dt className="font-bold text-fd-muted-foreground text-sm leading-5 md:w-40 md:flex-none">
                {group.label}
              </dt>
              <dd className="flex flex-col text-[#EBEBEB] text-[15px] leading-[22px]">
                {group.items.map((item) => (
                  <span key={item}>{item}</span>
                ))}
              </dd>
            </div>
          ))}
        </dl>
      </section>

      <section aria-labelledby="conditions-heading" className={SECTION}>
        <h2 className={`${HEADING} mb-6`} id="conditions-heading">
          제출 조건
        </h2>
        <ul className="grid gap-3 md:grid-cols-3 md:gap-4">
          {CONDITIONS.map((condition) => (
            <ConditionCard key={condition.label} {...condition} />
          ))}
        </ul>
      </section>

      <section aria-labelledby="schedule-heading" className={SECTION}>
        <h2 className={`${HEADING} mb-6`} id="schedule-heading">
          연간 일정
        </h2>
        <Schedule initialToday={initialToday} items={schedule()} />
      </section>

      <section aria-labelledby="rewards-heading" className={SECTION}>
        <h2 className={`${HEADING} mb-6`} id="rewards-heading">
          수상 혜택
        </h2>
        <ul className="grid gap-3 md:grid-cols-2 md:gap-4">
          {REWARDS.map((reward) => (
            <ConditionCard key={reward.label} {...reward} />
          ))}
        </ul>
        <p className="mt-6 text-[13px] text-fd-muted-foreground leading-[21px]">
          수상은 최대 3번, 우수 수상은 1번까지 가능합니다
        </p>
      </section>

      <section aria-labelledby="resources-heading" className={SECTION}>
        <h2 className={`${HEADING} mb-6`} id="resources-heading">
          준비 자료
        </h2>
        <ul className="grid gap-3 md:grid-cols-2 md:gap-4">
          <li>
            <ChannelCard
              action="열기"
              description="github.com/wwdc-kr/submissions"
              href={SUBMISSIONS_URL}
              name="한국 수상작"
            />
          </li>
          <li>
            <ChannelCard
              action="열기"
              description="github.com/wwdc-kr/community-for-swift-students"
              href={TALKS_URL}
              name="지난 행사 발표 자료"
            />
          </li>
        </ul>
      </section>

      <section aria-labelledby="winners-heading" className={SECTION}>
        <h2 className={`${HEADING} mb-6`} id="winners-heading">
          수상자 안내
        </h2>
        <ul className="grid gap-3 md:grid-cols-2 md:gap-4">
          <li>
            <ChannelCard
              action="안내 보기"
              description="수상자는 메시지를 보내주시면 초대 안내를 드립니다"
              href={INSTAGRAM_URL}
              name="GitHub Organization 초대"
            />
          </li>
          <li>
            <ChannelCard action="열기 ↗" description="wwdcscholars.com" href={SCHOLARS_URL} name="전 세계 수상자" />
          </li>
        </ul>
      </section>

      <section aria-labelledby="together-heading" className={SECTION}>
        <h2 className={`${HEADING} mb-6`} id="together-heading">
          함께 준비하기
        </h2>
        <div className="flex flex-col gap-3 md:grid md:grid-cols-3 md:items-start md:gap-4">
          <UpcomingEventCard buttonColors={buttonColors} className="md:col-span-2" initialToday={initialToday} />
          <div>
            <ChannelCard action="들어가기" description="스터디와 챌린지 소식" href={DISCORD_URL} name="디스코드" />
          </div>
        </div>
      </section>

      <HomeFooter />
    </main>
  )
}
