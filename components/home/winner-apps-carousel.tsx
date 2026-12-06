'use client'

import { type ReactNode, useCallback, useEffect, useRef, useState } from 'react'
import type { WinnerApp } from '@/lib/winner-apps'

/** 자리 표시: 수상작 목록 페이지가 아직 없어요 */
const ALL_WINNER_APPS_URL = '#'
const MAX_CONTENT_WIDTH = 1120
/** 휴대폰 16px, 태블릿 이상 24px 좌우 여백 */
const PAGE_INSET_MOBILE = 16
const PAGE_INSET = 24
/** 가만히 두면 이 간격마다 한 칸씩 넘어가요 */
const AUTO_ADVANCE_MS = 3000
const AUTO_TICK_MS = 500

/** 로고가 없는 앱은 앱 이름 첫 글자 아이콘으로 보여 줘요. wash 는 카드 그림 색 */
const PALETTES = [
  { icon: 'linear-gradient(135deg,#34C759,#0A7D3B)', wash: 'linear-gradient(150deg,#DFF7E5,#7FD69A)' },
  { icon: 'linear-gradient(135deg,#5E5CE6,#1C1B4D)', wash: 'linear-gradient(150deg,#E4E3FF,#8C8AF0)' },
  { icon: 'linear-gradient(135deg,#FF9F0A,#C2361F)', wash: 'linear-gradient(150deg,#FFEBD1,#F7A76A)' },
  { icon: 'linear-gradient(135deg,#FF453A,#9E1B14)', wash: 'linear-gradient(150deg,#FFE1DF,#F08A83)' },
  { icon: 'linear-gradient(135deg,#64D2FF,#0A5FA8)', wash: 'linear-gradient(150deg,#DDF3FF,#7CC3EE)' },
  { icon: 'linear-gradient(135deg,#BF5AF2,#5E1F8A)', wash: 'linear-gradient(150deg,#F3E3FF,#C894F0)' },
] as const

function AppIcon({ app, background, className }: { app: WinnerApp; background: string; className: string }) {
  if (app.logoUrl) {
    return (
      // 정적 내보내기에서 경로 그대로 쓰려고 img 를 씁니다 (이미지 최적화 비활성)
      // biome-ignore lint/performance/noImgElement: next/image 는 unoptimized 정적 내보내기라 이점이 없어요
      <img alt="" className={`${className} object-cover`} height={148} loading="lazy" src={app.logoUrl} width={148} />
    )
  }
  return (
    <span className={`${className} flex items-center justify-center font-bold text-white`} style={{ background }}>
      {Array.from(app.title)[0]}
    </span>
  )
}

/**
 * 평소에는 앱 이름과 짧은 소개(tagline)만 보이고,
 * 포인터를 올리면 App Store '오늘의 앱' 카드처럼 커지며 개발자와 가치문장(introduction)이 나타나요
 */
function Card({ app, index, open }: { app: WinnerApp; index: number; open: boolean }) {
  // 이웃한 카드끼리 색이 겹치지 않게 순서대로 돌려 써요
  const palette = PALETTES[index % PALETTES.length]
  const content: ReactNode = (
    <>
      {/* 펼쳤을 때: 썸네일 그라데이션이 카드 전체로 이어져요 */}
      <span aria-hidden="true" className="winner-bg absolute inset-0" style={{ background: palette.wash }} />
      <span
        aria-hidden="true"
        className="winner-art relative flex aspect-[16/9] items-center justify-center overflow-hidden"
      >
        <span className="winner-art-bg absolute inset-0" style={{ background: palette.wash }} />
        <span className="winner-ghost absolute right-4 bottom-0.5 font-extrabold text-[56px] text-white/25 leading-none tracking-[-2px] lg:text-[64px]">
          {app.year}
        </span>
        <AppIcon
          app={app}
          background={palette.icon}
          className="app-icon relative size-20 rounded-[18px] text-4xl shadow-[0_12px_28px_rgba(0,0,0,0.22)] lg:size-24 lg:rounded-[22px] lg:text-[42px]"
        />
      </span>
      <span className="relative grid h-[148px] [&>*]:col-start-1 [&>*]:row-start-1">
        {/* 평소: 이름 + 짧은 소개 */}
        <span className="winner-rest flex flex-col gap-0.5 px-1 pt-3">
          <span className="truncate font-semibold text-[19px] tracking-[-0.3px]">{app.title}</span>
          <span className="line-clamp-1 text-[15px] text-fd-muted-foreground">{app.tagline ?? app.introduction}</span>
        </span>
        {/* 펼쳤을 때: 개발자 + 가치문장 */}
        <span className="winner-band flex flex-col gap-2.5 px-4 py-3.5 text-white">
          <span className="flex items-center gap-2.5">
            <AppIcon
              app={app}
              background={palette.icon}
              className="size-10 flex-none rounded-[10px] text-lg shadow-[0_2px_8px_rgba(0,0,0,0.2)]"
            />
            <span className="flex min-w-0 flex-col">
              <span className="truncate font-semibold text-[16px]">{app.title}</span>
              <span className="truncate text-[13px] text-white/75">
                {app.winner ? `개발자 · ${app.winner}` : `${app.year} 수상작`}
              </span>
            </span>
          </span>
          <span className="line-clamp-3 text-[14px] text-white/90 leading-snug">{app.introduction}</span>
        </span>
      </span>
    </>
  )
  const className =
    'winner-card relative flex w-[var(--winner-card-w)] flex-none snap-start flex-col overflow-hidden rounded-[18px] outline-none'
  return (
    // biome-ignore lint/a11y/noNoninteractiveTabindex: 키보드로도 카드를 펼쳐 개발자와 소개를 볼 수 있게 해요
    <div className={className} data-open={open} data-slug={app.slug} tabIndex={0}>
      {content}
    </div>
  )
}

function ArrowButton({
  direction,
  disabled,
  onClick,
}: {
  direction: 'prev' | 'next'
  disabled: boolean
  onClick: () => void
}) {
  const prev = direction === 'prev'
  return (
    <button
      aria-label={prev ? '이전 수상작' : '다음 수상작'}
      className={`absolute top-[calc(24px+var(--winner-card-w)*9/32-32px)] z-30 hidden h-16 w-10 cursor-pointer items-center justify-center rounded-xl border-0 bg-white/80 text-[#1D1D1F] shadow-[0_4px_16px_rgba(0,0,0,0.12)] backdrop-blur-xl transition-opacity hover:bg-white/95 disabled:pointer-events-none disabled:opacity-0 md:flex ${
        prev ? 'left-4' : 'right-4'
      }`}
      disabled={disabled}
      onClick={onClick}
      type="button"
    >
      <svg
        aria-hidden="true"
        fill="none"
        height="20"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="2.4"
        viewBox="0 0 14 26"
        width="11"
      >
        <path d={prev ? 'M12 2L2 13l10 11' : 'M2 2l10 11L2 24'} />
      </svg>
    </button>
  )
}

/**
 * App Store 처럼 카드를 옆으로 넘겨 보는 수상작 섹션. 터치 기기에서는 손가락으로 밀어요
 * 가만히 두면 한 칸씩 자동으로 넘어가고, 포인터를 올리거나 직접 넘기는 동안은 멈춰요
 */
export function WinnerAppsCarousel({ apps }: { apps: WinnerApp[] }) {
  const scrollerRef = useRef<HTMLDivElement>(null)
  const [edges, setEdges] = useState({ atStart: true, atEnd: false })
  // 포인터가 올라가 있거나 키보드 포커스가 안에 있으면 자동 넘김을 멈춰요
  const pausedRef = useRef(false)
  // 마지막으로 사람이 만지거나 자동으로 넘긴 시각. 여기서 AUTO_ADVANCE_MS 가 지나야 다음 칸으로
  const lastMoveRef = useRef(0)
  const frameRef = useRef<HTMLDivElement>(null)
  // 커서가 없는 기기에서 탭해서 펼친 카드. 펼쳐 둔 동안은 자동 넘김을 멈춰요
  const [openSlug, setOpenSlug] = useState<string | null>(null)
  const openSlugRef = useRef<string | null>(null)
  openSlugRef.current = openSlug
  const markInteraction = useCallback(() => {
    lastMoveRef.current = Date.now()
  }, [])

  // 포인터·포커스·직접 넘김을 지켜보며 자동 넘김을 멈추거나 미뤄요
  useEffect(() => {
    const frame = frameRef.current
    if (!frame) {
      return
    }
    const pause = (event: Event) => {
      // 터치는 손을 떼면 끝나니 마우스·펜에서만 멈춰요
      if (event instanceof PointerEvent && event.pointerType === 'touch') {
        return
      }
      pausedRef.current = true
    }
    const resume = () => {
      pausedRef.current = false
      markInteraction()
    }
    const listeners: [string, EventListener][] = [
      ['pointerenter', pause],
      ['pointerleave', resume],
      ['focusin', pause],
      ['focusout', resume],
      ['pointerdown', markInteraction],
      ['touchstart', markInteraction],
      ['wheel', markInteraction],
    ]
    for (const [type, listener] of listeners) {
      frame.addEventListener(type, listener, { passive: true })
    }
    return () => {
      for (const [type, listener] of listeners) {
        frame.removeEventListener(type, listener)
      }
    }
  }, [markInteraction])

  // 휴대폰·태블릿: 카드를 탭하면 펼치고, 다시 탭하면 접어요. 다른 카드를 탭하면 그 카드로 바뀌어요
  useEffect(() => {
    const frame = frameRef.current
    if (!frame) {
      return
    }
    const canHover = window.matchMedia('(hover: hover)')
    const toggle = (event: MouseEvent) => {
      if (canHover.matches || !(event.target instanceof Element)) {
        return
      }
      const slug = event.target.closest<HTMLElement>('.winner-card')?.dataset.slug
      if (slug) {
        setOpenSlug((current) => (current === slug ? null : slug))
        markInteraction()
      }
    }
    frame.addEventListener('click', toggle)
    return () => frame.removeEventListener('click', toggle)
  }, [markInteraction])

  const updateEdges = useCallback(() => {
    const scroller = scrollerRef.current
    if (!scroller) {
      return
    }
    const max = scroller.scrollWidth - scroller.clientWidth
    setEdges({ atStart: scroller.scrollLeft <= 2, atEnd: scroller.scrollLeft >= max - 2 })
  }, [])

  useEffect(() => {
    updateEdges()
    window.addEventListener('resize', updateEdges)
    return () => window.removeEventListener('resize', updateEdges)
  }, [updateEdges])

  // 가만히 있으면 한 칸씩 왼쪽으로. 끝에 닿으면 처음으로 돌아가요
  useEffect(() => {
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
    lastMoveRef.current = Date.now()
    const timer = window.setInterval(() => {
      const scroller = scrollerRef.current
      const card = scroller?.querySelector<HTMLElement>('.winner-card')
      if (!(scroller && card) || pausedRef.current || openSlugRef.current || reducedMotion.matches || document.hidden) {
        lastMoveRef.current = Date.now()
        return
      }
      const rect = scroller.getBoundingClientRect()
      const onScreen = rect.bottom > 0 && rect.top < window.innerHeight
      if (!onScreen || Date.now() - lastMoveRef.current < AUTO_ADVANCE_MS) {
        return
      }
      lastMoveRef.current = Date.now()
      const max = scroller.scrollWidth - scroller.clientWidth
      if (scroller.scrollLeft >= max - 2) {
        scroller.scrollTo({ left: 0, behavior: 'smooth' })
        return
      }
      const gap = Number.parseFloat(getComputedStyle(scroller.firstElementChild ?? scroller).columnGap) || 0
      scroller.scrollBy({ left: card.offsetWidth + gap, behavior: 'smooth' })
    }, AUTO_TICK_MS)
    return () => window.clearInterval(timer)
  }, [])

  const page = (direction: 1 | -1) => {
    markInteraction()
    const scroller = scrollerRef.current
    const card = scroller?.querySelector<HTMLElement>('.winner-card')
    if (!(scroller && card)) {
      return
    }
    const gap = Number.parseFloat(getComputedStyle(scroller.firstElementChild ?? scroller).columnGap) || 0
    // 한 화면에 보이는 카드 수만큼 넘겨요 (데스크톱 3장)
    const inset = window.matchMedia('(min-width: 768px)').matches ? PAGE_INSET : PAGE_INSET_MOBILE
    const content = Math.min(scroller.clientWidth, MAX_CONTENT_WIDTH) - inset * 2
    const perPage = Math.max(1, Math.floor((content + gap + 1) / (card.offsetWidth + gap)))
    scroller.scrollBy({ left: direction * perPage * (card.offsetWidth + gap), behavior: 'smooth' })
  }

  if (apps.length === 0) {
    return null
  }

  return (
    <section
      aria-labelledby="winner-apps-heading"
      className="winner-carousel relative z-10 -mb-[67px] w-full pt-12 pb-2 md:-mb-[51px] md:pt-16"
    >
      <div className="mx-auto mb-7 flex max-w-[1120px] flex-wrap items-end justify-between gap-x-3 gap-y-1.5 px-4 md:px-6">
        <div className="flex flex-col gap-1.5">
          {/* 휴대폰은 작은 주황 라벨이 제목 위, 데스크톱은 회색 설명이 제목 아래 */}
          <p className="order-first font-bold text-[#FF9500] text-sm md:order-last md:font-normal md:text-[17px] md:text-fd-muted-foreground">
            한국 수상작
          </p>
          <h2 className="break-keep font-bold text-[28px] tracking-[-0.6px] md:text-[34px]" id="winner-apps-heading">
            Swift Student Challenge 수상작 {apps.length}개
          </h2>
        </div>
        <a
          className="font-bold text-[#6AA6FF] text-sm hover:underline md:py-0.5 md:font-normal md:text-[17px]"
          href={ALL_WINNER_APPS_URL}
        >
          수상작 모두 보기 ›
        </a>
      </div>
      <div className="relative" ref={frameRef}>
        <div
          className="winner-scroller snap-x snap-mandatory scroll-px-4 overflow-x-auto scroll-smooth [scrollbar-width:none] md:scroll-px-[max(24px,calc((100%-1072px)/2))] [&::-webkit-scrollbar]:hidden"
          onScroll={updateEdges}
          ref={scrollerRef}
        >
          <div className="flex w-max gap-[var(--winner-gap)] px-4 py-6 md:px-[max(24px,calc((100vw-1072px)/2))]">
            {apps.map((app, index) => (
              <Card app={app} index={index} key={app.slug} open={openSlug === app.slug} />
            ))}
          </div>
        </div>
        <ArrowButton direction="prev" disabled={edges.atStart} onClick={() => page(-1)} />
        <ArrowButton direction="next" disabled={edges.atEnd} onClick={() => page(1)} />
      </div>
    </section>
  )
}
