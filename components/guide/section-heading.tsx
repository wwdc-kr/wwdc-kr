'use client'

import { Check, Link2 } from 'lucide-react'
import { useEffect, useState } from 'react'

const COPIED_MS = 2000

interface Props {
  /** 섹션 주소. 페이지 주소 뒤 #id 로 이 섹션에 바로 와요 */
  id: string
  /** 제목 단계. 페이지 구조에 맞춰 h2 또는 h3 */
  level: 2 | 3
  className: string
  title: string
}

/** 섹션 제목과 그 섹션 링크 복사 버튼. 링크로 들어오면 상단 메뉴에 가리지 않게 위를 띄워요 */
export function SectionHeading({ id, level, className, title }: Props) {
  const [copied, setCopied] = useState<'idle' | 'copied' | 'failed'>('idle')
  const Tag = level === 2 ? 'h2' : 'h3'

  useEffect(() => {
    if (copied === 'idle') {
      return
    }
    const timer = setTimeout(() => setCopied('idle'), COPIED_MS)
    return () => clearTimeout(timer)
  }, [copied])

  const copy = async () => {
    const url = `${window.location.origin}${window.location.pathname}#${id}`
    try {
      await navigator.clipboard.writeText(url)
      window.history.replaceState(null, '', `#${id}`)
      setCopied('copied')
    } catch {
      setCopied('failed')
    }
  }

  return (
    <Tag className={`${className} flex scroll-mt-20 items-center gap-2`} id={id}>
      {title}
      <button
        aria-label={`${title} 링크 복사`}
        className="inline-flex size-7 flex-none items-center justify-center rounded-full text-fd-muted-foreground transition-colors hover:bg-white/10 hover:text-[#EBEBEB] focus-visible:bg-white/10 focus-visible:text-[#EBEBEB] focus-visible:outline-none"
        onClick={copy}
        type="button"
      >
        {copied === 'copied' ? (
          <Check aria-hidden="true" className="size-4 text-[var(--accent)]" />
        ) : (
          <Link2 aria-hidden="true" className="size-4" />
        )}
      </button>
      <span aria-live="polite" className="font-medium text-[13px] text-fd-muted-foreground">
        {copied === 'copied' ? '링크를 복사했습니다' : null}
        {copied === 'failed' ? '복사하지 못했습니다. 주소창의 링크를 써 주세요' : null}
      </span>
    </Tag>
  )
}
