import type { Metadata } from 'next'
import { MentorshipApp } from '@/components/mentorship/mentorship-app'
import type { MentorshipConfig } from '@/lib/mentorship'
import data from '@/mentorship/mentors.json'

const config = data as MentorshipConfig

export const metadata: Metadata = {
  title: 'App Challenge 멘토링 | Community for Swift Students',
  description: 'Asia Student App Challenge 기간에 Swift Student Challenge 수상자 멘토에게 메일로 멘토링을 신청합니다',
}

export default function MentorshipPage() {
  return (
    <main className="mx-auto w-full max-w-[1080px] break-keep px-5 pt-10 pb-40 text-[#EBEBEB] md:px-10 md:pt-14">
      <MentorshipApp config={config} />

      <footer className="mt-16 border-white/10 border-t pt-8 text-[13px] text-fd-muted-foreground leading-5">
        운영진{' '}
        <a className="text-[#6AA6FF] hover:underline" href={`mailto:${config.ops}`}>
          {config.ops}
        </a>
      </footer>
    </main>
  )
}
