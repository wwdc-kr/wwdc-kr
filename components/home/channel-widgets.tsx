'use client'

import { Squircle } from '@squircle-js/react'
import type { IconType } from 'react-icons'
import { FaDiscord, FaGithub, FaHandshake, FaInstagram } from 'react-icons/fa'
import { DISCORD_URL, GITHUB_URL, INSTAGRAM_URL } from '@/lib/links'

const CORNER_RADIUS = 32
const CORNER_SMOOTHING = 0.6

interface ChannelWidget {
  name: string
  description: string
  href: string
  icon: IconType
  /** 위젯 바탕. 서비스 고유색이나 그라디언트 */
  background: string
  /** 그리드에서 차지하는 칸 */
  span: string
}

/**
 * 예전 wwdc.kr 홈의 채널 위젯 모양을 그대로 가져왔어요: 서비스 아이콘, 이름, 설명, 위젯 전체가 링크
 * 인스타그램이 맨 앞에서 데스크톱 두 칸을 차지하고, 파트너 문의도 인스타그램 메시지로 받아요
 */
const WIDGETS: readonly ChannelWidget[] = [
  {
    name: '인스타그램',
    description: 'Follow for updates',
    href: INSTAGRAM_URL,
    icon: FaInstagram,
    background: 'bg-gradient-to-br from-[#833AB4] via-[#FD1D1D] to-[#FCB045]',
    span: 'col-span-2',
  },
  {
    name: '디스코드',
    description: '학생 개발자들과의 만남',
    href: DISCORD_URL,
    icon: FaDiscord,
    background: 'bg-[#5865F2]',
    span: 'col-span-1',
  },
  {
    name: 'GitHub',
    description: '수상작 코드와 제출작',
    href: GITHUB_URL,
    icon: FaGithub,
    background: 'bg-[#24292F]',
    span: 'col-span-1',
  },
  {
    name: '파트너 문의',
    description: '장소·후원·공동 개최',
    href: INSTAGRAM_URL,
    icon: FaHandshake,
    // 커뮤니티 색(히어로와 같은 빨강·주황·노랑)
    background: 'bg-gradient-to-br from-[#FF3B30] via-[#FF9500] to-[#FFCC00]',
    span: 'col-span-2 md:col-span-1',
  },
]

/** 참여 채널 위젯. 휴대폰 2칸, 데스크톱 5칸 격자 */
export function ChannelWidgets() {
  return (
    <ul className="grid grid-cols-2 gap-3 md:grid-cols-5 md:gap-5">
      {WIDGETS.map(({ name, description, href, icon: Icon, background, span }) => (
        <li className={span} key={name}>
          <a className="group block h-full" href={href} rel="noopener noreferrer" target="_blank">
            <div className="h-full transition-transform duration-300 ease-out group-hover:scale-[1.02] motion-reduce:transform-none">
              <Squircle
                className={`flex h-44 w-full flex-col justify-between p-6 ${background}`}
                cornerRadius={CORNER_RADIUS}
                cornerSmoothing={CORNER_SMOOTHING}
              >
                <Icon aria-hidden="true" className="size-10 text-white" />
                <div className="text-left">
                  <span className="font-bold text-lg text-white leading-6">{name}</span>
                  <p className="mt-1 break-keep text-sm text-white/80 leading-5">{description}</p>
                </div>
              </Squircle>
            </div>
          </a>
        </li>
      ))}
    </ul>
  )
}
