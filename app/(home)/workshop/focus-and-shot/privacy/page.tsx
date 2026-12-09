import type { Metadata } from 'next'
import Link from 'next/link'
import type { ReactNode } from 'react'
import { HomeFooter } from '@/components/home/home-sections'

export const metadata: Metadata = {
  title: 'Focus & Shot 개인정보 처리방침 | Community for Swift Students',
  description: 'Focus & Shot 앱이 다루는 정보와 그 처리 방식',
}

const CONTACT_EMAIL = 'wwdc.scholars.kr@gmail.com'

function PolicySection({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <section aria-labelledby={id} className="flex flex-col gap-3">
      <h2 className="font-bold text-[#EBEBEB] text-xl leading-7" id={id}>
        {title}
      </h2>
      {children}
    </section>
  )
}

export default function FocusAndShotPrivacyPage() {
  return (
    <main className="flex flex-1 flex-col break-keep">
      <article className="mx-auto flex w-full max-w-[752px] flex-col gap-10 px-4 pt-8 pb-16 text-[#D6D6D6] text-base leading-7 md:px-4 md:pt-12 md:pb-24">
        <header className="flex flex-col gap-3">
          <Link
            className="self-start font-bold text-[#6AA6FF] text-sm leading-5 hover:underline"
            href="/workshop/focus-and-shot"
          >
            ‹ Focus & Shot
          </Link>
          <h1 className="font-bold text-[#EBEBEB] text-[28px] leading-tight tracking-[-0.6px] md:text-[34px]">
            Focus & Shot 개인정보 처리방침
          </h1>
          <p className="text-fd-muted-foreground text-sm leading-5">시행일 2026년 12월 9일</p>
        </header>

        <p>Community for Swift Students가 만든 Focus & Shot 앱의 개인정보 처리방침입니다</p>

        <PolicySection id="collect" title="1. 수집하는 정보">
          <p>앱은 개인정보를 수집하지 않습니다. 계정과 로그인이 없고, 서버나 분석·광고 도구를 쓰지 않습니다</p>
        </PolicySection>

        <PolicySection id="storage" title="2. 저장과 삭제">
          <p>
            작성한 내용과 이미지는 사용하는 기기 안에만 저장되고, 운영자에게 전송되지 않습니다. 앱에서 세션을 지우면 그
            내용도 함께 삭제됩니다
          </p>
        </PolicySection>

        <PolicySection id="photos" title="3. 사진 접근">
          <p>
            카드를 사진 보관함에 저장할 때만 권한을 요청합니다. 사진을 가져올 때는 사용자가 고른 사진만 앱에 전달됩니다
          </p>
        </PolicySection>

        <PolicySection id="sharing" title="4. Apple 기능과 공유">
          <p>
            Image Playground 같은 Apple 기능은 Apple의 개인정보 처리방침을 따릅니다. 카드를 다른 앱으로 공유하면 그
            내용은 해당 서비스의 정책을 따릅니다
          </p>
        </PolicySection>

        <PolicySection id="contact" title="5. 문의">
          <ul className="flex list-disc flex-col gap-1.5 pl-5 marker:text-fd-muted-foreground">
            <li>Community for Swift Students</li>
            <li>
              <a className="text-[#6AA6FF] hover:underline" href={`mailto:${CONTACT_EMAIL}`}>
                {CONTACT_EMAIL}
              </a>
            </li>
          </ul>
        </PolicySection>

        <p>처리방침이 바뀌면 이 페이지에 알립니다</p>
      </article>

      <HomeFooter />
    </main>
  )
}
