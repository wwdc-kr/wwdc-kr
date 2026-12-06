'use client'

import { Fragment, useEffect, useRef, useState } from 'react'
import { Globe } from '@/components/home/globe'

/** 지구본의 점과 같은 도시. 고르는 버튼이 아니라 안내 문구예요 */
const CITIES = ['서울', '도쿄', '싱가포르', '포항', '타이베이', '방콕', '쿠알라룸푸르', '탕그랑'] as const

/** 국제 커뮤니티와의 교류: Swift Students Cafe. 화면에 보일 때만 지구가 돌아요 */
export function CafeBlock() {
  const ref = useRef<HTMLDivElement>(null)
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const element = ref.current
    if (!element) {
      return
    }
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting))
    observer.observe(element)
    return () => observer.disconnect()
  }, [])

  return (
    <section
      aria-labelledby="cafe-heading"
      className="mx-auto w-full max-w-[1120px] px-4 py-12 md:px-6 md:py-16"
      id="cafe"
    >
      <div
        className="flex flex-col gap-8 rounded-[32px] border border-white/10 bg-[#0B0B0F] p-5 md:flex-row md:items-center md:gap-10 md:p-12"
        ref={ref}
      >
        <div className="flex min-w-0 flex-1 flex-col gap-4 text-white">
          <p className="font-bold text-[#FF9500] text-sm leading-5">국제 커뮤니티와의 교류</p>
          <h2 className="font-bold text-[28px] leading-tight tracking-[-0.6px] md:text-[34px]" id="cafe-heading">
            Swift Students Cafe
          </h2>
          <div className="flex flex-col gap-1.5 pt-2">
            <p className="font-bold text-sm leading-5">참여 도시</p>
            {/* 가운뎃점을 앞 도시에 붙여서, 줄이 바뀌어도 점이 줄 맨 앞에 오지 않게 해요 */}
            <p className="text-[17px] leading-6">
              {CITIES.map((city, index) => (
                <Fragment key={city}>
                  <span className="whitespace-nowrap">{index < CITIES.length - 1 ? `${city} ·` : city}</span>{' '}
                </Fragment>
              ))}
            </p>
          </div>
        </div>
        <Globe active={visible} className="aspect-square w-full max-w-[360px] self-center md:w-[360px] md:flex-none" />
      </div>
    </section>
  )
}
