'use client'

import Image from 'next/image'
import type { Mentor } from '@/lib/mentorship'
import { BUTTON_PRIMARY, FOCUS } from './styles'

/** 카드에 보일 마감 여부 */
export interface SeatState {
  status: 'open' | 'full'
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

interface MentorCardProps {
  mentor: Mentor
  seat: SeatState
  agreed: boolean
  highlighted: boolean
  copied: boolean
  onApply: (mentor: Mentor) => void
  onCopyLink: (mentor: Mentor) => void
}

export function MentorCard({ mentor, seat, agreed, highlighted, copied, onApply, onCopyLink }: MentorCardProps) {
  const full = seat.status === 'full'
  const hintId = `${mentor.id}-hint`
  return (
    <li
      className={`flex scroll-mt-24 flex-col gap-4 rounded-[18px] bg-[#191919] p-5 transition-shadow md:p-6 ${highlighted ? 'ring-2 ring-[#FF9500]' : ''}`}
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
            className="flex size-12 flex-none items-center justify-center rounded-full bg-[#FF9500]/16 font-bold text-[#FF9500] text-lg"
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
          {mentor.pitch ? <p className="font-semibold text-base leading-6">{mentor.pitch}</p> : null}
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
          disabled={full || !agreed}
          onClick={() => onApply(mentor)}
          type="button"
        >
          {full ? '이번 기간 마감' : '메일로 신청하기'}
        </button>
        <div className="flex items-center justify-between gap-3">
          <span className="text-[13px] text-fd-muted-foreground leading-5" id={hintId}>
            {full ? '신청을 마감했습니다' : null}
          </span>
          <button
            className={`-mr-2 min-h-11 flex-none rounded-lg px-2 font-semibold text-[#6AA6FF] text-[13px] hover:underline ${FOCUS}`}
            onClick={() => onCopyLink(mentor)}
            type="button"
          >
            {copied ? '링크를 복사했습니다' : '이 멘토 링크 복사'}
          </button>
        </div>
      </div>
    </li>
  )
}
