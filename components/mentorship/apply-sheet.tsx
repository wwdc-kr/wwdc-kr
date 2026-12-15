'use client'

import { X } from 'lucide-react'
import { useEffect, useState } from 'react'
import { gmailComposeUrl, type MailDraft, mailAsText, mailtoUrl } from '@/lib/mentorship'
import { BUTTON_PLAIN, FOCUS } from './styles'

type CopyState = 'idle' | 'copied' | 'failed'

interface ApplySheetProps {
  mentorName: string | null
  draft: MailDraft | null
  onClose: () => void
}

/**
 * 메일 작성 창을 연 뒤 화면 아래에 뜨는 도움말
 * 페이지를 막지 않아요. 다른 멘토 버튼을 누르면 그 멘토 내용으로 바뀌어요
 * 바깥 틀은 늘 있어서 내용이 바뀔 때 화면 낭독기가 읽어요(aria-live)
 */
export function ApplySheet({ mentorName, draft, onClose }: ApplySheetProps) {
  const [copy, setCopy] = useState<CopyState>('idle')
  const open = Boolean(mentorName && draft)

  // 멘토가 바뀌면 복사 안내를 지워요
  useEffect(() => {
    setCopy('idle')
  }, [mentorName])

  useEffect(() => {
    if (!open) {
      return
    }
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, onClose])

  const copyMail = async () => {
    if (!draft) {
      return
    }
    try {
      await navigator.clipboard.writeText(mailAsText(draft))
      setCopy('copied')
    } catch {
      setCopy('failed')
    }
  }

  return (
    <div
      aria-live="polite"
      className="pointer-events-none fixed inset-x-0 bottom-0 z-50 flex justify-center md:bottom-4 md:px-4"
    >
      {open && draft ? (
        <section
          aria-labelledby="apply-sheet-title"
          className="pointer-events-auto max-h-[80vh] w-full max-w-[560px] overflow-y-auto rounded-t-[24px] border border-white/10 bg-[#1C1C1E] px-5 pt-2 pb-[max(20px,env(safe-area-inset-bottom))] shadow-[0_-8px_40px_rgba(0,0,0,0.5)] md:rounded-[24px] md:px-6 md:pb-6"
        >
          <div aria-hidden="true" className="mx-auto mb-2 h-[5px] w-9 rounded-full bg-white/20 md:hidden" />
          <div className="flex items-start gap-3">
            <div className="flex flex-1 flex-col gap-1 pt-2">
              <h2 className="font-bold text-[17px] leading-6" id="apply-sheet-title">
                {mentorName} 멘토님께 보낼 메일 작성 창을 열었습니다
              </h2>
              <p className="text-[15px] text-fd-muted-foreground leading-[23px]">
                본문의 신청 양식을 채워 보내면 됩니다
              </p>
            </div>
            <button
              aria-label="닫기"
              className={`-mr-2 flex size-11 flex-none items-center justify-center rounded-full text-fd-muted-foreground hover:bg-white/10 ${FOCUS}`}
              onClick={onClose}
              type="button"
            >
              <X aria-hidden="true" className="size-5" />
            </button>
          </div>

          <details className="group mt-3 rounded-2xl bg-white/[0.05]">
            <summary
              className={`flex min-h-11 cursor-pointer list-none items-center justify-between rounded-2xl px-4 font-semibold text-[15px] [&::-webkit-details-marker]:hidden ${FOCUS}`}
            >
              메일 앱이 열리지 않았다면
              <span aria-hidden="true" className="text-fd-muted-foreground transition-transform group-open:rotate-90">
                ›
              </span>
            </summary>
            <div className="flex flex-col gap-3 px-4 pb-4">
              <dl className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 text-sm leading-[21px]">
                <dt className="text-fd-muted-foreground">받는 사람</dt>
                <dd className="select-all break-all font-semibold">{draft.to}</dd>
                <dt className="text-fd-muted-foreground">제목</dt>
                <dd className="select-all font-semibold">{draft.subject}</dd>
              </dl>
              <p className="text-[13px] text-[var(--accent)] leading-5">
                받는 사람 주소를 지우거나 바꾸면 신청이 멘토에게 가지 않습니다
              </p>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                <a className={BUTTON_PLAIN} href={gmailComposeUrl(draft)} rel="noopener noreferrer" target="_blank">
                  Gmail로 쓰기
                </a>
                <button className={BUTTON_PLAIN} onClick={copyMail} type="button">
                  메일 내용 복사
                </button>
                <a className={BUTTON_PLAIN} href={mailtoUrl(draft)}>
                  메일 앱 다시 열기
                </a>
              </div>
              {copy === 'copied' ? (
                <p className="text-[13px] text-fd-muted-foreground leading-5">
                  받는 사람, 제목, 본문을 복사했습니다. 메일 앱에 붙여 넣어 보내면 됩니다
                </p>
              ) : null}
              {copy === 'failed' ? (
                <p className="text-[13px] text-fd-muted-foreground leading-5">
                  복사하지 못했습니다. 위 받는 사람과 제목을 직접 입력하면 됩니다
                </p>
              ) : null}
            </div>
          </details>
        </section>
      ) : null}
    </div>
  )
}
