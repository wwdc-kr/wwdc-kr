/**
 * App Challenge 멘토링 신청 페이지에서 쓰는 데이터 형식과 순수 함수
 * 원본 데이터는 mentorship/mentors.json. 운영진이 커밋으로 관리해요
 * 멘토 개인 메일 주소는 어디에도 두지 않아요. 멘티는 운영진 Gmail 의 멘토별 별칭 주소로 보내요
 */

export const MENTOR_FIELDS = ['Tech', 'Ideation', 'Design', 'Essay'] as const
export type MentorField = (typeof MENTOR_FIELDS)[number]
export type MentorStatus = 'open' | 'full'

export interface Mentor {
  id: string
  name: string
  /** 맡는 분야. 여러 개일 수 있어요 */
  fields: MentorField[]
  award: string
  /** 원형 프로필 사진 경로 (public 기준). 없으면 이름 첫 글자를 보여 줘요 */
  photo?: string
  tags: string[]
  pitch: string
  notFor: string
  /** 웹 앱을 불러오지 못했을 때만 쓰는 대체값 */
  status: MentorStatus
}

export interface MentorshipConfig {
  /** 색을 맞출 참가자 안내 페이지의 행사 id (event-guides 파일 이름) */
  guideEvent: string
  ops: string
  subject: string
  /** opensAt: 신청을 받기 시작하는 시각 (ISO, KST). 그 전에는 신청 버튼이 꺼져 있어요 */
  period: { start: string; opensAt: string; end: string }
  statusApi: string
  mentors: Mentor[]
}

/** 웹 앱(Apps Script doGet) 응답 */
export interface LiveStatus {
  updatedAt: string
  periodEnded: boolean
  mentors: { id: string; status: MentorStatus }[]
}

const MENTOR_ID = /^[a-z0-9-]+$/
const KST_OFFSET = '+09:00'
const MS_PER_DAY = 86_400_000

export function isValidMentorId(id: unknown): id is string {
  return typeof id === 'string' && MENTOR_ID.test(id)
}

/** 'wwdc.scholars.kr@gmail.com' + 'kim-haneul' → 'wwdc.scholars.kr+kim-haneul@gmail.com' */
export function mentorAlias(ops: string, id: string) {
  const at = ops.lastIndexOf('@')
  return `${ops.slice(0, at)}+${id}${ops.slice(at)}`
}

/** 기간 마지막 날 다음 날 KST 0시 */
export function periodEndsAt(end: string) {
  return new Date(Date.parse(`${end}T00:00:00${KST_OFFSET}`) + MS_PER_DAY)
}

export function isPeriodOver(end: string, now: Date) {
  return now.getTime() >= periodEndsAt(end).getTime()
}

/** 신청 시작 전인지. 시각을 읽지 못하면 열린 것으로 봐요 */
export function isBeforeOpen(opensAt: string, now: Date) {
  const opens = Date.parse(opensAt)
  return !Number.isNaN(opens) && now.getTime() < opens
}

/** '2027-01-05' → '1/5' */
export function shortDate(date: string) {
  const [, month, day] = date.split('-').map(Number)
  return `${month}/${day}`
}

/** 신청 양식. 운영 스크립트가 '■ 이름:' 줄을 읽으니 형식을 바꾸면 Code.gs 의 parseMenteeName 도 함께 바꿔요 */
export function applicationBody(mentorName: string) {
  return [
    `안녕하세요, ${mentorName} 멘토님.`,
    'Asia Student App Challenge 멘토링을 신청합니다.',
    '',
    '■ 이름:',
    '■ 앱 한 줄 소개:',
    '■ 현재 단계 (아이디어 / 프로토타입 / 구현 중 / 마무리·에세이):',
    '■ 받고 싶은 멘토링 분야 (Tech / Ideation / Design / Essay):',
    '■ 관련 기술 (예: SwiftUI, AVFoundation):',
    '',
    '■ 질문 (최대 3개 · 맥락 → 시도해 본 것 → 막힌 지점 순서로)',
    '1.',
    '2.',
    '3.',
    '',
    '■ 자료 링크 (저장소, 스크린샷, 화면 녹화, Figma 등):',
    '',
    '※ 행동강령에 동의했습니다.',
    '※ 이 메일은 운영진 주소를 거쳐 멘토에게 전달됩니다. 답장은 "전체 답장"으로 운영진 주소를 유지해 주세요.',
  ].join('\r\n')
}

export interface MailDraft {
  to: string
  subject: string
  body: string
}

export function mailDraft(config: Pick<MentorshipConfig, 'ops' | 'subject'>, mentor: Pick<Mentor, 'id' | 'name'>) {
  return {
    to: mentorAlias(config.ops, mentor.id),
    subject: config.subject,
    body: applicationBody(mentor.name),
  } satisfies MailDraft
}

/** 참조(Cc)는 넣지 않아요. 받는 사람이 곧 운영진 메일함이에요 */
export function mailtoUrl({ to, subject, body }: MailDraft) {
  return `mailto:${to}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`
}

export function gmailComposeUrl({ to, subject, body }: MailDraft) {
  const query = [
    'view=cm',
    'fs=1',
    `to=${encodeURIComponent(to)}`,
    `su=${encodeURIComponent(subject)}`,
    `body=${encodeURIComponent(body)}`,
  ].join('&')
  return `https://mail.google.com/mail/?${query}`
}

export function mailAsText({ to, subject, body }: MailDraft) {
  return `받는 사람: ${to}\r\n제목: ${subject}\r\n\r\n${body}`
}
