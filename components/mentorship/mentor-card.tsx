'use client'

import { Quote } from 'lucide-react'
import Image from 'next/image'
import type { Mentor } from '@/lib/mentorship'
import { BUTTON_PRIMARY } from './styles'

/** 카드에 보일 마감 여부 */
export interface SeatState {
  /** soon: 신청 시작 전 */
  status: 'soon' | 'open' | 'full'
}

function SeatBadge({ seat }: { seat: SeatState }) {
  if (seat.status !== 'full') {
    return null
  }
  return (
    <span className="flex-none rounded-full bg-white/8 px-2.5 py-1 font-semibold text-[13px] text-fd-muted-foreground">
      마감
    </span>
  )
}

function buttonLabel(status: SeatState['status']) {
  if (status === 'full') {
    return '이번 기간 마감'
  }
  if (status === 'soon') {
    return '멘토링 오픈 전'
  }
  return '메일로 신청하기'
}

interface MentorCardProps {
  mentor: Mentor
  seat: SeatState
  agreed: boolean
  highlighted: boolean
  onApply: (mentor: Mentor) => void
}

export function MentorCard({ mentor, seat, agreed, highlighted, onApply }: MentorCardProps) {
  const full = seat.status === 'full'
  const soon = seat.status === 'soon'
  const hintId = `${mentor.id}-hint`
  return (
    <li
      className={`flex scroll-mt-24 flex-col gap-4 rounded-[18px] bg-[#191919] p-5 transition-shadow md:p-6 ${highlighted ? 'ring-2 ring-[var(--accent)]' : ''}`}
      id={mentor.id}
    >
      <div className="flex items-start gap-3">
        {mentor.photo ? (
          <Image
            alt=""
            className="size-12 flex-none rounded-full bg-[#2A2A2A] object-cover"
            height={48}
            src={mentor.photo}
            width={48}
          />
        ) : (
          <span
            aria-hidden="true"
            className="flex size-12 flex-none items-center justify-center rounded-full bg-[var(--accent-soft)] font-bold text-[var(--accent)] text-lg"
          >
            {mentor.name.slice(0, 1)}
          </span>
        )}
        <div className="flex min-w-0 flex-1 flex-col gap-0.5">
          <h3 className="font-bold text-[17px] leading-6">{mentor.name}</h3>
          <span className="text-[13px] text-fd-muted-foreground leading-5">{mentor.fields.join(' · ')}</span>
          <span className="text-[13px] text-fd-muted-foreground leading-5">{mentor.award}</span>
        </div>
        <SeatBadge seat={seat} />
      </div>

      {mentor.pitch || mentor.notFor ? (
        <div className="flex flex-col gap-1.5">
          {mentor.pitch ? (
            <>
              <Quote
                aria-hidden="true"
                className="size-5 rotate-180 fill-current text-[var(--accent)]"
                strokeWidth={0}
              />
              <p className="font-semibold text-base leading-6">{mentor.pitch}</p>
            </>
          ) : null}
          {mentor.notFor ? <p className="text-fd-muted-foreground text-sm leading-[21px]">{mentor.notFor}</p> : null}
        </div>
      ) : null}

      {mentor.tags.length ? (
        <ul aria-label="태그" className="flex flex-wrap gap-1.5">
          {mentor.tags.map((tag) => (
            <li className="rounded-full bg-white/8 px-2.5 py-1 text-[#EBEBEB]/85 text-[13px]" key={tag}>
              {tag}
            </li>
          ))}
        </ul>
      ) : null}

      <div className="mt-auto flex flex-col gap-1 pt-1">
        <button
          aria-describedby={full ? hintId : undefined}
          className={`${BUTTON_PRIMARY} w-full`}
          disabled={full || soon || !agreed}
          onClick={() => onApply(mentor)}
          type="button"
        >
          {buttonLabel(seat.status)}
        </button>
        {full ? (
          <span className="text-[13px] text-fd-muted-foreground leading-5" id={hintId}>
            신청을 마감했습니다
          </span>
        ) : null}
      </div>
    </li>
  )
}
