import { User, Users } from 'lucide-react'
import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { HEADING, HomeFooter, SECTION } from '@/components/home/home-sections'
import { DurationClocks } from '@/components/workshop/duration-clocks'
import { FocusMark } from '@/components/workshop/focus-mark'
import {
  BANNER_TITLE,
  BannerShade,
  CreatedBy,
  FOCUS_STACK,
  REVEAL_AFTER_FOCUS,
  WORKSHOP_ACCENT_TEXT,
  WORKSHOP_BANNER,
  WorkshopContact,
} from '@/components/workshop/workshop-parts'

export const metadata: Metadata = {
  title: 'Focus & Shot | Community for Swift Students',
  description: '기능보다 가치를 먼저 찾는 아이디어 워크숍',
}

interface Step {
  name: string
  title: string
  description: string
  points?: readonly string[]
}

const STEPS: readonly Step[] = [
  {
    name: 'FOCUS',
    title: '가치 문장 만들기',
    description:
      '누가, 언제, 무엇을, 왜. 네 빈칸을 채워 가치 문장을 완성합니다. 기능이 아니라 가치를 적었는지 스스로 점검합니다',
  },
  {
    name: 'SHOT',
    title: '한 장면 만들기',
    description:
      '가치가 일어나는 순간을 16:9 한 장면으로 만듭니다. Image Playground를 쓰거나, 프롬프트를 복사해 평소 쓰는 AI 서비스에서 만든 이미지를 가져옵니다',
  },
  {
    name: 'REFLECTION',
    title: '돌아보기',
    description: '문장과 장면을 나란히 놓고 세 가지 질문에 답합니다',
    points: [
      '가치가 장면에 잘 드러나는지',
      '처음 아이디어에서 무엇이 달라졌는지',
      '반드시 구현해야 하는 것은 무엇인지',
    ],
  },
  {
    name: 'CARD',
    title: '카드로 마무리',
    description: '문장과 장면을 담은 Focus & Shot 카드를 만듭니다. 이미지로 내보내 공유할 수 있습니다',
  },
]

const OUTCOMES = [
  { label: '가치 문장', value: '내 앱이 사용자에게 주는 가치를 담은 한 문장' },
  { label: '장면 이미지', value: '그 가치가 일어나는 순간을 담은 16:9 이미지' },
  { label: 'Focus & Shot 카드', value: '문장과 장면을 한 장에 담은 카드 이미지' },
] as const

const STEP_NUMBER_WIDTH = 2

/** 진행 정보 사실 카드: 이름은 회색, 내용은 세로 가운데 */
const FACT_CARD = 'flex flex-col items-center justify-center gap-3 rounded-[18px] bg-[#191919] p-5 text-center'
const FACT_LABEL = 'font-bold text-fd-muted-foreground text-sm leading-5'

/** 제목과 설명으로 된 설명 카드 (얻을 수 있는 것) */
function InfoCard({ label, value }: { label: string; value: string }) {
  return (
    <li className="flex flex-col items-center gap-2 rounded-[18px] bg-[#191919] p-5 text-center">
      <span className="font-bold text-[#EBEBEB] text-lg leading-7">{label}</span>
      <span className="text-fd-muted-foreground text-sm leading-5">{value}</span>
    </li>
  )
}

/** 배너 안 글자는 마크가 초점을 맞춘 뒤 나타나요. 설명은 배너 밖 어두운 바탕에 둬요 */
function Header() {
  return (
    <section
      aria-labelledby="focus-and-shot-heading"
      className="mx-auto flex w-full max-w-[1120px] flex-col gap-6 px-4 pt-8 pb-12 md:gap-8 md:px-6 md:pt-12 md:pb-16"
    >
      <div
        className={`group/banner flex min-h-[360px] flex-col items-center justify-center rounded-[32px] px-5 py-10 text-center md:min-h-[460px] ${WORKSHOP_BANNER}`}
        data-focus-banner
      >
        <BannerShade />
        <div className={`${FOCUS_STACK} gap-5 md:gap-7`} data-focus-stack>
          <span className={`relative flex flex-col items-center gap-1 ${REVEAL_AFTER_FOCUS}`}>
            <span className="font-bold text-sm text-white leading-5">아이디어 실습 워크숍</span>
            <CreatedBy className="text-white/90" linked />
          </span>
          <FocusMark className="size-24 md:size-[140px]" />
          <span className={`relative flex flex-col items-center gap-2 ${REVEAL_AFTER_FOCUS}`}>
            <h1 className={`${BANNER_TITLE} text-white`} id="focus-and-shot-heading">
              Focus & Shot
            </h1>
            <span className="font-bold text-lg text-white/85 leading-7 md:text-xl">
              기능보다 가치를 먼저 찾는 <br className="md:hidden" />
              아이디어 워크숍
            </span>
          </span>
        </div>
      </div>
      <div className="mx-auto flex max-w-[720px] flex-col items-center text-center">
        <p className="text-base text-fd-muted-foreground leading-7">
          Focus & Shot은 학생 개발자가 기능이나 화면을 설계하기 전에, 사용자에게 전할 가치와 핵심 경험을 먼저 찾도록
          돕는 워크숍입니다. 앱 없이도 진행할 수 있고, Focus & Shot 앱으로 혼자 진행해 볼 수도 있습니다
        </p>
      </div>
    </section>
  )
}

function Steps() {
  return (
    <section aria-labelledby="steps-heading" className={`${SECTION} text-center`}>
      <h2 className={`${HEADING} mb-6`} id="steps-heading">
        네 단계로 진행합니다
      </h2>
      <ol className="grid gap-3 md:grid-cols-4 md:gap-4">
        {STEPS.map((step, index) => (
          <li className="flex flex-col items-center gap-2 rounded-[18px] bg-[#191919] p-5" key={step.name}>
            <span className={`font-bold text-sm leading-5 ${WORKSHOP_ACCENT_TEXT}`}>
              {String(index + 1).padStart(STEP_NUMBER_WIDTH, '0')} · {step.name}
            </span>
            <h3 className="font-bold text-[#EBEBEB] text-lg leading-7">{step.title}</h3>
            <p className="text-fd-muted-foreground text-sm leading-[22px]">{step.description}</p>
            {step.points ? (
              <ul className="flex flex-col text-fd-muted-foreground text-sm leading-[22px]">
                {step.points.map((point) => (
                  <li key={point}>{point}</li>
                ))}
              </ul>
            ) : null}
          </li>
        ))}
      </ol>
    </section>
  )
}

const APP_STORE_URL = 'https://apps.apple.com/app/id6843921022'

function AppInfo() {
  return (
    <section aria-labelledby="app-heading" className={SECTION}>
      <div className="flex flex-col items-center gap-4 rounded-[32px] border border-white/10 bg-[#0B0B0F] p-6 text-center md:p-8">
        <Image
          alt=""
          className="size-16 rounded-[15px] md:size-20 md:rounded-[18px]"
          height={256}
          src="/workshop/focus-and-shot/app-icon.png"
          width={256}
        />
        <div className="flex flex-col items-center gap-2">
          <h2 className="font-bold text-[#EBEBEB] text-xl leading-7" id="app-heading">
            Focus & Shot
          </h2>
          <p className="text-[#EBEBEB] text-base leading-6">
            워크숍은 Focus & Shot 앱으로도 혼자 진행해 볼 수 있습니다.
            <br />
            로그인이 없고, 작성한 내용은 기기 안에만 저장됩니다
          </p>
          <p className="mt-1 flex flex-col text-sm leading-5">
            <span className="font-bold text-[#EBEBEB]">iPhone, iPad, Mac</span>
            <span className="text-fd-muted-foreground">iOS·iPadOS·macOS 26 이상</span>
          </p>
          <a
            className="mt-3 inline-flex h-11 items-center rounded-xl bg-white px-5 font-bold text-[#121212] text-base transition-colors hover:bg-white/85"
            href={APP_STORE_URL}
            rel="noopener noreferrer"
            target="_blank"
          >
            App Store에서 다운로드
          </a>
          <Link
            className="mt-1 font-bold text-[#6AA6FF] text-sm leading-5 hover:underline"
            href="/workshop/focus-and-shot/privacy"
          >
            개인정보 처리방침 ›
          </Link>
        </div>
      </div>
    </section>
  )
}

export default function FocusAndShotPage() {
  return (
    <main className="flex flex-1 flex-col break-keep">
      <Header />
      <Steps />

      <section aria-labelledby="outcomes-heading" className={`${SECTION} text-center`}>
        <h2 className={`${HEADING} mb-3`} id="outcomes-heading">
          워크숍에서 얻을 수 있는 것
        </h2>
        <p className="mx-auto mb-6 max-w-[720px] text-center text-base text-fd-muted-foreground leading-7">
          훌륭한 앱은 아이디어만으로 만들어지지 않습니다. <br className="hidden md:block" />
          사용자에게 전하는 핵심 경험과 실질적인 가치가 있어야 훌륭한 앱이 됩니다
        </p>
        <ul className="grid gap-3 md:grid-cols-3 md:gap-4">
          {OUTCOMES.map((outcome) => (
            <InfoCard key={outcome.label} {...outcome} />
          ))}
        </ul>
      </section>

      <section aria-labelledby="details-heading" className={`${SECTION} text-center`}>
        <h2 className={`${HEADING} mb-6`} id="details-heading">
          진행 정보
        </h2>
        {/* 카드 두 장은 1:2, 내용이 많은 시간 카드가 2칸 */}
        <ul className="grid gap-3 md:grid-cols-3 md:gap-4">
          <li className={FACT_CARD}>
            <span className={FACT_LABEL}>진행</span>
            <span className="flex gap-4 text-[#EBEBEB]">
              <User aria-hidden="true" className="size-7" strokeWidth={1.75} />
              <Users aria-hidden="true" className="size-7" strokeWidth={1.75} />
            </span>
            <span className="font-bold text-[#EBEBEB] text-base leading-6">
              개인 <span className="font-semibold text-fd-muted-foreground">또는</span> 팀
            </span>
          </li>
          <li className={`${FACT_CARD} md:col-span-2`}>
            <span className={FACT_LABEL}>시간</span>
            <DurationClocks />
          </li>
        </ul>
      </section>

      <AppInfo />

      <div className={SECTION}>
        <WorkshopContact />
      </div>

      <HomeFooter />
    </main>
  )
}
