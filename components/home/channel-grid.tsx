'use client'

import { Squircle } from '@squircle-js/react'
import Link from 'next/link'
import { useEffect, useRef, useState } from 'react'
import { FaGithub, FaInstagram } from 'react-icons/fa'
import { Globe } from '@/components/home/globe'
import { KoreanFlag } from '@/lib/flag'

const CORNER_RADIUS = 32
const CORNER_SMOOTHING = 0.6

/**
 * 커뮤니티 배너. 포인터를 올리면 아래 타일 위로 3배 높이까지 펼쳐지며 밤하늘 위에 3D 지구가 떠요
 * 자리는 원래 높이(h-44)만 차지해서 아래 타일이 밀리지 않아요
 */
function CommunityHero() {
  const frameRef = useRef<HTMLDivElement>(null)
  const [expanded, setExpanded] = useState(false)

  useEffect(() => {
    const frame = frameRef.current
    const canHover = window.matchMedia('(hover: hover)')
    if (!frame) {
      return
    }
    const open = () => setExpanded(canHover.matches)
    const close = () => setExpanded(false)
    frame.addEventListener('pointerenter', open)
    frame.addEventListener('pointerleave', close)
    return () => {
      frame.removeEventListener('pointerenter', open)
      frame.removeEventListener('pointerleave', close)
    }
  }, [])

  return (
    <div className="relative col-span-2 h-44 md:col-span-3" ref={frameRef}>
      <div
        className="community-hero absolute inset-x-0 top-0 z-20 flex h-44 flex-col justify-between overflow-hidden rounded-[32px] bg-gradient-to-br from-[#FF3B30] via-[#FF9500] to-[#FFCC00] p-6 shadow-xl"
        data-expanded={expanded}
      >
        <span aria-hidden="true" className="community-night absolute inset-0 bg-[#0B0B0F]" />
        <Globe
          active={expanded}
          className="community-globe pointer-events-none absolute top-1/2 right-[-24px] size-[460px] -translate-y-1/2"
        />
        <KoreanFlag className="relative" height={48} width={48} />
        <div className="relative text-left">
          <span className="font-bold text-white text-xl">Swift Student Challenge 커뮤니티</span>
          <p className="mt-1 text-sm text-white/90">For all students, by SSC winners</p>
        </div>
      </div>
    </div>
  )
}

/** 기존 메인 화면의 채널 타일 묶음 */
export function ChannelGrid() {
  return (
    <section aria-label="소통 채널" className="flex min-h-[70vh] flex-col items-center justify-center px-4 pt-16 pb-10">
      <div className="mx-auto w-full max-w-2xl">
        <div className="grid grid-cols-2 gap-4 md:grid-cols-3">
          <CommunityHero />

          {/* Discord, LinkedIn 타일은 당분간 숨겨요 (비공개) */}
          <Link
            className="group col-span-2 block"
            href="https://github.com/wwdc-kr"
            rel="noopener noreferrer"
            target="_blank"
          >
            <div className="h-full transition-transform duration-300 ease-out group-hover:scale-[1.02] motion-reduce:transform-none">
              <Squircle
                className="flex h-44 w-full flex-col justify-between bg-[#24292F] p-6 shadow-xl"
                cornerRadius={CORNER_RADIUS}
                cornerSmoothing={CORNER_SMOOTHING}
              >
                <FaGithub className="h-12 w-12 text-white" />
                <div className="text-left">
                  <span className="font-bold text-white text-xl">GitHub</span>
                  <p className="mt-1 text-sm text-white/70">Explore our open source projects</p>
                </div>
              </Squircle>
            </div>
          </Link>

          <Link
            className="group col-span-2 block md:col-span-1"
            href="https://instagram.com/wwdc_scholars_kr"
            rel="noopener noreferrer"
            target="_blank"
          >
            <div className="h-full transition-transform duration-300 ease-out group-hover:scale-[1.03] motion-reduce:transform-none">
              <Squircle
                className="flex h-44 w-full flex-col justify-between bg-gradient-to-br from-[#833AB4] via-[#FD1D1D] to-[#FCB045] p-6 shadow-xl"
                cornerRadius={CORNER_RADIUS}
                cornerSmoothing={CORNER_SMOOTHING}
              >
                <FaInstagram className="h-10 w-10 text-white" />
                <div className="text-left">
                  <span className="font-bold text-lg text-white">Instagram</span>
                  <p className="mt-1 text-sm text-white/80">Follow for updates</p>
                </div>
              </Squircle>
            </div>
          </Link>
        </div>
      </div>
    </section>
  )
}
