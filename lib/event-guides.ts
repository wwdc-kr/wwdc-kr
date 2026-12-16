// 빌드할 때 서버 컴포넌트에서만 읽어요 (node:fs 사용)
import { readdirSync, readFileSync } from 'node:fs'
import path from 'node:path'
import { getThumbnailColor } from '@/lib/event-colors'
import { type CommunityEvent, EVENTS } from '@/lib/events'

/**
 * 참가자 안내 페이지 (/guide/<slug>)
 * event-guides/<행사 id>.json 파일 하나가 페이지 하나예요. 쓰는 법은 그 폴더의 README.md
 * 링크를 아는 사람만 열어요. 메뉴·홈·행사 페이지·검색·사이트맵에 연결하지 않아요
 */

const GUIDES_DIR = path.join(process.cwd(), 'event-guides')
/** 배너를 파일 이름만 적으면 public/event-guides/<행사 id>/ 에서 찾아요 */
const BANNER_DIR = '/event-guides'
/** 강조색을 정하지 않았고 썸네일에서도 못 뽑으면 쓰는 색 */
const DEFAULT_ACCENT = '#FF9F0A'

export interface GuideSpeaker {
  name: string
  award?: string | null
}

/** 행사 전에 준비할 것 한 줄. link 가 있으면 줄 끝에 설치 링크로 보여요 */
export interface GuidePrep {
  text: string
  link?: { label: string; href: string } | null
  /** true 면 link 를 다음 줄에 보여요 */
  linkBreak?: boolean
  /** 설치 방법 같은 순서. 항목 아래 번호 목록으로 보여요 */
  steps?: string[]
}

export interface GuideSession {
  /** 세션 시간. 제목 바로 위 한 줄로 보여요 */
  time?: string | null
  title: string
  /** 영문 제목. 제목 바로 아래 한 줄로 보여요 */
  titleEn?: string | null
  /** 세부 항목. 점 목록으로 제목 아래(발표자 위)에 보여요 */
  items?: string[]
  body?: string | null
  speakers?: GuideSpeaker[]
  /** 발표자가 정해지지 않았으면 true. "연사자 추후 공개"로 보여요. speakers 가 있으면 speakers 가 우선이에요 */
  speakersTbd?: boolean
}

export interface GuideProgramItem {
  time: string
  title: string
  part?: string | null
  body?: string | null
  sessions?: GuideSession[]
  /** 파트 사전 준비. 꼭 지켜주세요와 프로그램 사이 "사전 준비" 섹션에 파트별로 모여 보여요 */
  prep?: GuidePrep[]
}

interface GuideFile {
  slug: string
  event?: string | null
  title?: string | null
  date?: string | null
  time?: string | null
  banner?: string | null
  accent?: string | null
  checkin?: { time: string; note?: string | null } | null
  place?: {
    name: string
    detail?: string | null
    maps?: { apple?: string | null; naver?: string | null; google?: string | null } | null
    transit?: { line: string; text: string }[]
    note?: string | null
  } | null
  codeOfConduct?: string | null
  contact?: { instagram: string; note?: string | null; hashtags?: string[] } | null
  rules?: { title: string; body: string }[]
  program?: GuideProgramItem[]
}

export interface EventGuide extends Omit<GuideFile, 'title' | 'date' | 'banner' | 'accent'> {
  title: string
  date: string
  banner: string | null
  accent: { color: string; soft: string; on: string }
}

/** 썸네일 파일 이름이 행사 id예요 ('/event-thumbnails/2027-01-04-….webp' → '2027-01-04-…') */
function eventId(event: CommunityEvent) {
  return event.thumbnail ? path.parse(event.thumbnail).name : null
}

function readGuideFiles() {
  return readdirSync(GUIDES_DIR)
    .filter((file) => file.endsWith('.json'))
    .map((file) => ({
      id: path.parse(file).name,
      data: JSON.parse(readFileSync(path.join(GUIDES_DIR, file), 'utf8')) as GuideFile,
    }))
}

export function getGuideSlugs() {
  return readGuideFiles().map(({ data }) => data.slug)
}

type Hsl = [number, number, number]

function hexToHsl(hex: string): Hsl {
  const digits = hex.replace('#', '')
  const [r, g, b] = [0, 2, 4].map((start) => Number.parseInt(digits.slice(start, start + 2), 16) / 255)
  const max = Math.max(r, g, b)
  const min = Math.min(r, g, b)
  const l = (max + min) / 2
  if (max === min) {
    return [0, 0, l]
  }
  const d = max - min
  const s = l > 0.5 ? d / (2 - max - min) : d / (max + min)
  let h = 0
  if (max === r) {
    h = (g - b) / d + (g < b ? 6 : 0)
  } else if (max === g) {
    h = (b - r) / d + 2
  } else {
    h = (r - g) / d + 4
  }
  return [h * 60, s, l]
}

const hsl = ([h, s, l]: Hsl) => `hsl(${Math.round(h)} ${Math.round(s * 100)}% ${Math.round(l * 100)}%)`

/** 썸네일 대표색을 어두운 배경(#121212) 위에서 잘 읽히게 밝혀요. '#658591' → 하늘색 */
function brighten(hex: string): string {
  const [h, s] = hexToHsl(hex)
  return hsl([h, Math.min(Math.max(s, 0.45), 0.6), 0.65])
}

function accentSet(color: string) {
  // 강조색 바탕 위 글자는 같은 색조의 아주 어두운 색
  const [h, s] = color.startsWith('#') ? hexToHsl(color) : [0, 0, 0]
  return {
    color,
    soft: `color-mix(in srgb, ${color} 14%, transparent)`,
    on: color.startsWith('#') ? hsl([h, Math.min(s, 0.55), 0.13]) : '#121212',
  }
}

async function resolveAccent(guide: GuideFile, event: CommunityEvent | undefined) {
  if (guide.accent) {
    return accentSet(guide.accent)
  }
  const thumbnailColor = event?.thumbnail ? await getThumbnailColor(event.thumbnail) : null
  if (!thumbnailColor) {
    return accentSet(DEFAULT_ACCENT)
  }
  const [h, s] = hexToHsl(thumbnailColor)
  return { ...accentSet(brighten(thumbnailColor)), on: hsl([h, Math.min(s, 0.55), 0.13]) }
}

export async function getGuide(slug: string): Promise<EventGuide | null> {
  const found = readGuideFiles().find(({ data }) => data.slug === slug)
  if (!found) {
    return null
  }
  const { id, data } = found
  const eventKey = data.event ?? id
  const event = EVENTS.find((item) => eventId(item) === eventKey)
  const title = data.title ?? event?.title
  const date = data.date ?? event?.date
  if (!(title && date)) {
    throw new Error(`event-guides/${id}.json: title, date 가 없고 lib/events.ts 에서도 찾지 못했어요`)
  }
  let banner: string | null = null
  if (data.banner) {
    banner = data.banner.startsWith('/') ? data.banner : `${BANNER_DIR}/${id}/${data.banner}`
  }
  return {
    ...data,
    title,
    date,
    time: data.time ?? event?.time ?? null,
    banner,
    accent: await resolveAccent(data, event),
  }
}

/** 행사 id 로 참가자 안내 페이지의 강조색을 찾아요. 다른 페이지가 같은 색을 쓸 때 써요 */
export async function getGuideAccentByEvent(eventKey: string): Promise<EventGuide['accent'] | null> {
  const found = readGuideFiles().find(({ id, data }) => (data.event ?? id) === eventKey)
  if (!found) {
    return null
  }
  const event = EVENTS.find((item) => eventId(item) === eventKey)
  return await resolveAccent(found.data, event)
}

/** '13:30 – 14:15' → 45. 끝 시간이 없으면 null */
export function durationMinutes(range: string): number | null {
  const [start, end] = range.split('–').map((part) => part.trim().split(':').map(Number))
  if (!(start && end) || start.length < 2 || end.length < 2) {
    return null
  }
  return end[0] * 60 + end[1] - (start[0] * 60 + start[1])
}
