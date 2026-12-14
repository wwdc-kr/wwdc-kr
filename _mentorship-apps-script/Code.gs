/**
 * App Challenge 멘토링 운영 스크립트
 *
 * 운영진 스프레드시트에 붙은(container-bound) Apps Script 로 써요. 저장소의 이 파일은 원본 보관용이에요
 * - 운영진 Gmail 을 읽어 '신청' 탭에 멘티·멘토 명단을 쌓아요 (sync)
 * - 멘토별 마감 여부를 웹 앱으로 알려 줘요 (doGet). 응답에 개인 정보는 넣지 않아요
 * - 무응답 신청이 있으면 멘토에게 한 번 알려요 (sendReminders)
 *
 * 맨 아래 '순수 함수' 묶음은 Gmail·시트 없이 입력만으로 동작해요. test/ 에서 Node 로 검사해요
 */

const TIME_ZONE = 'Asia/Seoul'
const MINUTE_MS = 60 * 1000
const HOUR_MS = 60 * MINUTE_MS
const DAY_MS = 24 * HOUR_MS
const PAGE_SIZE = 100
const WEB_SYNC_INTERVAL_MS = MINUTE_MS
const TRIGGER_MINUTES = 5
const LOCK_WAIT_MS = 30 * 1000
const LAST_SYNC_KEY = 'LAST_SYNC'

const SHEETS = { mentors: '멘토', applications: '신청', settings: '설정' }

const MENTOR_COLUMNS = [
  ['id', 'id'],
  ['name', '이름'],
  ['emails', '메일'],
  ['override', '상태 지정'],
]

/** 마지막 '메모' 열은 운영진 몫이라 스크립트가 쓰지 않아요 */
const APPLICATION_COLUMNS = [
  ['messageId', '메시지 ID'],
  ['threadId', '스레드 ID'],
  ['receivedAt', '받은 시각'],
  ['mentorId', '멘토 id'],
  ['menteeName', '멘티 이름'],
  ['menteeEmail', '멘티 메일'],
  ['firstReplyAt', '멘토 첫 답장'],
  ['status', '상태'],
  ['duplicate', '중복 의심'],
  ['reminderAt', '상기 발송'],
  ['mailLink', '메일 링크'],
  ['memo', '메모'],
]
const SCRIPT_COLUMN_COUNT = APPLICATION_COLUMNS.length - 1
const DATE_COLUMNS = ['receivedAt', 'firstReplyAt', 'reminderAt']

const DEFAULT_SETTINGS = [
  ['opsLocal', 'wwdc.scholars.kr'],
  ['subject', 'App Challenge Mentorship'],
  ['periodStart', '2027-01-05'],
  ['periodEnd', '2027-01-13'],
  ['noReplyHours', '48'],
  ['duplicateMinutes', '15'],
  ['sendReminders', '예'],
  ['redirectTag', '#다른멘토추천'],
]

const STATUS = {
  applied: '신청',
  active: '진행 중',
  redirected: '다른 멘토 추천',
  noReply: '무응답',
  excluded: '제외',
  unclassified: '미분류',
}
const ACTIVE_STATUSES = [STATUS.applied, STATUS.active, STATUS.noReply]
const OPEN = '열림'
const CLOSED = '마감'
const YES = '예'

/* ───────────────────────── 설치 ───────────────────────── */

/** 탭·머리글·설정 기본값·5분 트리거를 만들어요. 여러 번 실행해도 중복되지 않아요 */
function setup() {
  const spreadsheet = SpreadsheetApp.getActive()
  spreadsheet.setSpreadsheetTimeZone(TIME_ZONE)

  ensureSheet_(spreadsheet, SHEETS.mentors, MENTOR_COLUMNS)
  const applications = ensureSheet_(spreadsheet, SHEETS.applications, APPLICATION_COLUMNS)
  const settings = ensureSheet_(spreadsheet, SHEETS.settings, [
    ['key', '키'],
    ['value', '값'],
  ])

  for (const key of DATE_COLUMNS) {
    const column = columnIndex_(APPLICATION_COLUMNS, key) + 1
    applications.getRange(2, column, applications.getMaxRows() - 1, 1).setNumberFormat('yyyy-mm-dd hh:mm')
  }

  const existing = settings.getLastRow() > 1 ? settings.getRange(2, 1, settings.getLastRow() - 1, 1).getValues() : []
  const existingKeys = existing.map((row) => String(row[0]).trim())
  const missing = DEFAULT_SETTINGS.filter(([key]) => !existingKeys.includes(key))
  if (missing.length) {
    settings.getRange(settings.getLastRow() + 1, 1, missing.length, 2).setValues(missing)
  }

  const hasTrigger = ScriptApp.getProjectTriggers().some((trigger) => trigger.getHandlerFunction() === 'onTimer')
  if (!hasTrigger) {
    ScriptApp.newTrigger('onTimer').timeBased().everyMinutes(TRIGGER_MINUTES).create()
  }
}

function ensureSheet_(spreadsheet, name, columns) {
  const sheet = spreadsheet.getSheetByName(name) || spreadsheet.insertSheet(name)
  const headers = columns.map(([, header]) => header)
  const firstRow = sheet.getRange(1, 1, 1, headers.length).getValues()[0]
  if (firstRow.every((cell) => cell === '')) {
    sheet.getRange(1, 1, 1, headers.length).setValues([headers]).setFontWeight('bold')
    sheet.setFrozenRows(1)
  }
  return sheet
}

/* ───────────────────────── 트리거 ───────────────────────── */

/** 5분 트리거가 불러요 */
function onTimer() {
  withLock_(LOCK_WAIT_MS, () => {
    syncLocked_()
    sendRemindersLocked_()
  })
}

/** 메일함을 읽어 '신청' 탭을 갱신해요 */
function sync() {
  return withLock_(LOCK_WAIT_MS, syncLocked_)
}

/** 무응답 신청에 멘토 상기 메일을 한 번 보내요 */
function sendReminders() {
  return withLock_(LOCK_WAIT_MS, sendRemindersLocked_)
}

function withLock_(waitMs, task) {
  const lock = LockService.getScriptLock()
  if (!lock.tryLock(waitMs)) {
    return false
  }
  try {
    task()
    return true
  } finally {
    lock.releaseLock()
  }
}

/* ───────────────────────── 웹 앱 ───────────────────────── */

/** 멘토별 마감 여부 JSON. 메일 주소·이름·신청 내역은 넣지 않아요 */
function doGet() {
  try {
    const lastSync = Number(PropertiesService.getScriptProperties().getProperty(LAST_SYNC_KEY) || 0)
    if (Date.now() - lastSync > WEB_SYNC_INTERVAL_MS) {
      withLock_(0, syncLocked_)
    }
    return json_(computeStatus())
  } catch (error) {
    console.error(error)
    return json_({ error: 'unavailable' })
  }
}

function json_(value) {
  return ContentService.createTextOutput(JSON.stringify(value)).setMimeType(ContentService.MimeType.JSON)
}

/** { updatedAt, periodEnded, mentors: [{ id, status }] } */
function computeStatus() {
  const spreadsheet = SpreadsheetApp.getActive()
  const settings = readSettings_(spreadsheet)
  const mentors = readMentors_(spreadsheet)
  const now = new Date()
  const period = { end: settings.periodEnd }
  return {
    updatedAt: kstIso(now),
    periodEnded: isPeriodOver(period.end, now),
    mentors: mentors.map((mentor) => ({ id: mentor.id, status: decideStatus(mentor, now, period) })),
  }
}

/* ───────────────────────── 동기화 ───────────────────────── */

function syncLocked_() {
  const spreadsheet = SpreadsheetApp.getActive()
  const settings = readSettings_(spreadsheet)
  const mentors = readMentors_(spreadsheet)
  const table = readApplications_(spreadsheet)
  const rows = table.rows

  const state = {
    settings,
    rows,
    mentorIds: new Set(mentors.map((mentor) => mentor.id)),
    mentorByEmail: mentorEmailMap(mentors),
    opsAddress: `${settings.opsLocal}@gmail.com`.toLowerCase(),
    knownMessages: new Set(rows.map((row) => String(row.messageId))),
    rowByThread: new Map(rows.map((row) => [String(row.threadId), row])),
  }

  const query = `subject:"${settings.subject}" newer_than:45d`
  for (let start = 0; ; start += PAGE_SIZE) {
    const threads = GmailApp.search(query, start, PAGE_SIZE)
    for (const thread of threads) {
      processThread_(thread, state)
    }
    if (threads.length < PAGE_SIZE) {
      break
    }
  }

  const now = new Date()
  const noReplyMs = Number(settings.noReplyHours) * HOUR_MS
  for (const row of rows) {
    if (row.status === STATUS.unclassified && state.mentorIds.has(String(row.mentorId).trim().toLowerCase())) {
      row.mentorId = String(row.mentorId).trim().toLowerCase()
      row.status = STATUS.applied
    }
    if (shouldMarkNoReply(row, now, noReplyMs)) {
      row.status = STATUS.noReply
    }
  }

  writeApplications_(table)
  PropertiesService.getScriptProperties().setProperty(LAST_SYNC_KEY, String(Date.now()))
}

function processThread_(thread, state) {
  const threadId = thread.getId()
  const messages = thread.getMessages()
  messages.forEach((message, index) => {
    const from = parseEmail(message.getFrom())
    if (!from || from === state.opsAddress) {
      return
    }
    const mentorId = state.mentorByEmail.get(from)
    if (mentorId) {
      const row = state.rowByThread.get(threadId)
      if (row) {
        applyMentorReply(row, message.getDate(), message.getPlainBody(), state.settings.redirectTag)
      }
      return
    }
    if (index !== 0 || state.knownMessages.has(message.getId())) {
      return
    }
    const row = newApplication_(message, threadId, state)
    const minutes = Number(state.settings.duplicateMinutes)
    for (const other of findDuplicates(state.rows, row, minutes)) {
      other.duplicate = YES
      row.duplicate = YES
    }
    state.rows.push(row)
    state.knownMessages.add(row.messageId)
    state.rowByThread.set(threadId, row)
  })
}

function newApplication_(message, threadId, state) {
  const recipients = [message.getTo(), message.getCc()].filter(Boolean).join(', ')
  const alias = parseAlias(recipients, state.settings.opsLocal)
  const known = alias !== null && state.mentorIds.has(alias)
  return {
    messageId: message.getId(),
    threadId,
    receivedAt: message.getDate(),
    mentorId: known ? alias : STATUS.unclassified,
    menteeName: parseMenteeName(message.getPlainBody()) || parseDisplayName(message.getFrom()) || '',
    menteeEmail: parseEmail(message.getFrom()) || '',
    firstReplyAt: '',
    status: known ? STATUS.applied : STATUS.unclassified,
    duplicate: '',
    reminderAt: '',
    mailLink: mailLink(threadId),
    memo: '',
  }
}

/* ───────────────────────── 상기 메일 ───────────────────────── */

function sendRemindersLocked_() {
  const spreadsheet = SpreadsheetApp.getActive()
  const settings = readSettings_(spreadsheet)
  if (String(settings.sendReminders).trim() !== YES) {
    return
  }
  const mentors = new Map(readMentors_(spreadsheet).map((mentor) => [mentor.id, mentor]))
  const table = readApplications_(spreadsheet)
  const opsAddress = `${settings.opsLocal}@gmail.com`
  let sent = 0
  for (const row of table.rows) {
    const mentor = mentors.get(String(row.mentorId))
    if (row.status !== STATUS.noReply || row.reminderAt || !mentor || mentor.emails.length === 0) {
      continue
    }
    MailApp.sendEmail({
      to: mentor.emails.join(','),
      cc: opsAddress,
      subject: `[${settings.subject}] 답장을 기다리는 신청이 있어요`,
      body: reminderBody(mentor.name, row.menteeName, formatKst(row.receivedAt), settings.subject),
    })
    row.reminderAt = new Date()
    sent += 1
  }
  if (sent > 0) {
    writeApplications_(table)
  }
}

/* ───────────────────────── 시트 읽기·쓰기 ───────────────────────── */

function readSettings_(spreadsheet) {
  const settings = Object.fromEntries(DEFAULT_SETTINGS)
  const sheet = spreadsheet.getSheetByName(SHEETS.settings)
  if (sheet && sheet.getLastRow() > 1) {
    for (const [key, value] of sheet.getRange(2, 1, sheet.getLastRow() - 1, 2).getValues()) {
      const name = String(key).trim()
      if (name && value !== '') {
        settings[name] = value instanceof Date ? Utilities.formatDate(value, TIME_ZONE, 'yyyy-MM-dd') : String(value).trim()
      }
    }
  }
  return settings
}

function readMentors_(spreadsheet) {
  const sheet = spreadsheet.getSheetByName(SHEETS.mentors)
  if (!sheet || sheet.getLastRow() < 2) {
    return []
  }
  // 열 순서가 아니라 1행 제목으로 찾아요. 예전 '정원' 열이 남아 있어도 괜찮아요
  const [headers, ...lines] = sheet.getRange(1, 1, sheet.getLastRow(), sheet.getLastColumn()).getValues()
  const positions = MENTOR_COLUMNS.map(([, header]) => headers.map((cell) => String(cell).trim()).indexOf(header))
  return lines
    .map((line) => toMentor(positions.map((position) => (position < 0 ? '' : line[position]))))
    .filter((mentor) => mentor.id)
}

function readApplications_(spreadsheet) {
  const sheet = spreadsheet.getSheetByName(SHEETS.applications)
  const count = Math.max(0, sheet.getLastRow() - 1)
  const values = count ? sheet.getRange(2, 1, count, APPLICATION_COLUMNS.length).getValues() : []
  return { sheet, originalCount: count, rows: values.map((row) => fromRow(APPLICATION_COLUMNS, row)) }
}

/** 스크립트 몫 열(1~11)만 한 번에 써요. '메모' 열은 건드리지 않아요 */
function writeApplications_(table) {
  if (table.rows.length === 0) {
    return
  }
  const values = table.rows.map((row) => toRow(APPLICATION_COLUMNS, row).slice(0, SCRIPT_COLUMN_COUNT))
  table.sheet.getRange(2, 1, values.length, SCRIPT_COLUMN_COUNT).setValues(values)
}

function columnIndex_(columns, key) {
  return columns.findIndex(([name]) => name === key)
}

/* ───────────────────────── 순수 함수 ───────────────────────── */

function escapeRegExp(text) {
  return String(text).replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

/** To·Cc 헤더에서 '{opsLocal}+{id}@gmail.com' 의 id 를 찾아요. 대소문자 무시, 없으면 null */
function parseAlias(addressHeader, opsLocal) {
  if (!addressHeader) {
    return null
  }
  const pattern = new RegExp(`${escapeRegExp(opsLocal)}\\+([a-z0-9-]+)@gmail\\.com`, 'i')
  const match = String(addressHeader).match(pattern)
  return match ? match[1].toLowerCase() : null
}

/** 본문의 '■ 이름:' 줄. 비었거나 없으면 null */
function parseMenteeName(body) {
  const match = String(body || '').match(/^[ \t]*■[ \t]*이름[ \t]*[:：][ \t]*([^\r\n]*)/m)
  if (!match) {
    return null
  }
  const name = match[1].trim()
  return name || null
}

/** '"이름" <a@b.com>' 이나 'a@b.com' 에서 주소만, 소문자로 */
function parseEmail(fromHeader) {
  const text = String(fromHeader || '').trim()
  const angle = text.match(/<([^<>\s]+@[^<>\s]+)>/)
  if (angle) {
    return angle[1].toLowerCase()
  }
  const bare = text.match(/[^\s<>"',;]+@[^\s<>"',;]+/)
  return bare ? bare[0].toLowerCase() : null
}

/** '"이름" <a@b.com>' 에서 이름만. 없으면 null */
function parseDisplayName(fromHeader) {
  const text = String(fromHeader || '')
  const index = text.indexOf('<')
  if (index <= 0) {
    return null
  }
  const name = text
    .slice(0, index)
    .trim()
    .replace(/^"(.*)"$/, '$1')
    .trim()
  return name || null
}

function isRedirect(body, tag) {
  return Boolean(tag) && String(body || '').includes(tag)
}

/** 기간 마지막 날 다음 날 KST 0시 */
function periodEndsAt(end) {
  return new Date(Date.parse(`${end}T00:00:00+09:00`) + DAY_MS)
}

function isPeriodOver(end, now) {
  return now.getTime() >= periodEndsAt(end).getTime()
}

/**
 * 마감 여부. 정원은 따로 세지 않고 운영진이 '상태 지정'으로 정해요
 * 기간이 끝났거나 '상태 지정'이 '마감'이면 full, 그 밖에는 open
 */
function decideStatus(mentor, now, period) {
  if (isPeriodOver(period.end, now)) {
    return 'full'
  }
  return String(mentor.override || '').trim() === CLOSED ? 'full' : 'open'
}

/** 같은 멘티 메일이 minutes 분 안에 다른 멘토에게 신청한 행들 */
function findDuplicates(rows, candidate, minutes) {
  if (!candidate.menteeEmail || candidate.mentorId === STATUS.unclassified) {
    return []
  }
  const windowMs = Number(minutes) * MINUTE_MS
  const at = new Date(candidate.receivedAt).getTime()
  return rows.filter(
    (row) =>
      row.menteeEmail === candidate.menteeEmail &&
      row.mentorId !== candidate.mentorId &&
      row.mentorId !== STATUS.unclassified &&
      Math.abs(new Date(row.receivedAt).getTime() - at) <= windowMs
  )
}

/** 신청 상태로 noReplyMs 가 지나도록 멘토 첫 답장이 없으면 true */
function shouldMarkNoReply(row, now, noReplyMs) {
  if (row.status !== STATUS.applied || row.firstReplyAt) {
    return false
  }
  const received = new Date(row.receivedAt).getTime()
  return !Number.isNaN(received) && now.getTime() - received > noReplyMs
}

/**
 * 멘토가 보낸 메일 반영
 * 첫 답장 시각을 적고 신청·무응답이면 진행 중으로. 추천 태그가 있으면 다른 멘토 추천으로
 * 제외·미분류는 건드리지 않아요
 */
function applyMentorReply(row, sentAt, body, redirectTag) {
  if (row.status === STATUS.excluded || row.status === STATUS.unclassified) {
    return row
  }
  if (!row.firstReplyAt) {
    row.firstReplyAt = sentAt
    if (row.status === STATUS.applied || row.status === STATUS.noReply) {
      row.status = STATUS.active
    }
  }
  if (isRedirect(body, redirectTag) && ACTIVE_STATUSES.includes(row.status)) {
    row.status = STATUS.redirected
  }
  return row
}

/** 멘토 '메일' 칸(쉼표로 여러 개)을 주소 → 멘토 id 로 */
function mentorEmailMap(mentors) {
  const map = new Map()
  for (const mentor of mentors) {
    for (const email of mentor.emails) {
      map.set(email, mentor.id)
    }
  }
  return map
}

function toMentor(values) {
  const mentor = fromRow(MENTOR_COLUMNS, values)
  return {
    id: String(mentor.id).trim().toLowerCase(),
    name: String(mentor.name).trim(),
    emails: String(mentor.emails)
      .split(/[,\s]+/)
      .map((email) => email.trim().toLowerCase())
      .filter(Boolean),
    override: String(mentor.override).trim() || OPEN,
  }
}

function fromRow(columns, values) {
  const row = {}
  columns.forEach(([key], index) => {
    row[key] = values[index] === undefined ? '' : values[index]
  })
  return row
}

function toRow(columns, row) {
  return columns.map(([key]) => (row[key] === undefined || row[key] === null ? '' : row[key]))
}

function mailLink(threadId) {
  return `https://mail.google.com/mail/u/0/#all/${threadId}`
}

/** KST 기준 ISO 문자열 '2027-01-06T14:32:10+09:00' */
function kstIso(date) {
  const shifted = new Date(date.getTime() + 9 * HOUR_MS)
  return `${shifted.toISOString().slice(0, 19)}+09:00`
}

/** KST 'YYYY-MM-DD HH:mm'. 날짜가 아니면 빈 문자열 */
function formatKst(value) {
  const time = new Date(value).getTime()
  if (Number.isNaN(time)) {
    return ''
  }
  return kstIso(new Date(time)).slice(0, 16).replace('T', ' ')
}

function reminderBody(mentorName, menteeName, receivedAt, subject) {
  return [
    `${mentorName} 멘토님, 안녕하세요`,
    '',
    '답장을 기다리는 멘토링 신청이 있어요',
    '',
    `멘티: ${menteeName || '(이름 없음)'}`,
    `받은 시각: ${receivedAt}`,
    '',
    `받은편지함에서 제목 '${subject}'을 찾아 주세요`,
    '답장은 "전체 답장"으로 운영진 주소를 유지해 주세요',
    '',
    'Community for Swift Students 운영진',
  ].join('\n')
}
