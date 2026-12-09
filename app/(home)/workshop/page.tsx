import type { Metadata } from 'next'
import Link from 'next/link'
import { HEADING, HomeFooter } from '@/components/home/home-sections'
import { FocusMark } from '@/components/workshop/focus-mark'
import {
  BANNER_TITLE,
  BannerShade,
  CreatedBy,
  WORKSHOP_BANNER,
  WORKSHOP_BUTTON,
} from '@/components/workshop/workshop-parts'

export const metadata: Metadata = {
  title: '워크숍 프로그램 | Community for Swift Students',
  description: 'Community for Swift Students가 직접 만든 워크숍 프로그램입니다',
}

const DESCRIPTION =
  'Focus & Shot은 앱의 기능이나 화면을 설계하기 전에 사용자에게 전할 가치와 핵심 경험을 먼저 찾는 워크숍입니다. 가치를 한 문장으로 정리하고, 그 가치가 일어나는 순간을 한 장면으로 만듭니다'

function FocusAndShotCard() {
  return (
    <Link
      className={`flex flex-col items-center justify-center gap-6 rounded-[32px] px-5 py-10 text-center transition-opacity hover:opacity-90 md:min-h-[460px] md:py-12 ${WORKSHOP_BANNER}`}
      href="/workshop/focus-and-shot"
    >
      <BannerShade />
      <span className="relative flex flex-col items-center gap-1">
        <span className="font-bold text-sm text-white leading-5">아이디어 실습 워크숍</span>
        <CreatedBy className="text-white/90" />
      </span>
      <FocusMark className="size-[88px] md:size-[120px]" />
      <span className="relative flex flex-col items-center gap-2">
        <h2 className={`${BANNER_TITLE} text-white`}>Focus & Shot</h2>
        <span className="text-base text-white/85 leading-6 md:text-lg md:leading-7">
          기능보다 가치를 먼저 찾는 <br className="md:hidden" />
          아이디어 워크숍
        </span>
        <span className="mt-1 max-w-[560px] text-base text-white/85 leading-6">{DESCRIPTION}</span>
      </span>
      <span className={`${WORKSHOP_BUTTON} relative self-center`}>자세히 보기</span>
    </Link>
  )
}

export default function WorkshopPage() {
  return (
    <main className="flex flex-1 flex-col break-keep">
      <section
        aria-labelledby="workshop-heading"
        className="mx-auto flex w-full max-w-[1120px] flex-col gap-8 px-4 pt-8 pb-12 md:gap-12 md:px-6 md:pt-12 md:pb-16"
      >
        <div className="flex flex-col gap-3">
          <h1 className={HEADING} id="workshop-heading">
            워크숍 프로그램
          </h1>
          <p className="text-base text-fd-muted-foreground leading-6 md:text-lg md:leading-7">
            Community for Swift Students가 <br className="md:hidden" />
            직접 만든 워크숍 프로그램입니다
          </p>
        </div>
        <FocusAndShotCard />
      </section>

      <HomeFooter />
    </main>
  )
}
