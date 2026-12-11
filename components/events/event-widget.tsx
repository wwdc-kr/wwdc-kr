'use client'

import { CalendarDays, MapPin, Users } from 'lucide-react'
import Image from 'next/image'
import Link from 'next/link'
import { type ReactNode, useEffect, useRef, useState } from 'react'
import { formatTicketCountdown, formatTicketOpening, useTicketCountdown } from '@/components/events/ticket-countdown'
import { useImageGradient } from '@/components/events/use-image-gradient'
import { type CommunityEvent, formatEventDate, hostFullName, hostsLabel } from '@/lib/events'

const CODE_OF_CONDUCT_URL = '/events/guidelines/code-of-conduct'
/** 썸네일이 없을 때 쓰는 랜딩페이지 커뮤니티 배너와 같은 주황 그라데이션 */
const DEFAULT_GRADIENT = 'linear-gradient(to bottom right, #FF3B30, #FF9500, #FFCC00)'

function CommunityLogo({ className }: { className?: string }) {
  return (
    <Image
      alt="Community for Swift Students 로고"
      className={className}
      height={48}
      src="/logo-swift-white.svg"
      width={48}
    />
  )
}

function CodeOfConductButton({ tabIndex }: { tabIndex?: number }) {
  return (
    <Link
      className="inline-flex items-center rounded-full bg-white/20 px-4 py-2 font-semibold text-sm text-white backdrop-blur-sm transition-colors hover:bg-white/30"
      href={CODE_OF_CONDUCT_URL}
      tabIndex={tabIndex}
    >
      행동강령
    </Link>
  )
}

function MetaRow({ icon, children }: { icon: ReactNode; children: ReactNode }) {
  return (
    <p className="flex items-start gap-2 text-sm">
      <span className="mt-0.5 shrink-0 opacity-80">{icon}</span>
      <span className="min-w-0">{children}</span>
    </p>
  )
}

/** 포인터를 올리거나(마우스) 키보드로 들어오면 펼치고, 터치 기기에서는 탭할 때마다 펼치고 접어요 */
function useExpandable() {
  const frameRef = useRef<HTMLDivElement>(null)
  const [expanded, setExpanded] = useState(false)

  useEffect(() => {
    const frame = frameRef.current
    if (!frame) {
      return
    }
    const canHover = window.matchMedia('(hover: hover)')
    const open = () => setExpanded(true)
    const close = () => setExpanded(false)
    // 휴대폰도 탭할 때마다 pointerenter 가 와요. 마우스일 때만 펼쳐야 탭 도중에 접히지 않아요
    const enter = () => {
      if (canHover.matches) {
        open()
      }
    }
    const leave = () => {
      if (canHover.matches) {
        close()
      }
    }
    const toggle = (event: MouseEvent) => {
      const clickedLink = event.target instanceof Element && event.target.closest('a')
      if (!(canHover.matches || clickedLink)) {
        setExpanded((value) => !value)
      }
    }
    const focusOut = (event: FocusEvent) => {
      if (!frame.contains(event.relatedTarget as Node | null)) {
        close()
      }
    }
    frame.addEventListener('pointerenter', enter)
    frame.addEventListener('pointerleave', leave)
    frame.addEventListener('click', toggle)
    frame.addEventListener('focusin', open)
    frame.addEventListener('focusout', focusOut)
    return () => {
      frame.removeEventListener('pointerenter', enter)
      frame.removeEventListener('pointerleave', leave)
      frame.removeEventListener('click', toggle)
      frame.removeEventListener('focusin', open)
      frame.removeEventListener('focusout', focusOut)
    }
  }, [])

  return { frameRef, expanded }
}

/**
 * 펼친 내용이 정해 둔 높이(휴대폰 640px, md 이상 520px)보다 길면 그만큼 더 펼쳐요
 * 펼친 내용의 본래 높이를 재서 --expanded-height 로 넘기고, CSS 가 정해 둔 높이와 둘 중 큰 쪽을 써요
 * 펼친 내용은 상자에 꽉 맞춰(inset-0) 있어서, 잴 때만 아래쪽 고정을 풀어 안 여백까지 포함한 본래 높이를 재요. 같은 순간에 되돌려 화면에는 보이지 않아요
 */
function useExpandedHeight() {
  const widgetRef = useRef<HTMLElement>(null)
  const expandedRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const widget = widgetRef.current
    const content = expandedRef.current
    if (!(widget && content)) {
      return
    }
    const measure = () => {
      content.style.bottom = 'auto'
      const height = content.offsetHeight
      content.style.bottom = ''
      widget.style.setProperty('--expanded-height', `${height}px`)
    }
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(widget)
    return () => observer.disconnect()
  }, [])

  return { widgetRef, expandedRef }
}

/**
 * 예정된 이벤트 위젯
 * 평소에는 썸네일에서 뽑은 그라데이션 위에 핵심 정보가 보여요. 썸네일이 없으면 랜딩페이지와 같은 주황 그라데이션
 * 펼치면 검은 배경으로 바뀌며 썸네일과 상세 내용이 나타나요. 아래 내용은 펼친 만큼 밀려 내려가요
 */
/** 행사 링크 버튼. 티켓 오픈 전에는 누를 수 없고 남은 시간을 보여 줘요 */
function EventLink({ event, tabIndex }: { event: CommunityEvent; tabIndex: number }) {
  const remaining = useTicketCountdown(event.registrationOpensAt)
  if (!event.url) {
    return null
  }
  if (event.registrationOpensAt && remaining !== 0) {
    return (
      <p className="inline-flex items-center rounded-full bg-white/85 px-4 py-2 font-semibold text-black text-sm tabular-nums">
        {remaining === null ? formatTicketOpening(event.registrationOpensAt) : formatTicketCountdown(remaining)}
      </p>
    )
  }
  return (
    <a
      className="inline-flex items-center rounded-full bg-white px-4 py-2 font-semibold text-black text-sm transition-colors hover:bg-white/85"
      href={event.url}
      rel="noopener noreferrer"
      tabIndex={tabIndex}
      target="_blank"
    >
      {event.urlLabel ?? '행사 자세히 보기'}
    </a>
  )
}

export function EventWidget({ event }: { event: CommunityEvent }) {
  const { frameRef, expanded } = useExpandable()
  const { widgetRef, expandedRef } = useExpandedHeight()
  const gradient = useImageGradient(event.thumbnail)
  const date = event.time ? `${formatEventDate(event)} · ${event.time}` : formatEventDate(event)
  const place = event.placeUrl ? (
    <a className="underline-offset-2 hover:underline" href={event.placeUrl} rel="noopener noreferrer" target="_blank">
      {event.place}
    </a>
  ) : (
    event.place
  )

  return (
    <div className="relative" ref={frameRef}>
      <article
        className="event-widget relative overflow-hidden rounded-[32px] text-white shadow-xl"
        data-expanded={expanded}
        ref={widgetRef}
      >
        {/* 평소 배경: 기본 주황 위로 썸네일 그라데이션이 스르륵 덮여요 */}
        <span aria-hidden="true" className="absolute inset-0" style={{ background: DEFAULT_GRADIENT }} />
        <span
          aria-hidden="true"
          className="event-gradient absolute inset-0"
          data-ready={gradient !== null}
          style={gradient ? { background: gradient } : undefined}
        />
        <span aria-hidden="true" className="absolute inset-0 bg-gradient-to-b from-black/0 via-black/5 to-black/35" />
        <span aria-hidden="true" className="event-night absolute inset-0 bg-[#0B0B0F]" />

        {/* 접힌 상태 */}
        <div aria-hidden={expanded} className="event-collapsed absolute inset-0 flex flex-col justify-between p-6">
          <div className="flex items-start justify-between gap-4">
            <CommunityLogo className="size-12" />
            <CodeOfConductButton tabIndex={expanded ? -1 : 0} />
          </div>
          <div className="space-y-3">
            <div>
              <h3 className="break-keep font-bold text-2xl leading-tight">{event.title}</h3>
              {event.summary ? <p className="mt-1 line-clamp-2 text-sm text-white/85">{event.summary}</p> : null}
            </div>
            <div className="flex flex-wrap gap-x-5 gap-y-1 text-white/90">
              <MetaRow icon={<CalendarDays className="size-4" />}>{date}</MetaRow>
              <MetaRow icon={<MapPin className="size-4" />}>{event.place}</MetaRow>
              <MetaRow icon={<Users className="size-4" />}>{hostsLabel(event.hosts.map(hostFullName))}</MetaRow>
            </div>
          </div>
        </div>

        {/* 펼친 상태: 왼쪽 상세 내용, 오른쪽 썸네일 */}
        <div
          aria-hidden={!expanded}
          className="event-expanded absolute inset-0 flex flex-col gap-6 p-6 md:flex-row md:items-stretch"
          ref={expandedRef}
        >
          {/* 펼친 상태에는 로고를 두지 않아요. 행사 썸네일에 커뮤니티 로고가 들어가요. md 이상에서는 글 묶음을 세로 가운데에 둬요 */}
          <div className="flex min-w-0 flex-1 flex-col md:justify-center">
            <div className="space-y-4">
              <h3 className="break-keep font-bold text-2xl leading-tight">{event.title}</h3>
              <div className="space-y-2 text-white/85">
                <MetaRow icon={<CalendarDays className="size-4" />}>{date}</MetaRow>
                <MetaRow icon={<MapPin className="size-4" />}>{place}</MetaRow>
                <MetaRow icon={<Users className="size-4" />}>{event.hosts.map(hostFullName).join(', ')}</MetaRow>
              </div>
              {(event.description ?? event.summary) ? (
                <p className="whitespace-pre-line break-keep text-sm text-white/75 leading-relaxed">
                  {event.description ?? event.summary}
                </p>
              ) : null}
              <div className="flex flex-wrap gap-2">
                <EventLink event={event} tabIndex={expanded ? 0 : -1} />
                <CodeOfConductButton tabIndex={expanded ? 0 : -1} />
              </div>
            </div>
          </div>
          {/* 썸네일은 언제나 가운데 기준 1:1 로 잘라요. 휴대폰은 위쪽에 작게, md 이상은 오른쪽 가운데에 */}
          <div
            className="relative order-first flex size-32 shrink-0 items-center justify-center self-start overflow-hidden rounded-[20px] md:order-none md:aspect-square md:size-auto md:w-2/5 md:self-center"
            style={event.thumbnail ? undefined : { background: DEFAULT_GRADIENT }}
          >
            {event.thumbnail ? (
              <Image
                alt={`${event.title} 썸네일`}
                className="object-cover"
                fill
                sizes="(min-width: 768px) 360px, 128px"
                src={event.thumbnail}
              />
            ) : (
              <CommunityLogo className="size-1/2 opacity-90" />
            )}
          </div>
        </div>
      </article>
    </div>
  )
}

/** 예정된 이벤트가 없을 때 */
export function EmptyEventWidget() {
  return (
    <article
      className="relative flex min-h-60 flex-col justify-between gap-8 overflow-hidden rounded-[32px] p-6 text-white shadow-xl"
      style={{ background: DEFAULT_GRADIENT }}
    >
      <div className="flex items-start justify-between gap-4">
        <CommunityLogo className="size-12" />
        <CodeOfConductButton />
      </div>
      <div>
        <h3 className="font-bold text-2xl">다음 행사를 준비 중입니다</h3>
        <p className="mt-2 max-w-xl break-keep text-sm text-white/90 leading-relaxed">
          Community for Swift Students 에서는 매년 위너들과 Swift를 공부하는 학생들을 위한 행사들을 진행하고 있습니다.
          행사가 예정되면 현재 페이지와{' '}
          <a
            className="font-semibold underline underline-offset-2"
            href="https://instagram.com/wwdc_scholars_kr"
            rel="noopener noreferrer"
            target="_blank"
          >
            인스타그램
          </a>
          에서 안내 됩니다.
        </p>
      </div>
    </article>
  )
}
