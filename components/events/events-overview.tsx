'use client'

import { CalendarDays, MapPin } from 'lucide-react'
import Image from 'next/image'
import { useEffect, useState } from 'react'
import { EmptyEventWidget, EventWidget } from '@/components/events/event-widget'
import { useImageGradient } from '@/components/events/use-image-gradient'
import { type CommunityEvent, hostFullName, hostsLabel, splitEvents, timelineDate, todayInSeoul } from '@/lib/events'

const HOME_COMMUNITY = 'CSS'
/** 썸네일이 없을 때 주관 점에 쓰는 커뮤니티 주황 그라데이션 */
const DEFAULT_DOT_GRADIENT = 'linear-gradient(to bottom right, #FF3B30, #FF9500, #FFCC00)'

/**
 * 정적 페이지라 빌드한 날로 먼저 그리고, 브라우저에서 오늘 날짜로 한 번 더 나눠요
 * 빌드 뒤 행사 날짜가 지나도 '예정'에 남아 있지 않게
 */
function useToday(initialToday: string) {
  const [today, setToday] = useState(initialToday)
  useEffect(() => {
    setToday(todayInSeoul())
  }, [])
  return today
}

export function UpcomingEvents({ initialToday }: { initialToday: string }) {
  const { upcoming } = splitEvents(useToday(initialToday))
  if (upcoming.length === 0) {
    return (
      <div className="not-prose">
        <EmptyEventWidget />
      </div>
    )
  }
  return (
    <div className="not-prose flex flex-col gap-4">
      {upcoming.map((event) => (
        <EventWidget event={event} key={`${event.date}-${event.title}`} />
      ))}
    </div>
  )
}

/** 지난 이벤트 카드 오른쪽 썸네일. 없으면 CSS 행사는 주황 그라데이션 + 로고, 다른 커뮤니티 행사는 짙은 회색 */
function PastThumbnail({ event }: { event: CommunityEvent }) {
  if (event.thumbnail) {
    return (
      <div className="relative size-20 shrink-0 overflow-hidden rounded-xl md:size-24">
        <Image alt="" className="object-cover" fill sizes="96px" src={event.thumbnail} />
      </div>
    )
  }
  if (event.hosts.includes(HOME_COMMUNITY)) {
    return (
      <div className="flex size-20 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#FF3B30] via-[#FF9500] to-[#FFCC00] md:size-24">
        <Image alt="" className="size-10" height={40} src="/logo-swift-white.svg" width={40} />
      </div>
    )
  }
  return (
    <div className="flex size-20 shrink-0 items-center justify-center rounded-xl bg-[#24292F] text-white/70 md:size-24">
      <CalendarDays className="size-8" />
    </div>
  )
}

function PastEventCard({ event }: { event: CommunityEvent }) {
  // 주관 앞 동그라미는 썸네일에서 뽑은 위→아래 그라데이션 (ImageGradient.swift 와 같은 방식)
  const dotGradient = useImageGradient(event.thumbnail) ?? DEFAULT_DOT_GRADIENT
  return (
    <article className="group relative flex items-center gap-4 rounded-2xl border bg-fd-card p-4 transition-[transform,box-shadow,border-color] duration-300 ease-out hover:-translate-y-0.5 hover:border-fd-foreground/15 hover:shadow-lg motion-reduce:transform-none">
      <div className="min-w-0 flex-1 space-y-1.5">
        <p className="flex items-center gap-1.5 text-fd-muted-foreground text-xs">
          <span aria-hidden="true" className="size-3.5 shrink-0 rounded-full" style={{ background: dotGradient }} />
          주관: {hostsLabel(event.hosts.map(hostFullName))}
        </p>
        <h3 className="font-semibold text-fd-foreground text-lg leading-snug">
          {event.url ? (
            <a
              className="after:absolute after:inset-0 after:rounded-2xl"
              href={event.url}
              rel="noopener noreferrer"
              target="_blank"
            >
              {event.title}
            </a>
          ) : (
            event.title
          )}
        </h3>
        <p className="flex items-center gap-1.5 text-fd-muted-foreground text-sm">
          <MapPin aria-hidden="true" className="size-3.5 shrink-0" />
          {event.placeUrl ? (
            <a
              className="relative z-10 truncate hover:text-fd-foreground hover:underline"
              href={event.placeUrl}
              rel="noopener noreferrer"
              target="_blank"
            >
              {event.place}
            </a>
          ) : (
            <span className="truncate">{event.place}</span>
          )}
        </p>
      </div>
      <PastThumbnail event={event} />
    </article>
  )
}

/**
 * 지난 이벤트 타임라인 (Luma 지난 이벤트 화면 참고)
 * 왼쪽에 날짜, 가운데 점선 타임라인, 오른쪽에 카드. 같은 날 행사는 한 날짜 아래 모여요
 */
export function PastEvents({ initialToday }: { initialToday: string }) {
  const { past } = splitEvents(useToday(initialToday))
  const groups: { date: string; events: CommunityEvent[] }[] = []
  for (const event of past) {
    const last = groups.at(-1)
    if (last?.date === event.date) {
      last.events.push(event)
    } else {
      groups.push({ date: event.date, events: [event] })
    }
  }

  if (groups.length === 0) {
    return <p className="text-fd-muted-foreground">아직 지난 이벤트가 없어요</p>
  }

  return (
    <ol className="not-prose relative">
      {groups.map(({ date, events }) => {
        const { day, detail } = timelineDate(date)
        return (
          <li
            className="group/day relative grid grid-cols-[16px_minmax(0,1fr)] gap-x-4 pb-8 md:grid-cols-[128px_16px_minmax(0,1fr)]"
            key={date}
          >
            {/* 휴대폰은 날짜가 카드 위로, md 이상은 왼쪽 칸으로 */}
            <div className="col-start-2 mb-3 md:col-start-1 md:row-start-1 md:mb-0">
              <p className="font-semibold text-fd-foreground">{day}</p>
              <p className="text-fd-muted-foreground text-sm">{detail}</p>
            </div>
            <div
              aria-hidden="true"
              className="relative col-start-1 row-span-2 row-start-1 flex justify-center md:col-start-2 md:row-span-1"
            >
              <span className="relative z-10 mt-1.5 size-2.5 rounded-full bg-[#FF9500] ring-4 ring-fd-background" />
              <span className="absolute top-2 bottom-[-2rem] border-fd-border border-l-2 border-dashed group-last/day:hidden" />
            </div>
            <div className="col-start-2 flex flex-col gap-3 md:col-start-3 md:row-start-1">
              {events.map((event) => (
                <PastEventCard event={event} key={event.title} />
              ))}
            </div>
          </li>
        )
      })}
    </ol>
  )
}
