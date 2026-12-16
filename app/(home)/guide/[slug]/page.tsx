import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import type { CSSProperties, ReactNode } from 'react'
import { SectionHeading } from '@/components/guide/section-heading'
import {
  durationMinutes,
  type EventGuide,
  type GuidePrep,
  type GuideProgramItem,
  getGuide,
  getGuideSlugs,
} from '@/lib/event-guides'
import { formatEventDate } from '@/lib/events'

/** 링크를 아는 사람만 여는 참가자 안내. 메뉴·홈·행사 페이지·검색·사이트맵 어디에도 연결하지 않아요 */

/** event-guides 폴더에 없는 주소는 404 */
export const dynamicParams = false

export function generateStaticParams() {
  return getGuideSlugs().map((slug) => ({ slug }))
}

interface Props {
  params: Promise<{ slug: string }>
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const guide = await getGuide((await params).slug)
  return {
    title: guide ? `참가자 안내 · ${guide.title}` : '참가자 안내',
    robots: { index: false, follow: false, googleBot: { index: false, follow: false } },
  }
}

const MAP_NAMES = { apple: 'Apple 지도', naver: '네이버 지도', google: 'Google 지도' } as const
const CARD = 'flex flex-col gap-2 rounded-[18px] bg-[#191919] p-6'
const LABEL = 'font-semibold text-[13px] text-fd-muted-foreground'
const VALUE = 'font-bold text-lg leading-[26px]'
const SUB = 'text-fd-muted-foreground text-sm leading-[21px]'
const H2 = 'mb-4 font-bold text-xl leading-7'
const BUTTON = 'inline-flex h-10 items-center rounded-xl px-4 font-bold text-sm transition-colors'
const BUTTON_PLAIN = `${BUTTON} bg-white/10 hover:bg-white/16`

function InfoCard({
  label,
  value,
  sub,
  children,
}: {
  label: string
  value?: string | null
  sub?: string | null
  children?: ReactNode
}) {
  return (
    <div className={CARD}>
      <span className={LABEL}>{label}</span>
      {value ? <span className={VALUE}>{value}</span> : null}
      {sub ? <span className={SUB}>{sub}</span> : null}
      {children}
    </div>
  )
}

function KeyFacts({ guide }: { guide: EventGuide }) {
  const cards = [
    <InfoCard key="date" label="일시" sub={guide.time} value={formatEventDate({ date: guide.date })} />,
    guide.checkin ? (
      <InfoCard key="checkin" label="체크인" sub={guide.checkin.note} value={guide.checkin.time} />
    ) : null,
    guide.place ? <InfoCard key="place" label="장소" sub={guide.place.detail} value={guide.place.name} /> : null,
    guide.codeOfConduct ? (
      <InfoCard key="coc" label="행동강령">
        <div className="mt-auto flex pt-2">
          <Link className={`${BUTTON} bg-white text-[#121212] hover:bg-white/85`} href={guide.codeOfConduct}>
            행동강령 보기
          </Link>
        </div>
      </InfoCard>
    ) : null,
  ].filter(Boolean)
  const columns = cards.length === 4 ? 'md:grid-cols-4' : 'md:grid-cols-3'
  return (
    <section className="pt-10">
      <div className={`grid grid-cols-1 gap-3 ${columns}`}>{cards}</div>
    </section>
  )
}

function Contact({ contact }: { contact: NonNullable<EventGuide['contact']> }) {
  return (
    <section className="pt-10">
      <SectionHeading className={H2} id="contact" level={2} title="문의" />
      <div className={`${CARD} gap-1`}>
        <span className={LABEL}>인스타그램 DM</span>
        <a
          className={`${VALUE} self-start text-[var(--accent)] hover:underline`}
          href={`https://instagram.com/${contact.instagram}`}
          rel="noopener noreferrer"
          target="_blank"
        >
          @{contact.instagram}
        </a>
        {contact.note ? <span className={SUB}>{contact.note}</span> : null}
        {contact.hashtags?.length ? (
          <>
            <span className={`${LABEL} mt-4`}>해시태그로 공유해요!</span>
            <div className="flex flex-wrap gap-1.5 pt-1">
              {contact.hashtags.map((tag) => (
                <span
                  className="rounded-full bg-[var(--accent-soft)] px-2.5 py-1 font-semibold text-[13px] text-[var(--accent)]"
                  key={tag}
                >
                  #{tag}
                </span>
              ))}
            </div>
          </>
        ) : null}
      </div>
    </section>
  )
}

function Directions({ place }: { place: NonNullable<EventGuide['place']> }) {
  const maps = Object.entries(place.maps ?? {}).filter((entry): entry is [keyof typeof MAP_NAMES, string] =>
    Boolean(entry[1])
  )
  const hasTransit = Boolean(place.transit?.length)
  return (
    <section className="pt-10">
      <SectionHeading className={H2} id="directions" level={2} title="오시는 길" />
      <div className={`grid grid-cols-1 gap-3 ${hasTransit ? 'md:grid-cols-[1fr_2fr]' : ''}`}>
        <InfoCard label="지도" sub={place.detail} value={place.name}>
          {maps.length ? (
            <div className="mt-auto flex flex-wrap gap-2 pt-2">
              {maps.map(([key, url]) => (
                <a className={BUTTON_PLAIN} href={url} key={key} rel="noopener noreferrer" target="_blank">
                  {MAP_NAMES[key]}
                </a>
              ))}
            </div>
          ) : null}
        </InfoCard>
        {hasTransit ? (
          <div className={CARD}>
            <span className={LABEL}>대중교통</span>
            <ol className="flex flex-col gap-3">
              {place.transit?.map((step) => (
                <li className="flex gap-3 text-[15px] leading-[23px]" key={`${step.line}-${step.text}`}>
                  <span className="-mt-px flex size-6 flex-none items-center justify-center rounded-full bg-[var(--accent-soft)] font-bold text-[13px] text-[var(--accent)]">
                    {step.line}
                  </span>
                  <span>{step.text}</span>
                </li>
              ))}
            </ol>
            {place.note ? <span className={`${SUB} mt-2`}>{place.note}</span> : null}
          </div>
        ) : null}
      </div>
    </section>
  )
}

function Rules({ rules }: { rules: NonNullable<EventGuide['rules']> }) {
  return (
    <div className="pt-8">
      <SectionHeading className={H2} id="rules" level={3} title="꼭 지켜주세요" />
      <div className="grid grid-cols-1 gap-6 rounded-[32px] bg-[#0B0B0F] px-6 py-8 md:grid-cols-3 md:p-10">
        {rules.map((rule) => (
          <div className="flex flex-col gap-1.5" key={rule.title}>
            <b className="text-base">{rule.title}</b>
            <p className="text-fd-muted-foreground text-sm leading-[22px]">{rule.body}</p>
          </div>
        ))}
      </div>
    </div>
  )
}

/** 사전 준비 한 묶음의 항목 목록 */
function PrepList({ prep }: { prep: GuidePrep[] }) {
  return (
    <ul className="flex flex-col gap-2 text-sm leading-[22px]">
      {prep.map((entry) => (
        <li className="flex gap-2" key={entry.text}>
          {/* 4px 점을 글자 첫 줄 가운데에 둬요 */}
          <span aria-hidden="true" className="mt-[9px] size-1 flex-none rounded-full bg-current" />
          <span>
            {entry.text}
            {entry.link ? (
              <>
                {entry.linkBreak ? <br /> : ' '}
                <a
                  className="whitespace-nowrap font-semibold text-[var(--accent)] hover:underline"
                  href={entry.link.href}
                  rel="noopener noreferrer"
                  target="_blank"
                >
                  {entry.link.label} ↗
                </a>
              </>
            ) : null}
            {entry.steps?.length ? (
              <ol className="mt-1 flex list-decimal flex-col gap-0.5 pl-4 text-fd-muted-foreground marker:tabular-nums">
                {entry.steps.map((step) => (
                  <li key={step}>{step}</li>
                ))}
              </ol>
            ) : null}
          </span>
        </li>
      ))}
    </ul>
  )
}

/** 파트별 사전 준비. 꼭 지켜주세요와 프로그램 사이에 두고, 파트를 위에서 아래로 쌓아요 */
function Prep({ parts }: { parts: GuideProgramItem[] }) {
  return (
    <div className="pt-8">
      <SectionHeading className={H2} id="prep" level={3} title="사전 준비" />
      <div className="flex flex-col gap-8 rounded-[32px] bg-[#191919] px-6 py-8 md:p-10">
        {parts.map((item) => (
          <div className="flex flex-col gap-2" key={`${item.time}-${item.title}`}>
            <b className="text-balance text-[var(--accent)] text-base">
              <span className="whitespace-nowrap">{item.part}:</span> {item.title}
            </b>
            <PrepList prep={item.prep ?? []} />
          </div>
        ))}
      </div>
    </div>
  )
}

function ProgramDetail({ item }: { item: GuideProgramItem }) {
  if (!item.part) {
    return item.body ? <p className={SUB}>{item.body}</p> : null
  }
  if (!item.sessions?.length) {
    return <p className="font-semibold text-fd-muted-foreground text-sm">세부 내용은 추후 안내합니다</p>
  }
  // 세션이 여러 개면 세션 사이를 조금 더 띄워요
  const gap = item.sessions.length > 1 ? 'pt-4' : 'pt-2'
  return item.sessions.map((session) => (
    <div className={`flex flex-col gap-0.5 ${gap}`} key={session.title}>
      {session.time ? (
        <span className="font-semibold text-[12px] text-fd-muted-foreground tabular-nums leading-[18px]">
          {session.time}
        </span>
      ) : null}
      <b className="text-balance text-[15px]">{session.title}</b>
      {session.titleEn ? (
        <span className="text-balance font-normal text-[13px] text-fd-muted-foreground leading-5">
          {session.titleEn}
        </span>
      ) : null}
      {session.body ? <p className={SUB}>{session.body}</p> : null}
      {session.items?.length ? (
        <ul className="mt-1.5 flex flex-col gap-1 text-[14px] text-fd-muted-foreground leading-[21px]">
          {session.items.map((entry) => (
            <li className="flex gap-2" key={entry}>
              {/* 4px 점을 글자 첫 줄 가운데에 둬요. 꺾인 둘째 줄은 글자 시작선에 맞아요 */}
              <span aria-hidden="true" className="mt-[8.5px] size-1 flex-none rounded-full bg-current" />
              <span>{entry}</span>
            </li>
          ))}
        </ul>
      ) : null}
      {session.speakers?.length ? (
        // 발표자는 한 명당 한 줄, 왼쪽 세로선으로 묶어요
        <ul className="mt-2 flex flex-col gap-1 border-white/15 border-l-2 pl-3 text-[13px] text-fd-muted-foreground leading-5">
          {session.speakers.map((speaker) => (
            <li key={speaker.name}>
              <span className="font-semibold text-[#EBEBEB]">{speaker.name}</span>
              {speaker.award ? ` · ${speaker.award}` : ''}
            </li>
          ))}
        </ul>
      ) : null}
      {!session.speakers?.length && session.speakersTbd ? (
        <p className="mt-2 border-white/15 border-l-2 pl-3 text-[13px] text-fd-muted-foreground leading-5">
          연사자 추후 공개
        </p>
      ) : null}
    </div>
  ))
}

function Program({ program }: { program: GuideProgramItem[] }) {
  return (
    <div className="pt-8">
      <SectionHeading className={H2} id="program" level={3} title="프로그램" />
      <div className="overflow-hidden rounded-[18px] bg-[#191919]">
        {program.map((item) => {
          const minutes = durationMinutes(item.time)
          return (
            <div
              // 휴대폰은 시간이 내용 위 한 줄, md 이상은 시간 | 내용 두 칸
              className={`grid grid-cols-1 gap-2 border-white/10 border-t px-6 py-[18px] first:border-t-0 md:grid-cols-[160px_1fr] md:gap-4 md:px-7 md:py-5 ${item.part ? '' : 'bg-white/[0.03]'}`}
              key={`${item.time}-${item.title}`}
            >
              <div className="flex items-baseline gap-2 font-bold text-sm tabular-nums md:block">
                {item.time}
                {minutes ? (
                  <small className="font-medium text-fd-muted-foreground text-xs md:block">{minutes}분</small>
                ) : null}
              </div>
              <div className="flex flex-col gap-1">
                {item.part ? (
                  // "PART 1:"은 떨어지지 않게 묶고, 긴 제목은 그 뒤에서 꺾여요
                  <b className="text-balance text-[var(--accent)] text-base">
                    <span className="whitespace-nowrap">{item.part}:</span> {item.title}
                  </b>
                ) : (
                  <b className="text-base">{item.title}</b>
                )}
                <ProgramDetail item={item} />
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

export default async function EventGuidePage({ params }: Props) {
  const guide = await getGuide((await params).slug)
  if (!guide) {
    notFound()
  }
  const accentStyle = {
    '--accent': guide.accent.color,
    '--accent-soft': guide.accent.soft,
    '--on-accent': guide.accent.on,
  } as CSSProperties
  const hasRules = Boolean(guide.rules?.length)
  const hasProgram = Boolean(guide.program?.length)
  const prepParts = (guide.program ?? []).filter((item) => item.part && item.prep?.length)

  return (
    <main className="mx-auto w-full max-w-[1080px] break-keep px-5 pt-4 text-[#EBEBEB] md:px-10" style={accentStyle}>
      {guide.banner ? (
        <div className="relative aspect-[4/1] overflow-hidden rounded-[32px] bg-[#0B0B0F]">
          <Image
            alt=""
            className="object-cover"
            fill
            priority
            sizes="(min-width: 1080px) 1000px, 100vw"
            src={guide.banner}
          />
        </div>
      ) : null}

      <div className="flex flex-col gap-3 pt-8 pb-2">
        <span className="self-start rounded-full bg-[var(--accent)] px-2.5 py-[3px] font-bold text-[var(--on-accent)] text-xs">
          참가 확정자 안내
        </span>
        <h1 className="font-bold text-[28px] leading-9 md:text-[40px] md:leading-[50px]">{guide.title}</h1>
      </div>

      <KeyFacts guide={guide} />
      {guide.contact ? <Contact contact={guide.contact} /> : null}
      {guide.place ? <Directions place={guide.place} /> : null}

      {hasRules || hasProgram ? (
        <section className="mt-16 border-white/10 border-t pt-14">
          <h2 className="mb-2 font-bold text-[28px] leading-9 md:text-[36px] md:leading-[46px]">
            For all students,
            <br />
            by Swift Student Challenge winners
          </h2>
          {guide.rules?.length ? <Rules rules={guide.rules} /> : null}
          {prepParts.length ? <Prep parts={prepParts} /> : null}
          {guide.program?.length ? <Program program={guide.program} /> : null}
        </section>
      ) : null}

      <footer className="pt-14 pb-12 text-[13px] text-fd-muted-foreground leading-5">
        <b className="text-[#EBEBEB]">Community for Swift Students</b>
        <br />
        Swift Student Challenge 수상자들이 운영하는 학생 개발자 커뮤니티입니다
      </footer>
    </main>
  )
}
