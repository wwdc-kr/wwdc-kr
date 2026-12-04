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
 * 커뮤니티 배너. 포인터를 올리면 3배 높이까지 펼쳐지며 밤하늘 위에 3D 지구가 떠요
 * 펼쳐지는 만큼 아래 타일과 수상작 섹션이 밀려 내려가요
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
    <div className="relative col-span-2 md:col-span-3" ref={frameRef}>
      <div
        className="community-hero relative flex h-44 flex-col justify-between overflow-hidden rounded-[32px] bg-gradient-to-br from-[#FF3B30] via-[#FF9500] to-[#FFCC00] p-6 shadow-xl"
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

/**
 * 기존 메인 화면의 채널 타일 묶음
 * 세로 가운데 정렬 대신 위아래 여백으로 같은 자리를 잡아요. 가운데 정렬이면 배너가 커질 때 위로도 밀려 올라가 포인터가 벗어나요
 * 여백 = (화면 70% 높이 - 위아래 기본 여백 - 타일 묶음 높이) / 2. 타일 묶음 높이는 휴대폰 560px, md 이상 368px
 */
export function ChannelGrid() {
  return (
    <section
      aria-label="소통 채널"
      className="flex flex-col items-center px-4 pt-[max(4rem,calc(35vh-268px))] pb-[max(2.5rem,calc(35vh-292px))] md:pt-[max(4rem,calc(35vh-172px))] md:pb-[max(2.5rem,calc(35vh-196px))]"
    >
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
