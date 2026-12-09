'use client'

import { useEffect, useRef, useState } from 'react'

/**
 * Focus & Shot 앱의 FocusMark(FocusBrackets.swift)를 옮긴 뷰파인더 마크
 * 한 변을 100으로 놓고 그려요: 브래킷 팔 30, 모서리 반경 20, 선 두께 7.5, 가운데 점 지름 16
 * 모서리 반경(앱은 12)과 흰색은 웹에서만 일부러 다르게 둔 값이에요
 * 화면에 처음 들어오면 한 번 초점을 맞춰요. 브래킷이 1.5배에서 모이고, 0.6초 뒤 점이 찍혀요
 * 동작 줄이기가 켜져 있으면 처음부터 최종 모습이에요
 * 초점을 맞추기 시작하면 data-focused="true" 가 붙어요. 둘레 요소가 이걸 보고 따라 움직일 수 있어요
 */
const BRACKETS_PATH = [
  'M0 30V20A20 20 0 0 1 20 0H30',
  'M70 0H80A20 20 0 0 1 100 20V30',
  'M100 70V80A20 20 0 0 1 80 100H70',
  'M30 100H20A20 20 0 0 1 0 80V70',
].join('')

const VISIBLE_THRESHOLD = 0.6
const OFFSET_PROPERTY = '--mark-offset'

/**
 * 마크가 [data-focus-stack] 묶음 안에 있으면, 초점을 맞추는 동안 마크가 배너([data-focus-banner]) 정가운데 오도록
 * 묶음을 얼마나 내려 둘지 재서 --mark-offset 에 넣어요. 지금 내려 둔 거리를 빼서 최종 배치 기준으로 재요
 */
function measureStackOffset(mark: HTMLElement) {
  const stack = mark.closest<HTMLElement>('[data-focus-stack]')
  const banner = mark.closest<HTMLElement>('[data-focus-banner]')
  if (!(stack && banner)) {
    return
  }
  const current = Number.parseFloat(stack.style.getPropertyValue(OFFSET_PROPERTY)) || 0
  const bannerRect = banner.getBoundingClientRect()
  const markRect = mark.getBoundingClientRect()
  const bannerCenter = bannerRect.top + bannerRect.height / 2
  const markCenter = markRect.top + markRect.height / 2 - current
  stack.style.setProperty(OFFSET_PROPERTY, `${bannerCenter - markCenter}px`)
}

export function FocusMark({ className }: { className: string }) {
  const ref = useRef<HTMLSpanElement>(null)
  const [focused, setFocused] = useState(false)

  useEffect(() => {
    const element = ref.current
    if (!element) {
      return
    }
    const measure = () => measureStackOffset(element)
    measure()
    window.addEventListener('resize', measure)
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          measure()
          // 내려 둔 자리를 먼저 그린 뒤 초점을 켜야 묶음이 거기서부터 올라가요
          element.getBoundingClientRect()
          window.removeEventListener('resize', measure)
          setFocused(true)
          observer.disconnect()
        }
      },
      { threshold: VISIBLE_THRESHOLD }
    )
    observer.observe(element)
    return () => {
      window.removeEventListener('resize', measure)
      observer.disconnect()
    }
  }, [])

  return (
    <span
      aria-hidden="true"
      className={`relative inline-block flex-none ${className}`}
      data-focused={focused}
      ref={ref}
    >
      <svg
        aria-hidden="true"
        className={`absolute inset-0 size-full overflow-visible transition-[scale,opacity] duration-700 ease-[cubic-bezier(0.34,1.3,0.64,1)] motion-reduce:scale-100 motion-reduce:opacity-100 motion-reduce:transition-none ${
          focused ? 'scale-100 opacity-100' : 'scale-150 opacity-0'
        }`}
        fill="none"
        viewBox="0 0 100 100"
      >
        <path d={BRACKETS_PATH} stroke="#FFFFFF" strokeLinecap="round" strokeLinejoin="round" strokeWidth="7.5" />
      </svg>
      <span
        className={`-translate-1/2 absolute top-1/2 left-1/2 size-[16%] motion-reduce:animate-none ${
          focused ? 'animate-[focus-mark-dot_0.55s_ease-out_0.6s_both]' : 'motion-safe:scale-0'
        }`}
      >
        <span className="block size-full rounded-full bg-white" />
      </span>
    </span>
  )
}
