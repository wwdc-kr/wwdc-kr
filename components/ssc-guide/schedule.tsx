'use client'

import { useToday } from '@/components/home/hero'

export interface ScheduleItem {
  period: string
  year: string
  title: string
  description: string
  /** label 에 › 나 ↗ 까지 적어요 */
  link?: { label: string; href: string }
  /** 이 항목이 '오늘'이 되는 날짜 범위, MM-DD (끝 포함) */
  now?: { from: string; to: string }
}

function isNow(item: ScheduleItem, today: string) {
  if (!item.now) {
    return false
  }
  const monthDay = today.slice(5)
  return monthDay >= item.now.from && monthDay <= item.now.to
}

/** 4px 그리고 4px 비우는 1px 점선 */
const DASHED_LINE =
  'w-px flex-1 bg-[linear-gradient(to_bottom,rgb(179_179_179/0.5)_50%,transparent_50%)] bg-[length:1px_8px]'

function DateLabel({ item, now }: { item: ScheduleItem; now: boolean }) {
  return (
    <div className="flex flex-col gap-0.5">
      <span className="flex items-center gap-2">
        <span className={`font-bold text-base leading-6 ${now ? 'text-[#FF9500]' : 'text-[#EBEBEB]'}`}>
          {item.period}
        </span>
        {now && <span className="rounded-full bg-[#FF9500] px-2 py-0.5 text-white text-xs">오늘</span>}
      </span>
      <span className="text-[13px] text-fd-muted-foreground leading-[21px]">{item.year}</span>
    </div>
  )
}

/**
 * 연간 일정 세로 타임라인
 * 데스크톱: 날짜 열 200px → 점과 점선 레일 → 카드. 휴대폰: 레일 → 날짜 위, 카드 아래
 * 오늘 날짜에 맞는 항목은 주황 점·링, '오늘' 칩, 주황 테두리 카드
 */
export function Schedule({ items, initialToday }: { items: readonly ScheduleItem[]; initialToday: string }) {
  const today = useToday(initialToday)
  return (
    <ol>
      {items.map((item, index) => {
        const now = isNow(item, today)
        const last = index === items.length - 1
        const external = item.link?.href.startsWith('http')
        return (
          <li aria-current={now ? 'date' : undefined} className="flex gap-3.5 md:gap-4" key={item.title}>
            <div className="hidden w-[200px] flex-none md:block">
              <DateLabel item={item} now={now} />
            </div>
            <div aria-hidden="true" className="flex w-4 flex-none flex-col items-center gap-1.5 pt-1.5 md:pt-2">
              {now ? (
                <span className="size-3 flex-none rounded-full bg-[#FF9500] ring-4 ring-[#FF9500]/30" />
              ) : (
                <span className="mt-0.5 size-2 flex-none rounded-full bg-[#FF9500]" />
              )}
              {!last && <span className={DASHED_LINE} />}
            </div>
            {/* 마지막 항목은 아래 간격 없이 블록 여백만 남겨요 */}
            <div className={`flex min-w-0 flex-1 flex-col gap-2.5 ${last ? '' : 'pb-5 md:pb-6'}`}>
              <div className="md:hidden">
                <DateLabel item={item} now={now} />
              </div>
              <div
                className={`flex flex-col gap-1.5 rounded-[18px] bg-[#191919] p-4 md:p-5 ${now ? 'ring-[#FF9500] ring-[1.5px] ring-inset' : ''}`}
              >
                <span className="font-bold text-[#EBEBEB] text-lg leading-7">{item.title}</span>
                <span className="text-fd-muted-foreground text-sm leading-5">{item.description}</span>
                {item.link && (
                  <a
                    className="self-start font-bold text-[#6AA6FF] text-sm leading-5 hover:underline"
                    href={item.link.href}
                    {...(external ? { rel: 'noopener noreferrer', target: '_blank' } : {})}
                  >
                    {item.link.label}
                  </a>
                )}
              </div>
            </div>
          </li>
        )
      })}
    </ol>
  )
}
