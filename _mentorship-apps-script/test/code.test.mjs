/**
 * Code.gs 의 순수 함수 단위 테스트
 * 실행: node --test _mentorship-apps-script/test/
 * Code.gs 를 vm 으로 불러와 함수만 꺼내 써요. Gmail·시트 API 는 부르지 않아요
 */
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import vm from 'node:vm'

const EXPORTS = [
  'parseAlias',
  'parseMenteeName',
  'parseEmail',
  'parseDisplayName',
  'isRedirect',
  'decideStatus',
  'findDuplicates',
  'shouldMarkNoReply',
  'applyMentorReply',
  'isPeriodOver',
  'kstIso',
  'toMentor',
]

const source = readFileSync(new URL('../Code.gs', import.meta.url), 'utf8')
const gs = vm.runInNewContext(`${source}\n;({ ${EXPORTS.join(', ')} })`, {})

const OPS = 'wwdc.scholars.kr'
const PERIOD = { end: '2027-01-13' }
const DURING = new Date('2027-01-08T12:00:00+09:00')
const MINUTE = 60 * 1000

/** vm 안에서 만든 배열은 다른 Array 라서 비교 전에 옮겨요 */
const mentorIds = (rows) => Array.from(rows, (row) => row.mentorId)

test('별칭 추출: 대소문자, 여러 수신자, 별칭 없음', () => {
  assert.equal(gs.parseAlias('wwdc.scholars.kr+kim-haneul@gmail.com', OPS), 'kim-haneul')
  assert.equal(gs.parseAlias('WWDC.Scholars.KR+Kim-Haneul@Gmail.com', OPS), 'kim-haneul')
  assert.equal(
    gs.parseAlias('"친구" <friend@example.com>, 운영진 <wwdc.scholars.kr+lee-seoyun@gmail.com>', OPS),
    'lee-seoyun'
  )
  assert.equal(gs.parseAlias('wwdc.scholars.kr@gmail.com', OPS), null)
  assert.equal(gs.parseAlias('wwdcXscholars.kr+kim@gmail.com', OPS), null)
  assert.equal(gs.parseAlias('', OPS), null)
})

test('이름 파싱: 양식 그대로, 공백 변형, 줄 없음', () => {
  assert.equal(gs.parseMenteeName('안녕하세요\r\n\r\n■ 이름: 홍길동\r\n■ 앱 한 줄 소개:'), '홍길동')
  assert.equal(gs.parseMenteeName('■이름 :   김 학생  \n다음 줄'), '김 학생')
  assert.equal(gs.parseMenteeName('  ■ 이름：Lee\n'), 'Lee')
  assert.equal(gs.parseMenteeName('■ 이름:\r\n■ 앱 한 줄 소개: 앱'), null)
  assert.equal(gs.parseMenteeName('이름 없이 보낸 메일'), null)
})

test('보낸 사람 주소 파싱', () => {
  assert.equal(gs.parseEmail('"이름" <A@B.com>'), 'a@b.com')
  assert.equal(gs.parseEmail('이름 <a@b.com>'), 'a@b.com')
  assert.equal(gs.parseEmail('a@b.com'), 'a@b.com')
  assert.equal(gs.parseEmail('이름만'), null)
  assert.equal(gs.parseDisplayName('"홍길동" <a@b.com>'), '홍길동')
  assert.equal(gs.parseDisplayName('a@b.com'), null)
})

test('추천 태그 감지', () => {
  assert.equal(gs.isRedirect('이 질문은 다른 멘토가 좋아요 #다른멘토추천\nhttps://wwdc.kr', '#다른멘토추천'), true)
  assert.equal(gs.isRedirect('다른 멘토를 추천해요', '#다른멘토추천'), false)
  assert.equal(gs.isRedirect('#다른멘토추천', ''), false)
})

test('마감 여부: 기간이 끝났거나 상태 지정이 마감일 때만', () => {
  const after = new Date('2027-01-14T00:00:00+09:00')
  const lastMinute = new Date('2027-01-13T23:59:59+09:00')
  // 기간이 끝나면 '열림'이어도 마감
  assert.equal(gs.decideStatus({ override: '열림' }, after, PERIOD), 'full')
  assert.equal(gs.decideStatus({ override: '열림' }, lastMinute, PERIOD), 'open')
  // 운영진이 '마감'으로 바꾸면 마감
  assert.equal(gs.decideStatus({ override: '마감' }, DURING, PERIOD), 'full')
  // 빈칸이나 그 밖의 값은 열림
  assert.equal(gs.decideStatus({ override: '' }, DURING, PERIOD), 'open')
  assert.equal(gs.decideStatus({ override: '자동' }, DURING, PERIOD), 'open')
})

test('중복 의심: 15분 경계', () => {
  const base = new Date('2027-01-06T10:00:00+09:00')
  const rows = [
    { menteeEmail: 'm@x.com', mentorId: 'a', receivedAt: base },
    { menteeEmail: 'm@x.com', mentorId: 'b', receivedAt: new Date(base.getTime() - 16 * MINUTE) },
    { menteeEmail: 'other@x.com', mentorId: 'c', receivedAt: base },
    { menteeEmail: 'm@x.com', mentorId: '미분류', receivedAt: base },
  ]
  const at15 = { menteeEmail: 'm@x.com', mentorId: 'c', receivedAt: new Date(base.getTime() + 15 * MINUTE) }
  assert.deepEqual(mentorIds(gs.findDuplicates(rows, at15, 15)), ['a'])
  const at16 = { ...at15, receivedAt: new Date(base.getTime() + 16 * MINUTE) }
  assert.deepEqual(mentorIds(gs.findDuplicates(rows, at16, 15)), [])
  const sameMentor = { ...at15, mentorId: 'a' }
  assert.deepEqual(mentorIds(gs.findDuplicates(rows, sameMentor, 15)), [])
  const unclassified = { ...at15, mentorId: '미분류' }
  assert.deepEqual(mentorIds(gs.findDuplicates(rows, unclassified, 15)), [])
})

test('무응답 판정과 멘토 답장 반영', () => {
  const received = new Date('2027-01-06T10:00:00+09:00')
  const hours48 = 48 * 60 * MINUTE
  const row = { status: '신청', firstReplyAt: '', receivedAt: received }
  assert.equal(gs.shouldMarkNoReply(row, new Date(received.getTime() + hours48), hours48), false)
  assert.equal(gs.shouldMarkNoReply(row, new Date(received.getTime() + hours48 + 1), hours48), true)

  const replied = gs.applyMentorReply({ ...row, status: '무응답' }, received, '좋아요', '#다른멘토추천')
  assert.equal(replied.status, '진행 중')
  assert.equal(replied.firstReplyAt, received)

  const redirected = gs.applyMentorReply({ ...row }, received, '#다른멘토추천', '#다른멘토추천')
  assert.equal(redirected.status, '다른 멘토 추천')

  const excluded = gs.applyMentorReply({ ...row, status: '제외' }, received, '#다른멘토추천', '#다른멘토추천')
  assert.equal(excluded.status, '제외')
  assert.equal(excluded.firstReplyAt, '')
})

test('멘토 행 읽기와 KST 시각', () => {
  const mentor = gs.toMentor(['Kim-Haneul', '김하늘', 'A@x.com, b@y.com', ''])
  assert.equal(mentor.id, 'kim-haneul')
  assert.deepEqual([...mentor.emails], ['a@x.com', 'b@y.com'])
  assert.equal(mentor.override, '열림')
  assert.equal(gs.kstIso(new Date('2027-01-06T05:32:10Z')), '2027-01-06T14:32:10+09:00')
})
