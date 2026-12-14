/**
 * 가짜 Gmail·스프레드시트로 setup·sync·doGet·sendReminders 를 돌려 보는 테스트
 * 실행: node --test _mentorship-apps-script/test/
 */
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import vm from 'node:vm'

const source = readFileSync(new URL('../Code.gs', import.meta.url), 'utf8')
const HOUR = 60 * 60 * 1000

class FakeRange {
  constructor(sheet, row, column, rows, columns) {
    Object.assign(this, { sheet, row, column, rows, columns })
  }
  getValues() {
    return Array.from({ length: this.rows }, (_, r) =>
      Array.from({ length: this.columns }, (_, c) => this.sheet.cell(this.row + r, this.column + c))
    )
  }
  setValues(values) {
    values.forEach((line, r) => {
      line.forEach((value, c) => {
        this.sheet.set(this.row + r, this.column + c, value)
      })
    })
    return this
  }
  setNumberFormat() {
    return this
  }
  setFontWeight() {
    return this
  }
}

class FakeSheet {
  constructor() {
    this.cells = []
  }
  cell(row, column) {
    return this.cells[row - 1]?.[column - 1] ?? ''
  }
  set(row, column, value) {
    while (this.cells.length < row) {
      this.cells.push([])
    }
    this.cells[row - 1][column - 1] = value
  }
  getRange(row, column, rows = 1, columns = 1) {
    return new FakeRange(this, row, column, rows, columns)
  }
  getLastColumn() {
    return Math.max(0, ...this.cells.map((line) => line.length))
  }
  getLastRow() {
    for (let index = this.cells.length; index > 0; index -= 1) {
      if (this.cells[index - 1].some((value) => value !== '' && value !== undefined)) {
        return index
      }
    }
    return 0
  }
  getMaxRows() {
    return 1000
  }
  setFrozenRows() {
    return this
  }
}

function message({ id, from, to = '', cc = '', body = '', date }) {
  return {
    getId: () => id,
    getFrom: () => from,
    getTo: () => to,
    getCc: () => cc,
    getPlainBody: () => body,
    getDate: () => date,
  }
}

function createEnvironment(threads) {
  const sheets = new Map()
  const triggers = []
  const properties = new Map()
  const sentMail = []
  const spreadsheet = {
    getSheetByName: (name) => sheets.get(name) ?? null,
    insertSheet: (name) => {
      const sheet = new FakeSheet()
      sheets.set(name, sheet)
      return sheet
    },
    setSpreadsheetTimeZone: () => undefined,
  }
  const globals = {
    console: { error: () => undefined },
    SpreadsheetApp: { getActive: () => spreadsheet },
    ScriptApp: {
      getProjectTriggers: () => triggers,
      newTrigger: (handler) => ({
        timeBased: () => ({
          everyMinutes: () => ({
            create: () => triggers.push({ getHandlerFunction: () => handler }),
          }),
        }),
      }),
    },
    LockService: { getScriptLock: () => ({ tryLock: () => true, releaseLock: () => undefined }) },
    PropertiesService: {
      getScriptProperties: () => ({
        getProperty: (key) => properties.get(key) ?? null,
        setProperty: (key, value) => properties.set(key, value),
      }),
    },
    GmailApp: {
      search: (_query, start, max) => threads.slice(start, start + max),
    },
    MailApp: { sendEmail: (mail) => sentMail.push(mail) },
    ContentService: {
      MimeType: { JSON: 'json' },
      createTextOutput: (text) => ({ setMimeType: () => ({ text }) }),
    },
    Utilities: { formatDate: (date) => date.toISOString().slice(0, 10) },
  }
  const gs = vm.runInNewContext(`${source}\n;({ setup, sync, doGet, sendReminders, onTimer, computeStatus })`, globals)
  return { gs, sheets, triggers, sentMail }
}

const OPS = 'wwdc.scholars.kr@gmail.com'
const received = new Date(Date.now() - 2 * HOUR)

function applicationThread(threadId, menteeEmail, mentorId, minutesLater = 0) {
  return {
    getId: () => threadId,
    getMessages: () => [
      message({
        id: `${threadId}-1`,
        from: `"멘티" <${menteeEmail}>`,
        to: `wwdc.scholars.kr+${mentorId}@gmail.com`,
        body: '■ 이름: 홍길동\n■ 앱 한 줄 소개: 테스트',
        date: new Date(received.getTime() + minutesLater * 60 * 1000),
      }),
    ],
  }
}

function setupMentors(sheets) {
  sheets
    .get('멘토')
    .getRange(2, 1, 2, 4)
    .setValues([
      ['kim-haneul', '김하늘', 'kim@mentor.com', '열림'],
      ['lee-seoyun', '이서윤', 'lee@mentor.com', '마감'],
    ])
}

const rowsOf = (sheets) => {
  const sheet = sheets.get('신청')
  return sheet.getRange(2, 1, Math.max(0, sheet.getLastRow() - 1), 12).getValues()
}

test('setup 을 두 번 실행해도 탭·머리글·설정·트리거가 중복되지 않는다', () => {
  const { gs, sheets, triggers } = createEnvironment([])
  gs.setup()
  gs.setup()
  assert.equal(triggers.length, 1)
  assert.equal(sheets.size, 3)
  assert.equal(sheets.get('설정').getLastRow(), 9)
  assert.equal(sheets.get('신청').getLastRow(), 1)
  assert.equal(sheets.get('신청').cell(1, 12), '메모')
})

test('같은 메일을 두 번 동기화해도 한 번만 기록하고, 중복 의심을 표시한다', () => {
  const threads = [
    applicationThread('t1', 'm@x.com', 'kim-haneul'),
    applicationThread('t2', 'm@x.com', 'lee-seoyun', 10),
    applicationThread('t3', 'n@x.com', 'nobody'),
  ]
  const { gs, sheets } = createEnvironment(threads)
  gs.setup()
  setupMentors(sheets)
  gs.sync()
  gs.sync()
  const rows = rowsOf(sheets)
  assert.equal(rows.length, 3)
  assert.deepEqual(
    rows.map((row) => [row[3], row[4], row[7], row[8]]),
    [
      ['kim-haneul', '홍길동', '신청', '예'],
      ['lee-seoyun', '홍길동', '신청', '예'],
      ['미분류', '홍길동', '미분류', ''],
    ]
  )
})

test('운영진이 바꾼 제외·메모는 그대로 두고, 미분류에 멘토 id 를 채우면 신청이 된다', () => {
  const threads = [applicationThread('t1', 'm@x.com', 'kim-haneul'), applicationThread('t3', 'n@x.com', 'nobody')]
  const { gs, sheets } = createEnvironment(threads)
  gs.setup()
  setupMentors(sheets)
  gs.sync()
  const sheet = sheets.get('신청')
  sheet.set(2, 8, '제외')
  sheet.set(2, 12, '운영진 메모')
  sheet.set(3, 4, 'lee-seoyun')
  gs.sync()
  const rows = rowsOf(sheets)
  assert.equal(rows[0][7], '제외')
  assert.equal(rows[0][11], '운영진 메모')
  assert.equal(rows[1][3], 'lee-seoyun')
  assert.equal(rows[1][7], '신청')
})

test('멘토 답장과 추천 태그를 반영하고, 웹 앱 응답에 개인 정보가 없다', () => {
  const reply = {
    getId: () => 't1',
    getMessages: () => [
      ...applicationThread('t1', 'm@x.com', 'kim-haneul').getMessages(),
      message({ id: 't1-2', from: 'Kim <KIM@mentor.com>', to: OPS, body: '#다른멘토추천', date: new Date() }),
    ],
  }
  const { gs, sheets } = createEnvironment([reply, applicationThread('t2', 'p@x.com', 'lee-seoyun')])
  gs.setup()
  setupMentors(sheets)
  gs.sync()
  const rows = rowsOf(sheets)
  assert.equal(rows[0][7], '다른 멘토 추천')
  assert.ok(rows[0][6] instanceof Date || rows[0][6] !== '')

  const response = JSON.parse(gs.doGet().text)
  assert.deepEqual(Object.keys(response).sort(), ['mentors', 'periodEnded', 'updatedAt'])
  assert.deepEqual(response.mentors, [
    { id: 'kim-haneul', status: 'open' },
    { id: 'lee-seoyun', status: 'full' },
  ])
  const text = JSON.stringify(response)
  for (const secret of ['@', '홍길동', '김하늘', 'mentor.com']) {
    assert.equal(text.includes(secret), false, secret)
  }
})

test('무응답 신청에 상기 메일을 한 번만 보낸다', () => {
  const old = {
    getId: () => 'old',
    getMessages: () => [
      message({
        id: 'old-1',
        from: 'm@x.com',
        to: 'wwdc.scholars.kr+kim-haneul@gmail.com',
        body: '■ 이름: 늦은 답장',
        date: new Date(Date.now() - 49 * HOUR),
      }),
    ],
  }
  const { gs, sheets, sentMail } = createEnvironment([old])
  gs.setup()
  setupMentors(sheets)
  gs.onTimer()
  gs.onTimer()
  assert.equal(rowsOf(sheets)[0][7], '무응답')
  assert.equal(sentMail.length, 1)
  assert.equal(sentMail[0].to, 'kim@mentor.com')
  assert.equal(sentMail[0].cc, OPS)
})

test('예전 정원 열이 남아 있어도 제목으로 멘토 열을 찾는다', () => {
  const { gs, sheets } = createEnvironment([])
  gs.setup()
  const sheet = sheets.get('멘토')
  sheet.getRange(1, 1, 3, 5).setValues([
    ['id', '이름', '메일', '정원', '상태 지정'],
    ['kim-haneul', '김하늘', 'kim@mentor.com', 0, ''],
    ['lee-seoyun', '이서윤', 'lee@mentor.com', 4, '마감'],
  ])
  const response = JSON.parse(gs.doGet().text)
  assert.deepEqual(response.mentors, [
    { id: 'kim-haneul', status: 'open' },
    { id: 'lee-seoyun', status: 'full' },
  ])
})
