'use client'

import Image from 'next/image'
import Link from 'next/link'
import Script from 'next/script'
import { Fragment, useEffect, useState } from 'react'
import { formatTicketCountdown, formatTicketOpening, useTicketCountdown } from '@/components/events/ticket-countdown'
import { type ButtonColors, COMMUNITY_BUTTON } from '@/lib/event-colors-shared'
import { type CommunityEvent, formatEventDate, splitEvents, todayInSeoul } from '@/lib/events'
import { DISCORD_URL, INSTAGRAM_URL } from '@/lib/links'

const INSTAGRAM_GRADIENT = 'linear-gradient(90deg, #833AB4, #FD1D1D 50%, #FCB045)'

/** '2026년 6월 17일' (요일 없이) */
function shortDate(date: string) {
  const [year, month, day] = date.split('-').map(Number)
  return `${year}년 ${month}월 ${day}일`
}

/** 빌드한 날이 아니라 방문한 날 기준으로 신청 중인 행사를 골라요 */
export function useToday(initialToday: string) {
  const [today, setToday] = useState(initialToday)
  useEffect(() => {
    setToday(todayInSeoul())
  }, [])
  return today
}

function Capsule({ href, children }: { href: string; children: string }) {
  const external = href.startsWith('http')
  return (
    <Link
      className="inline-flex h-9 items-center rounded-full bg-white/22 px-4 font-bold text-sm text-white transition-colors hover:bg-white/32"
      href={href}
      {...(external ? { rel: 'noopener noreferrer', target: '_blank' } : {})}
    >
      {children}
    </Link>
  )
}

function PrimaryButton({ colors, href, children }: { colors: ButtonColors; href: string; children: string }) {
  return (
    <a
      className="flex h-[52px] items-center justify-center rounded-xl font-bold text-base transition-[filter] hover:brightness-110"
      href={href}
      rel="noopener noreferrer"
      style={{ background: colors.background, color: colors.text }}
      target="_blank"
    >
      {children}
    </a>
  )
}

/** Luma 스크립트가 window.luma.initCheckout 으로 버튼 찾기를 다시 할 수 있게 열어 둬요 */
type LumaWindow = Window & { luma?: { initCheckout?: () => void } }

/**
 * Luma 등록 버튼. Luma 스크립트가 data-luma-action 이 붙은 링크를 찾아 누르면 등록 창을 띄워요
 * Luma 기본 모양을 입히는 luma-checkout--button 클래스는 붙이지 않아 PrimaryButton 모양 그대로예요
 * 스크립트가 안 뜨면 그냥 링크라 Luma 행사 페이지가 새 탭으로 열려요
 */
function LumaCheckoutButton({ colors, eventId }: { colors: ButtonColors; eventId: string }) {
  // Luma 스크립트는 처음 뜰 때만 버튼을 찾아요. 사이트 안에서 다른 페이지를 다녀오면 새로 그린 버튼을 다시 찾게 해요
  useEffect(() => {
    ;(window as LumaWindow).luma?.initCheckout?.()
  }, [])

  return (
    <>
      <a
        className="flex h-[52px] items-center justify-center rounded-xl font-bold text-base transition-[filter] hover:brightness-110"
        data-luma-action="checkout"
        data-luma-event-id={eventId}
        href={`https://luma.com/event/${eventId}`}
        rel="noopener noreferrer"
        style={{ background: colors.background, color: colors.text }}
        target="_blank"
      >
        이벤트 등록
      </a>
      <Script id="luma-checkout" src="https://embed.lu.ma/checkout-button.js" strategy="lazyOnload" />
    </>
  )
}

/** 티켓 오픈 전에는 등록 버튼 자리에 남은 시간을 보여 줘요. 누를 수 없어요 */
function TicketCountdown({
  colors,
  opensAt,
  remaining,
}: {
  colors: ButtonColors
  opensAt: string
  remaining: number | null
}) {
  return (
    <p
      aria-live="off"
      className="flex h-[52px] items-center justify-center rounded-xl font-bold text-base tabular-nums opacity-80"
      style={{ background: colors.background, color: colors.text }}
    >
      {remaining === null ? formatTicketOpening(opensAt) : formatTicketCountdown(remaining)}
    </p>
  )
}

function EventAction({ event, colors }: { event: CommunityEvent; colors: ButtonColors }) {
  const remaining = useTicketCountdown(event.registrationOpensAt)
  if (event.registrationOpensAt && remaining !== 0) {
    return <TicketCountdown colors={colors} opensAt={event.registrationOpensAt} remaining={remaining} />
  }
  if (event.lumaEventId) {
    return <LumaCheckoutButton colors={colors} eventId={event.lumaEventId} />
  }
  if (event.url) {
    return (
      <PrimaryButton colors={colors} href={event.url}>
        이벤트 자세히 보기
      </PrimaryButton>
    )
  }
  return null
}

function Detail({ label, children }: { label: string; children: string }) {
  return (
    <div className="flex gap-3 text-sm leading-5">
      <dt className="w-10 flex-none font-bold text-fd-muted-foreground">{label}</dt>
      {/* 날짜 범위는 'A – B' 덩어리마다 묶어 중간에서 끊기지 않게 해요 */}
      <dd className="break-keep text-[#EBEBEB]">
        {children.split(' – ').map((part, index, parts) => (
          <Fragment key={part}>
            <span className="whitespace-nowrap">{index < parts.length - 1 ? `${part} –` : part}</span>{' '}
          </Fragment>
        ))}
      </dd>
    </div>
  )
}

const CARD = 'flex w-full flex-col rounded-[18px] bg-[#1A1A1A] p-6 md:p-7'
/** 히어로 안에서는 오른쪽 440px 칸 */
const HERO_CARD_WIDTH = 'md:w-[440px] md:flex-none'

function EventCard({
  event,
  colors,
  className = '',
}: {
  event: CommunityEvent
  colors: ButtonColors
  className?: string
}) {
  return (
    <div className={`${CARD} gap-4 ${className}`}>
      <span className="self-start rounded-full bg-[#FF9500] px-2.5 py-[3px] text-white text-xs">신청 중</span>
      <h2 className="break-keep font-bold text-[#EBEBEB] text-lg leading-[25px]">{event.title}</h2>
      {event.summary && <p className="break-keep text-fd-muted-foreground text-sm leading-5">{event.summary}</p>}
      <dl className="flex flex-col gap-2 border-white/10 border-t pt-4">
        <Detail label="일정">{formatEventDate(event)}</Detail>
        <Detail label="장소">{event.place}</Detail>
      </dl>
      <EventAction colors={colors} event={event} />
    </div>
  )
}

function EmptyCard({ lastEvent, className = '' }: { lastEvent?: CommunityEvent; className?: string }) {
  return (
    <div className={`${CARD} gap-3 ${className}`}>
      <h2 className="font-bold text-fd-muted-foreground text-sm leading-5">지금 신청 중인 행사가 없습니다</h2>
      <p className="break-keep text-[#EBEBEB] text-[15px] leading-[22px]">
        Community for Swift Students에서는 매년 수상자들과 학생 개발자들을 위한 이벤트를 진행하고 있습니다. 이벤트가
        인스타그램에서 가장 먼저 안내됩니다
      </p>
      {lastEvent && (
        <div className="flex flex-col gap-1 border-white/10 border-t pt-4">
          <span className="text-[13px] text-fd-muted-foreground leading-[21px]">지난 행사</span>
          {/* 한 줄로: 긴 제목만 말줄임하고 날짜는 늘 보여요 */}
          <span className="flex min-w-0 font-bold text-[#EBEBEB] text-sm leading-5">
            <span className="truncate">{lastEvent.title}</span>
            <span className="ml-0.5 flex-none whitespace-nowrap">· {shortDate(lastEvent.date)}</span>
          </span>
        </div>
      )}
      <PrimaryButton colors={{ background: INSTAGRAM_GRADIENT, text: 'white' }} href={INSTAGRAM_URL}>
        인스타그램에서 소식 받기
      </PrimaryButton>
    </div>
  )
}

/**
 * 홈 첫 화면. 왼쪽은 슬로건, 오른쪽은 신청 중인 행사 카드
 * 신청 중인 행사가 없으면 인스타그램 안내 카드가 대신 보여요
 */
export function Hero({
  buttonColors,
  initialToday,
}: {
  buttonColors: Record<string, ButtonColors>
  initialToday: string
}) {
  const { upcoming, past } = splitEvents(useToday(initialToday))
  const event = upcoming[0]
  const colors = (event?.thumbnail && buttonColors[event.thumbnail]) || COMMUNITY_BUTTON

  return (
    <section
      aria-label="Community for Swift Students"
      className="mx-auto w-full max-w-[1120px] px-4 pt-8 pb-12 md:px-6 md:pb-16"
    >
      <div className="flex flex-col items-center gap-8 rounded-[32px] bg-gradient-to-br from-[#FF3B30] via-[#FF9500] to-[#FFCC00] p-5 md:flex-row md:gap-12 md:p-12">
        <div className="@container flex w-full min-w-0 flex-col gap-4 text-white">
          <Image
            alt="Community for Swift Students 로고"
            className="size-12"
            height={48}
            src="/logo-swift-white.svg"
            width={48}
          />
          <p className="font-bold text-sm leading-5">Community for Swift Students</p>
          {/* 의미 단위로 세 줄을 고정해요. 좁으면 줄을 더 나누지 않고 글자를 줄여요 */}
          <h1 className="font-black text-[clamp(22px,9cqi,28px)] leading-[1.2] tracking-[-0.5px] md:text-[clamp(28px,10.8cqi,54px)] md:tracking-[-2px]">
            <span className="block whitespace-nowrap">For all students,</span>
            <span className="block whitespace-nowrap">by Swift Student</span>
            <span className="block whitespace-nowrap">Challenge winners</span>
          </h1>
          <p className="break-keep text-[17px] leading-6">
            Swift Student Challenge 수상자들이 운영하는 학생 개발자 커뮤니티
          </p>
          <div className="flex flex-wrap gap-2.5 pt-2">
            {event ? (
              <>
                <Capsule href={INSTAGRAM_URL}>인스타그램</Capsule>
                <Capsule href={DISCORD_URL}>디스코드</Capsule>
              </>
            ) : (
              <>
                <Capsule href={DISCORD_URL}>디스코드</Capsule>
                <Capsule href="/events">지난 행사 보기</Capsule>
              </>
            )}
          </div>
        </div>
        {event ? (
          <EventCard className={HERO_CARD_WIDTH} colors={colors} event={event} />
        ) : (
          <EmptyCard className={HERO_CARD_WIDTH} lastEvent={past[0]} />
        )}
      </div>
    </section>
  )
}

/**
 * 신청 중인 행사 카드, 없으면 인스타그램 안내 카드. 홈 히어로 밖(SSC 가이드 등)에서 써요
 */
export function UpcomingEventCard({
  buttonColors,
  initialToday,
  className,
}: {
  buttonColors: Record<string, ButtonColors>
  initialToday: string
  className?: string
}) {
  const { upcoming, past } = splitEvents(useToday(initialToday))
  const event = upcoming[0]
  if (!event) {
    return <EmptyCard className={className} lastEvent={past[0]} />
  }
  const colors = (event.thumbnail && buttonColors[event.thumbnail]) || COMMUNITY_BUTTON
  return <EventCard className={className} colors={colors} event={event} />
}
