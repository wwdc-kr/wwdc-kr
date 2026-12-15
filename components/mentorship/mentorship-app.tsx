'use client'

import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  isBeforeOpen,
  isPeriodOver,
  isValidMentorId,
  MENTOR_FIELDS,
  type Mentor,
  type MentorField,
  type MentorshipConfig,
  mailDraft,
  mailtoUrl,
  shortDate,
} from '@/lib/mentorship'
import { ApplySheet } from './apply-sheet'
import { CodeOfConductDialog } from './code-of-conduct-dialog'
import { MentorCard, type SeatState } from './mentor-card'
import { CARD, FOCUS, H2 } from './styles'
import { type LiveState, useLiveStatus } from './use-live-status'

const ALL = '전체'
const PERIOD_CHECK_MS = 60_000

function PeriodEndedNotice() {
  return (
    <p className="rounded-2xl bg-white/[0.05] px-4 py-3 font-semibold text-[15px] leading-[23px]">
      이번 기간 멘토링 신청이 끝났습니다
    </p>
  )
}

function FieldFilter({
  fields,
  value,
  onChange,
}: {
  fields: string[]
  value: string
  onChange: (value: string) => void
}) {
  return (
    <fieldset className="flex flex-wrap gap-2">
      <legend className="sr-only">분야</legend>
      {[ALL, ...fields].map((field) => {
        const selected = field === value
        return (
          <button
            aria-pressed={selected}
            className={`min-h-11 rounded-full px-4 font-semibold text-[15px] transition-colors ${FOCUS} ${selected ? 'bg-[#EBEBEB] text-[#121212]' : 'bg-white/10 text-[#EBEBEB] hover:bg-white/16'}`}
            key={field}
            onClick={() => onChange(field)}
            type="button"
          >
            {field}
          </button>
        )
      })}
    </fieldset>
  )
}

function seatFor(mentor: Mentor, live: LiveState, ended: boolean, beforeOpen: boolean): SeatState {
  if (ended) {
    return { status: 'full' }
  }
  if (beforeOpen) {
    return { status: 'soon' }
  }
  const found = live.kind === 'ok' ? live.data.mentors.find((item) => item.id === mentor.id) : undefined
  return { status: (found ?? mentor).status === 'full' ? 'full' : 'open' }
}

/** 주소의 #mentor-id. 형식에 맞지 않으면 null */
function useHashMentor() {
  const [id, setId] = useState<string | null>(null)
  useEffect(() => {
    const read = () => {
      const value = decodeURIComponent(window.location.hash.slice(1))
      setId(isValidMentorId(value) ? value : null)
    }
    read()
    window.addEventListener('hashchange', read)
    return () => window.removeEventListener('hashchange', read)
  }, [])
  return id
}

/**
 * 신청 시작 전인지, 기간이 끝났는지. 페이지를 연 뒤 1분마다 다시 봐요
 * 정적 HTML 에서는 시작 전으로 그려서, 시각을 확인하기 전에 신청 버튼이 켜지지 않게 해요
 */
function usePeriodPhase(opensAt: string, end: string) {
  const [phase, setPhase] = useState({ beforeOpen: true, over: false })
  useEffect(() => {
    const check = () => {
      const now = new Date()
      setPhase({ beforeOpen: isBeforeOpen(opensAt, now), over: isPeriodOver(end, now) })
    }
    check()
    const timer = setInterval(check, PERIOD_CHECK_MS)
    return () => clearInterval(timer)
  }, [opensAt, end])
  return phase
}

/** 한쪽으로 쏠리지 않게 섞은 새 배열 */
function shuffled<T>(items: T[]): T[] {
  const copy = [...items]
  for (let index = copy.length - 1; index > 0; index -= 1) {
    const other = Math.floor(Math.random() * (index + 1))
    ;[copy[index], copy[other]] = [copy[other], copy[index]]
  }
  return copy
}

/**
 * 페이지를 열 때마다 멘토 순서를 섞어요. 특정 멘토에게 신청이 몰리지 않게 해요
 * 서버 HTML 과 맞추려고 처음엔 원래 순서로 그리고, 브라우저에서 한 번 섞어요. 필터를 바꿔도 다시 섞지 않아요
 */
function useShuffledMentors(mentors: Mentor[]) {
  const [order, setOrder] = useState(mentors)
  useEffect(() => {
    setOrder(shuffled(mentors))
  }, [mentors])
  return order
}

export function MentorshipApp({ config }: { config: MentorshipConfig }) {
  const [agreed, setAgreed] = useState(false)
  const [conductOpen, setConductOpen] = useState(true)
  const [field, setField] = useState(ALL)
  const [sheetMentor, setSheetMentor] = useState<Mentor | null>(null)
  const live = useLiveStatus(config.statusApi)
  const hashId = useHashMentor()
  const phase = usePeriodPhase(config.period.opensAt, config.period.end)
  const ended = phase.over || (live.kind === 'ok' && live.data.periodEnded)

  const validMentors = useMemo(() => config.mentors.filter((mentor) => isValidMentorId(mentor.id)), [config.mentors])
  const mentors = useShuffledMentors(validMentors)
  const fields = useMemo(
    () => MENTOR_FIELDS.filter((name) => mentors.some((mentor) => mentor.fields.includes(name))),
    [mentors]
  )

  useEffect(() => {
    for (const mentor of config.mentors) {
      if (!isValidMentorId(mentor.id)) {
        console.warn(`[mentorship] id 형식이 맞지 않아 목록에서 제외했습니다: ${JSON.stringify(mentor.id)}`)
      }
    }
  }, [config.mentors])

  useEffect(() => {
    if (!hashId) {
      return
    }
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    document.getElementById(hashId)?.scrollIntoView({ block: 'center', behavior: reduceMotion ? 'auto' : 'smooth' })
    // 순서를 섞은 뒤에도 그 카드로 다시 가요
  }, [hashId, mentors])

  const apply = useCallback(
    (mentor: Mentor) => {
      window.location.href = mailtoUrl(mailDraft(config, mentor))
      setSheetMentor(mentor)
    },
    [config]
  )

  const closeSheet = useCallback(() => setSheetMentor(null), [])
  const agree = useCallback(() => {
    setAgreed(true)
    setConductOpen(false)
  }, [])
  const closeConduct = useCallback(() => setConductOpen(false), [])

  const visible = mentors.filter(
    (mentor) => field === ALL || mentor.fields.includes(field as MentorField) || mentor.id === hashId
  )

  return (
    <>
      <header className="flex flex-col gap-3">
        <h1 className="font-bold text-[34px] leading-[42px] tracking-[-0.6px] md:text-[44px] md:leading-[54px]">
          App Challenge 멘토링
        </h1>
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
          <p className="font-semibold text-[17px] leading-[26px]">
            기간: {shortDate(config.period.start)} ~ {shortDate(config.period.end)}
          </p>
          <button
            className={`-mx-2 min-h-11 rounded-lg px-2 font-semibold text-[15px] text-[var(--accent)] hover:underline ${FOCUS}`}
            onClick={() => setConductOpen(true)}
            type="button"
          >
            행동강령 보기
          </button>
        </div>
      </header>

      <section aria-labelledby="mentors-heading" className="pt-12">
        <h2 className={H2} id="mentors-heading">
          멘토 찾기
        </h2>
        <div className="flex flex-col gap-4">
          {fields.length > 1 ? <FieldFilter fields={fields} onChange={setField} value={field} /> : null}
          {ended ? <PeriodEndedNotice /> : null}
          {ended ? null : (
            <p className="rounded-2xl bg-[var(--accent-soft)] px-4 py-3 font-semibold text-[15px] text-[var(--accent)] leading-[23px]">
              멘토가 48시간 안에 답하지 않거나 다른 멘토를 추천하면, 그 멘토에게 다시 신청해도 됩니다
            </p>
          )}
          {visible.length ? (
            <ul className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
              {visible.map((mentor) => (
                <MentorCard
                  agreed={agreed}
                  highlighted={mentor.id === hashId}
                  key={mentor.id}
                  mentor={mentor}
                  onApply={apply}
                  seat={seatFor(mentor, live, ended, phase.beforeOpen)}
                />
              ))}
            </ul>
          ) : (
            <p className={`${CARD} text-fd-muted-foreground`}>멘토 목록을 준비하고 있습니다</p>
          )}
        </div>
      </section>

      <CodeOfConductDialog agreed={agreed} onAgree={agree} onClose={closeConduct} open={conductOpen} />

      <ApplySheet
        draft={sheetMentor ? mailDraft(config, sheetMentor) : null}
        mentorName={sheetMentor?.name ?? null}
        onClose={closeSheet}
      />
    </>
  )
}
