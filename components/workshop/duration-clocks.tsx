'use client'

import type { CSSProperties } from 'react'
import { useEffect, useRef, useState } from 'react'

/**
 * 워크숍 과정별 시간을 시계 세 개로 보여줘요. 60분이 한 바퀴예요
 * 화면에 들어오면 한 번, 호가 12시에서 시계 방향으로 채워져요. 동작 줄이기면 처음부터 채워져 있어요
 */
const COURSES = [
  { name: 'Quick', minutes: 30 },
  { name: 'Standard', minutes: 45 },
  { name: 'Extended', minutes: 60 },
] as const

const FULL_MINUTES = 60
const PATH_LENGTH = 100
const STAGGER_SECONDS = 0.1
const VISIBLE_THRESHOLD = 0.6

export function DurationClocks() {
  const ref = useRef<HTMLUListElement>(null)
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const element = ref.current
    if (!element) {
      return
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setVisible(true)
          observer.disconnect()
        }
      },
      { threshold: VISIBLE_THRESHOLD }
    )
    observer.observe(element)
    return () => observer.disconnect()
  }, [])

  return (
    <ul className="grid w-full grid-cols-3" ref={ref}>
      {COURSES.map(({ name, minutes }, index) => {
        const filled = (minutes / FULL_MINUTES) * PATH_LENGTH
        // 틈을 한 바퀴보다 길게 두고 호를 길이+1 만큼 밀어 두면, 둥근 끝도 보이지 않게 숨어요
        const style = {
          '--clock-hidden': `${filled + 1}`,
          transitionDelay: `${index * STAGGER_SECONDS}s`,
        } as CSSProperties
        return (
          <li className="flex flex-col items-center" key={name}>
            <span className="relative size-[72px] md:size-[88px]">
              <svg aria-hidden="true" className="size-full" fill="none" viewBox="0 0 100 100">
                <circle cx="50" cy="50" r="42" stroke="#2A2A2A" strokeWidth="8" />
                <circle
                  className={`transition-[stroke-dashoffset] duration-[900ms] ease-[cubic-bezier(0.2,0.8,0.2,1)] motion-reduce:transition-none motion-reduce:[stroke-dashoffset:0] ${
                    visible ? '[stroke-dashoffset:0]' : '[stroke-dashoffset:var(--clock-hidden)]'
                  }`}
                  cx="50"
                  cy="50"
                  pathLength={PATH_LENGTH}
                  r="42"
                  stroke="#FFCC00"
                  strokeDasharray={`${filled} ${PATH_LENGTH + 1}`}
                  strokeLinecap="round"
                  strokeWidth="8"
                  style={style}
                  transform="rotate(-90 50 50)"
                />
              </svg>
              <span
                aria-hidden="true"
                className="absolute inset-0 flex items-center justify-center font-bold text-[#EBEBEB] text-lg md:text-xl"
              >
                {minutes}
              </span>
            </span>
            <span className="mt-2 font-bold text-[#EBEBEB] text-sm leading-5">{name}</span>
            <span className="text-fd-muted-foreground text-sm leading-5">{minutes}분</span>
          </li>
        )
      })}
    </ul>
  )
}
