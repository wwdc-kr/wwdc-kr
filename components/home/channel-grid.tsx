'use client'

import { Squircle } from '@squircle-js/react'
import Image from 'next/image'
import Link from 'next/link'
import { useEffect, useRef, useState } from 'react'
import { FaGithub, FaInstagram } from 'react-icons/fa'
import { Globe } from '@/components/home/globe'

const CORNER_RADIUS = 32
const CORNER_SMOOTHING = 0.6

/**
 * 커뮤니티 배너. 포인터를 올리면(휴대폰은 탭하면) 3배 높이까지 펼쳐지며 밤하늘 위에 3D 지구가 떠요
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
    // 휴대폰도 탭할 때마다 pointerenter 가 와요. 여기서 접으면 탭이 끝나기 전에 배너가 줄어들어 아래 타일이 눌려요
    const open = () => {
      if (canHover.matches) {
        setExpanded(true)
      }
    }
    const close = () => {
      if (canHover.matches) {
        setExpanded(false)
      }
    }
    // 커서가 없는 휴대폰·태블릿은 탭할 때마다 펼치고 접어요. 안의 링크를 누르면 그대로 이동
    const toggle = (event: MouseEvent) => {
      const clickedLink = event.target instanceof Element && event.target.closest('a')
      if (!(canHover.matches || clickedLink)) {
        setExpanded((value) => !value)
      }
    }
    frame.addEventListener('pointerenter', open)
    frame.addEventListener('pointerleave', close)
    frame.addEventListener('click', toggle)
    return () => {
      frame.removeEventListener('pointerenter', open)
      frame.removeEventListener('pointerleave', close)
      frame.removeEventListener('click', toggle)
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
          className="community-globe pointer-events-none absolute top-1/2 right-[-72px] size-[460px] -translate-y-1/2"
        />
        <Image
          alt="Community for Swift Students 로고"
          className="relative size-12"
          height={48}
          src="/logo-swift-white.svg"
          width={48}
        />
        {/* 펼쳤을 때만: 로고 아래 커뮤니티 소개와 소개 페이지 버튼 */}
        <div aria-hidden={!expanded} className="community-expanded absolute top-[88px] left-6 max-w-[240px]">
          <p className="break-keep text-[13px] text-white/75 leading-relaxed">
            Community for Swift Students는 학생 Apple 개발자들이 함께 배우고 영감을 주기 위해 Swift Student Challenge
            수상자들이 운영하는 커뮤니티 입니다.
          </p>
          <Link
            className="mt-3 inline-flex items-center rounded-full bg-white px-4 py-2 font-semibold text-black text-sm transition-colors hover:bg-white/85"
            href="/ssc-guide"
            tabIndex={expanded ? 0 : -1}
          >
            자세히 보기
          </Link>
        </div>
        <div className="relative grid text-left [&>*]:col-start-1 [&>*]:row-start-1 [&>*]:self-end">
          <div aria-hidden={expanded} className="community-collapsed">
            <span className="font-bold text-white text-xl">Community for Swift Students</span>
            <p className="mt-1 text-sm text-white/90">For all students, by Swift Student Challenge winners</p>
          </div>
          {/* 펼쳤을 때: 이벤트 페이지로 가는 안내 */}
          <div aria-hidden={!expanded} className="community-expanded">
            <p className="font-semibold text-sm text-white/55">서울 · 포항 · 도쿄 · 싱가포르</p>
            <p className="mt-1 text-sm text-white/80">학생 Apple 개발자들을 위한 이벤트를 만나보세요</p>
            <Link
              className="mt-3 inline-flex items-center rounded-full bg-white px-4 py-2 font-semibold text-black text-sm transition-colors hover:bg-white/85"
              href="/events"
              tabIndex={expanded ? 0 : -1}
            >
              커뮤니티 이벤트 보기
            </Link>
          </div>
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
