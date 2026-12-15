import type { Metadata } from 'next'
import type { CSSProperties } from 'react'
import { MentorshipApp } from '@/components/mentorship/mentorship-app'
import { getGuideAccentByEvent } from '@/lib/event-guides'
import type { MentorshipConfig } from '@/lib/mentorship'
import data from '@/mentorship/mentors.json'

const config = data as MentorshipConfig

export const metadata: Metadata = {
  title: 'App Challenge 멘토링 | Community for Swift Students',
  description: 'Asia Student App Challenge 기간에 Swift Student Challenge 수상자 멘토에게 메일로 멘토링을 신청합니다',
}

/** 참가자 안내 페이지를 못 찾으면 커뮤니티 주황 */
const FALLBACK_ACCENT = { color: '#FF9500', soft: 'color-mix(in srgb, #FF9500 14%, transparent)', on: '#1C1006' }

export default async function MentorshipPage() {
  // Asia Student App Challenge 참가자 안내 페이지와 같은 강조색
  const accent = (await getGuideAccentByEvent(config.guideEvent)) ?? FALLBACK_ACCENT
  const accentStyle = {
    '--accent': accent.color,
    '--accent-soft': accent.soft,
    '--on-accent': accent.on,
  } as CSSProperties
  return (
    <main
      className="mx-auto w-full max-w-[1080px] break-keep px-5 pt-10 pb-40 text-[#EBEBEB] md:px-10 md:pt-14"
      style={accentStyle}
    >
      <MentorshipApp config={config} />

      <footer className="mt-16 border-white/10 border-t pt-8 text-[13px] text-fd-muted-foreground leading-5">
        운영진{' '}
        <a className="text-[var(--accent)] hover:underline" href={`mailto:${config.ops}`}>
          {config.ops}
        </a>
      </footer>
    </main>
  )
}
