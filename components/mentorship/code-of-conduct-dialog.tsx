'use client'

import { useEffect, useRef, useState } from 'react'
import { BUTTON_PLAIN, BUTTON_PRIMARY } from './styles'

export const CODE_OF_CONDUCT = [
  '제출물은 직접 만든 작업이어야 합니다. 멘토는 코드나 에세이를 대신 써 주지 않습니다',
  '질문은 구체적으로, 자료는 미리 준비합니다',
  '한 번에 한 멘토에게만 신청합니다. 같은 내용을 여러 멘토에게 동시에 보내지 않습니다',
  '운영진이 모든 메일을 함께 받습니다. 답장은 "전체 답장"으로 합니다',
  '서로 존중하는 언어를 씁니다. 불편한 일은 운영진에게 알립니다',
] as const

interface CodeOfConductDialogProps {
  open: boolean
  agreed: boolean
  onAgree: () => void
  onClose: () => void
}

/**
 * 행동강령 창
 * 새 창(window.open)이 아니라 페이지 안의 <dialog> 를 showModal() 로 띄워서 팝업 차단에 걸리지 않아요
 * 동의 전에는 Esc·바깥 클릭으로 닫히지 않고(브라우저가 닫으면 다시 띄워요), 뒤 화면은 누를 수 없어요(inert)
 * 동의한 뒤에는 '행동강령 보기'로 다시 열어 읽고 닫을 수 있어요
 */
export function CodeOfConductDialog({ open, agreed, onAgree, onClose }: CodeOfConductDialogProps) {
  const ref = useRef<HTMLDialogElement>(null)
  const [checked, setChecked] = useState(false)

  useEffect(() => {
    const dialog = ref.current
    if (!dialog) {
      return
    }
    if (open && !dialog.open) {
      dialog.showModal()
    }
    if (!open && dialog.open) {
      dialog.close()
    }
  }, [open])

  useEffect(() => {
    if (!open || agreed) {
      return
    }
    const blockEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault()
      }
    }
    window.addEventListener('keydown', blockEscape, true)
    return () => window.removeEventListener('keydown', blockEscape, true)
  }, [open, agreed])

  useEffect(() => {
    if (!open) {
      return
    }
    const root = document.documentElement
    const previous = root.style.overflow
    root.style.overflow = 'hidden'
    return () => {
      root.style.overflow = previous
    }
  }, [open])

  return (
    <dialog
      aria-labelledby="coc-title"
      className="m-auto max-h-[calc(100dvh-32px)] w-[calc(100%-32px)] max-w-[520px] overflow-y-auto break-keep rounded-[24px] border border-white/10 bg-[#1C1C1E] p-0 text-[#EBEBEB] backdrop:bg-black/75"
      onCancel={(event) => {
        if (agreed) {
          onClose()
        } else {
          event.preventDefault()
        }
      }}
      onClose={(event) => {
        // 브라우저가 Esc 로 강제로 닫아도 동의 전이면 다시 띄워요
        if (open && !agreed) {
          event.currentTarget.showModal()
        }
      }}
      ref={ref}
    >
      <div className="flex flex-col gap-5 p-6 md:p-7">
        <div className="flex flex-col gap-1.5">
          <h2 className="font-bold text-[22px] leading-7" id="coc-title">
            행동강령
          </h2>
          <p className="text-[15px] text-fd-muted-foreground leading-[23px]">
            멘토링을 신청하려면 행동강령에 동의해야 합니다
          </p>
        </div>
        <ul className="flex flex-col gap-2.5">
          {CODE_OF_CONDUCT.map((item) => (
            <li className="flex gap-2.5 text-[15px] leading-[23px]" key={item}>
              <span aria-hidden="true" className="mt-[9.5px] size-1 flex-none rounded-full bg-fd-muted-foreground" />
              {item}
            </li>
          ))}
        </ul>
        {agreed ? (
          <button className={BUTTON_PLAIN} onClick={onClose} type="button">
            닫기
          </button>
        ) : (
          <div className="flex flex-col gap-3">
            <label
              className={`flex min-h-14 cursor-pointer items-center gap-3 rounded-2xl px-4 transition-colors has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-[#0A84FF] ${checked ? 'bg-[var(--accent-soft)]' : 'bg-white/[0.05] hover:bg-white/8'}`}
            >
              <input
                checked={checked}
                className="size-[22px] flex-none cursor-pointer accent-[var(--accent)] outline-none"
                onChange={(event) => setChecked(event.target.checked)}
                type="checkbox"
              />
              <span className="font-semibold text-base">행동강령을 읽었고 동의합니다</span>
            </label>
            <button className={BUTTON_PRIMARY} disabled={!checked} onClick={onAgree} type="button">
              동의하고 멘토 보기
            </button>
          </div>
        )}
      </div>
    </dialog>
  )
}
