/**
 * 커뮤니티 이벤트 목록
 * 새 행사를 열면 맨 위에 하나 추가해요. 날짜가 오늘이거나 아직 오지 않았으면 '예정된 이벤트', 지나면 자동으로 '지난 이벤트'로 넘어가요
 * 썸네일은 public/event-thumbnails/ 에 넣고 '/event-thumbnails/파일이름' 으로 적어요. /events 페이지 주소와 겹치지 않게 폴더를 따로 써요. 없으면 커뮤니티 주황 그라데이션을 써요
 */
export interface CommunityEvent {
  title: string
  /** 행사 날짜, 한국 시간 기준 YYYY-MM-DD */
  date: string
  /** 여러 날 행사면 마지막 날 */
  endDate?: string
  /** 날짜를 정확히 정하지 못했을 때 보여줄 문구. 예: '2026년 12월 중순 – 2027년 1월 23일'. 정렬과 예정/지난 판단은 date, endDate 로 해요 */
  dateLabel?: string
  /** 예: '14:00 – 18:00' */
  time?: string
  /** 주관. 첫 번째가 대표로 보여요 */
  hosts: string[]
  place: string
  placeUrl?: string
  /** 위젯에 보이는 한두 줄 소개 */
  summary?: string
  /** 펼쳤을 때 보이는 상세 설명 */
  description?: string
  /** 신청 페이지나 소개 게시물 */
  url?: string
  /** url 버튼 문구. 기본은 '행사 자세히 보기' */
  urlLabel?: string
  /** Luma 행사 ID(evt-…). 있으면 홈 행사 카드 버튼이 Luma 등록 창을 띄워요 */
  lumaEventId?: string
  /** 참가 등록(티켓)이 열리는 때. ISO 8601, 시간대 포함. 그 전에는 등록 버튼 대신 남은 시간을 보여 줘요 */
  registrationOpensAt?: string
  thumbnail?: string
}

export const EVENTS: CommunityEvent[] = [
  {
    title: 'Asia Student App Challenge 서울 Kickoff',
    date: '2027-01-04',
    time: '13:00 – 17:00',
    hosts: ['CSS'],
    place: '서울 아셈타워',
    placeUrl: 'https://maps.apple/p/C~QajqsRtxJEZh',
    summary: '사전 신청 12월 18일 – 27일 · 45명 내외 선발',
    description:
      'Asia Student App Challenge는 서울, 도쿄, 싱가포르, 타이베이, 쿠알라룸푸르 등 도시별 Swift Student Challenge 수상자들이 학생 개발자에게 인사이트를 나누는 이벤트 시리즈 Swift Students Cafe에서 여는 앱 개발 챌린지입니다. 챌린지에 참가해 장원(카테고리별 우수자)이 되어 보세요\n\n사전 신청제로 45명 내외를 선발합니다. 신청 기간은 2026년 12월 18일부터 27일까지입니다',
    url: 'https://luma.com/x6bcwwof',
    urlLabel: '참가 신청하기',
    lumaEventId: 'evt-yA8CQ77MLM8sQGb',
    registrationOpensAt: '2026-12-18T10:00:00+09:00',
    thumbnail: '/event-thumbnails/2027-01-04-asia-student-app-challenge-seoul.webp',
  },
  {
    title: 'Swift Students Cafe: Iterate on Your Idea (포항🇰🇷)',
    date: '2026-06-17',
    hosts: ['CSS'],
    place: 'Apple Developer Academy @ POSTECH',
    placeUrl:
      'https://maps.apple.com/place?address=37666%20%EB%8C%80%ED%95%9C%EB%AF%BC%EA%B5%AD%20%EA%B2%BD%EC%83%81%EB%B6%81%EB%8F%84%20%ED%8F%AC%ED%95%AD%EC%8B%9C%20%EB%82%A8%EA%B5%AC%20%EC%A7%80%EA%B3%A1%EB%A1%9C%2080&coordinate=36.014267,129.325791&name=%ED%8F%AC%ED%95%AD%EA%B3%B5%EA%B3%BC%EB%8C%80%ED%95%99%EA%B5%90&place-id=IBB6AF9AE1850021E&map=explore',
    url: 'https://www.instagram.com/p/DZxN-pmFEks/?utm_source=ig_web_copy_link&igsh=MzRlODBiNWFlZA==',
    thumbnail: '/event-thumbnails/2026-06-17-swift-students-cafe-pohang.jpg',
  },
  {
    title: 'WWDC26 Watch Party',
    date: '2026-06-08',
    hosts: [
      'CSS',
      'Apple Developer Academy Alumni',
      'Apple Developer Academy @ POSTECH',
      "Let'Swift",
      'Spatial Developers Korea',
      'Paul & MARK',
    ],
    place: '세바시 데마코 홀',
    placeUrl:
      'https://maps.apple.com/place?address=%EB%8C%80%ED%95%9C%EB%AF%BC%EA%B5%AD%20%EC%84%9C%EC%9A%B8%ED%8A%B9%EB%B3%84%EC%8B%9C%20%EA%B0%95%EB%82%A8%EA%B5%AC%20%ED%85%8C%ED%97%A4%EB%9E%80%EB%A1%9C53%EA%B8%B8%2016,%2006149&coordinate=37.505552,127.046949&name=%ED%85%8C%ED%97%A4%EB%9E%80%EB%A1%9C53%EA%B8%B8%2016&map=explore',
    url: 'https://www.instagram.com/p/DZXJaOmm-ug/?utm_source=ig_web_copy_link&igsh=MzRlODBiNWFlZA==',
    thumbnail: '/event-thumbnails/2026-06-08-wwdc26-watch-party.jpg',
  },
  {
    title: '#SwiftStudentsCafe: Crafting Standout Apps',
    date: '2026-04-13',
    hosts: ['try! Swift Tokyo', 'CSS', 'Swift Students Community Japan', 'Swift Student Collective'],
    place: '도쿄 타치가와 고토부키야홀',
    url: 'https://swiftstudents.jp/en/activities/2026-04-13-try-swift-2026',
    thumbnail: '/event-thumbnails/2026-04-13-swift-students-cafe-tokyo.jpg',
  },
  {
    title: 'Swift Students Cafe (서울 🇰🇷)',
    date: '2026-02-07',
    hosts: ['CSS'],
    place: '아셈타워',
    placeUrl: 'https://maps.apple/p/C~QajqsRtxJEZh',
    url: 'https://www.instagram.com/p/DUe1NdRD1D_/?igsh=ZnB6a2pjN2JkMGpp',
    thumbnail: '/event-thumbnails/2026-02-07-swift-students-cafe-seoul.jpg',
  },
  {
    title: 'Swift Student Challenge 시작하기 (서울 🇰🇷)',
    date: '2026-01-10',
    hosts: ['CSS'],
    place: '건국대학교 서울캠퍼스 경영관',
    placeUrl:
      'https://maps.apple.com/place?address=%EB%8C%80%ED%95%9C%EB%AF%BC%EA%B5%AD%20%EC%84%9C%EC%9A%B8%ED%8A%B9%EB%B3%84%EC%8B%9C%20%EA%B4%91%EC%A7%84%EA%B5%AC%20%EB%8A%A5%EB%8F%99%EB%A1%9C16%EA%B8%B8%2050-12,%2005021&coordinate=37.544299,127.076086&name=%EA%B1%B4%EA%B5%AD%EB%8C%80%ED%95%99%EA%B5%90&place-id=I38538C9B3BCF8A15&map=explore',
    url: 'https://www.instagram.com/p/DTXq-oSj1cl/?utm_source=ig_web_copy_link&igsh=MzRlODBiNWFlZA==',
    thumbnail: '/event-thumbnails/2026-01-10-hello-ssc.jpg',
  },
  {
    title: 'WWDC25 Recap for Swift Students',
    date: '2025-07-24',
    hosts: ['Swift Students Community Japan'],
    place: '도쿄 롯폰기힐즈',
    placeUrl:
      'https://maps.apple.com/?address=%E3%80%92106-6108,%20%E6%9D%B1%E4%BA%AC%E9%83%BD%E6%B8%AF%E5%8C%BA,%20%E5%85%AD%E6%9C%AC%E6%9C%A86%E4%B8%81%E7%9B%AE10-1&auid=971970032463694870&ll=35.660397,139.729222&lsp=9902&q=%E5%85%AD%E6%9C%AC%E6%9C%A8%E3%83%92%E3%83%AB%E3%82%BA',
    url: 'https://www.instagram.com/p/DMupYJEvlq5/?utm_source=ig_web_copy_link&igsh=MzRlODBiNWFlZA==',
    thumbnail: '/event-thumbnails/2025-07-24-wwdc25-recap.jpg',
  },
  {
    title: 'WWDC25 Watch Party',
    date: '2025-06-09',
    hosts: ['CSS', 'Apple Developer Academy Alumni'],
    place: '시디즈 더 프로그레시브 성수',
    placeUrl:
      'https://maps.apple.com/?address=%EB%8C%80%ED%95%9C%EB%AF%BC%EA%B5%AD%20%EC%84%9C%EC%9A%B8%ED%8A%B9%EB%B3%84%EC%8B%9C%20%EC%84%B1%EB%8F%99%EA%B5%AC%20%EC%95%84%EC%B0%A8%EC%82%B0%EB%A1%9C%2078,%2004782&auid=16063653768510417260&ll=37.545327,127.052588&lsp=9902&q=%EC%8B%9C%EB%94%94%EC%A6%88%20%EB%8D%94%ED%94%84%EB%A1%9C%EA%B7%B8%EB%A0%88%EC%8B%9C%EB%B8%8C',
    url: 'https://www.instagram.com/p/DKtKhoUvUtk/?utm_source=ig_web_copy_link&igsh=MW05aXA4eW8zdGJ5cw==',
    thumbnail: '/event-thumbnails/2025-06-09-wwdc25-watch-party.jpg',
  },
  {
    title: "위너스데이 (Winners'Day)",
    date: '2025-01-05',
    hosts: ['CSS'],
    place: '중앙대학교 흑석캠퍼스 100주년기념관',
    placeUrl:
      'https://maps.apple.com/?address=%EB%8C%80%ED%95%9C%EB%AF%BC%EA%B5%AD%20%EC%84%9C%EC%9A%B8%ED%8A%B9%EB%B3%84%EC%8B%9C%20%EB%8F%99%EC%9E%91%EA%B5%AC%20%ED%9D%91%EC%84%9D%EB%A1%9C%2084,%2006974&auid=11109813186676205104&ll=37.502581,126.957069&lsp=9902&q=%EC%A4%91%EC%95%99%EB%8C%80%ED%95%99%EA%B5%90%EB%B8%94%EB%A3%A8%EB%AF%B8%EB%A5%B4%ED%99%80308%EA%B4%80',
    url: 'https://www.instagram.com/p/DEc_nTHTQXY/?utm_source=ig_web_copy_link&igsh=MzRlODBiNWFlZA==',
    thumbnail: '/event-thumbnails/2025-01-05-winners-day.jpg',
  },
  {
    title: "위너스나잇 (Winners'Night)",
    date: '2023-12-23',
    hosts: ['CSS'],
    place: '서울 서초 OpenUp',
    placeUrl:
      'https://maps.apple.com/?address=%EB%8C%80%ED%95%9C%EB%AF%BC%EA%B5%AD%20%EC%84%9C%EC%9A%B8%ED%8A%B9%EB%B3%84%EC%8B%9C%20%EC%84%9C%EC%B4%88%EA%B5%AC%20%EC%84%9C%EC%B4%88%EB%8C%80%EB%A1%9C40%EA%B8%B8%2083,%2006657&ll=37.487865,127.008937&q=%EC%84%9C%EC%B4%88%EB%8C%80%EB%A1%9C40%EA%B8%B8%2083',
    url: 'https://www.instagram.com/p/C1MRxp3P6k2/?utm_source=ig_web_copy_link&igsh=MzRlODBiNWFlZA==',
    thumbnail: '/event-thumbnails/2023-12-23-winners-night.jpg',
  },
]

const SEOUL_DATE = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Seoul' })
const WEEKDAYS = ['일', '월', '화', '수', '목', '금', '토'] as const

/** 한국 시간 기준 오늘, YYYY-MM-DD */
export function todayInSeoul(now: Date = new Date()): string {
  return SEOUL_DATE.format(now)
}

/** 오늘을 기준으로 예정된 행사(가까운 순)와 지난 행사(최근 순)로 나눠요 */
export function splitEvents(today: string = todayInSeoul()) {
  const upcoming = EVENTS.filter((event) => (event.endDate ?? event.date) >= today).sort((a, b) =>
    a.date.localeCompare(b.date)
  )
  const past = EVENTS.filter((event) => (event.endDate ?? event.date) < today).sort((a, b) =>
    b.date.localeCompare(a.date)
  )
  return { upcoming, past }
}

const HOST_FULL_NAMES: Record<string, string> = { CSS: 'Community for Swift Students' }

/** 데이터에는 줄임말(CSS)로 적고, 보여줄 때는 정식 이름으로 */
export function hostFullName(host: string): string {
  return HOST_FULL_NAMES[host] ?? host
}

/** 주관이 여럿이면 'CSS 외 4곳의 커뮤니티' 처럼 줄여요 */
export function hostsLabel(hosts: string[]): string {
  if (hosts.length <= 1) {
    return hosts[0] ?? ''
  }
  return `${hosts[0]} 외 ${hosts.length - 1}곳의 커뮤니티`
}

function parseDate(date: string) {
  const [year, month, day] = date.split('-').map(Number)
  const weekday = WEEKDAYS[new Date(Date.UTC(year, month - 1, day)).getUTCDay()]
  return { year, month, day, weekday }
}

/** '2026년 6월 17일 (수)', 여러 날이면 '2026년 6월 17일 (수) – 6월 18일 (목)' */
export function formatEventDate(event: Pick<CommunityEvent, 'date' | 'endDate' | 'dateLabel'>): string {
  if (event.dateLabel) {
    return event.dateLabel
  }
  const start = parseDate(event.date)
  const label = `${start.year}년 ${start.month}월 ${start.day}일 (${start.weekday})`
  if (!event.endDate || event.endDate === event.date) {
    return label
  }
  const end = parseDate(event.endDate)
  const endYear = end.year === start.year ? '' : `${end.year}년 `
  return `${label} – ${endYear}${end.month}월 ${end.day}일 (${end.weekday})`
}

/** 지난 이벤트 타임라인의 날짜 칸: '6월 17일', '2026 · 수요일' */
export function timelineDate(date: string) {
  const { year, month, day, weekday } = parseDate(date)
  return { day: `${month}월 ${day}일`, detail: `${year} · ${weekday}요일` }
}
