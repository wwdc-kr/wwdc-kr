# 참가자 안내 페이지

행사 하나에 JSON 파일 하나를 씁니다. 파일 이름은 행사 id와 같게 합니다(예: `2027-01-04-asia-student-app-challenge-seoul.json`)

## 링크로만 열리게

- 주소는 `wwdc.kr/guide/<slug>`. slug는 행사 이름 뒤에 임의 글자 6자를 붙입니다(예: `asac-seoul-k7f3q9`)
- 메뉴, 홈, 행사 페이지, 사이트 검색, 사이트맵 어디에도 연결하지 않습니다
- 페이지에 `noindex, nofollow`를 넣어 검색엔진에 잡히지 않게 합니다
- 링크를 아는 사람은 누구나 열 수 있으니 개인 연락처나 참가자 명단은 넣지 않습니다

## 항목

| 키 | 내용 | 비우면 |
|---|---|---|
| `slug` | 주소 끝부분 | 필수 |
| `event` | `lib/events.ts`의 행사 id. 제목·날짜·시간·썸네일을 여기서 가져와도 됩니다 | — |
| `title`, `date`, `time` | 제목, `YYYY-MM-DD`, `13:00 – 17:00` | 필수 |
| `banner` | 배너 이미지 (4:1). 파일 이름만 적으면 `public/event-guides/<행사 id>/`에서 찾고, `/`로 시작하면 그 경로를 씀 | 배너 없이 시작 |
| `accent` | 강조색. 썸네일 대표색을 어두운 배경에 맞게 밝힌 값 | 썸네일에서 자동으로 뽑음 |
| `checkin.time`, `checkin.note` | 체크인 시간과 한 줄 안내 | 체크인 카드 빠짐 |
| `place.name`, `place.detail` | 건물, 층·모이는 곳 | — |
| `place.maps.apple / naver / google` | 지도 링크 | null이면 그 버튼 빠짐 |
| `place.transit[]` | `line`(노선 번호), `text` | 대중교통 카드 빠지고 지도 카드만 |
| `place.note` | 출입 관련 안내 | 빠짐 |
| `codeOfConduct` | 행동강령 링크 | 행동강령 카드 빠짐 |
| `contact.instagram`, `contact.note`, `contact.hashtags[]` | 인스타그램 아이디, 안내, 해시태그(# 없이) | 해시태그 줄 빠짐 |
| `rules[]` | `title`, `body` | '꼭 지켜주세요' 빠짐 |
| `program[]` | `time`, `title`, 파트면 `part`와 `sessions[]`, 아니면 `body`. 파트에 `prep[]`(사전 준비. `text`, 선택 `link`(`label`, `href`), 선택 `linkBreak`(`true`면 링크를 다음 줄에), 선택 `steps[]`(설치 방법 같은 순서, 번호 목록))를 넣으면 꼭 지켜주세요와 프로그램 사이 "사전 준비" 섹션에 파트별로 표시 | — |
| `program[].sessions[]` | `time`(세션 시간, 제목 위 한 줄), `title`, `titleEn`(영문 제목, 제목 아래 한 줄), `body`, `items[]`(세부 항목, 점 목록), `speakers[]`(`name`, `award`), `speakersTbd`(발표자 미정이면 `true`, "연사자 추후 공개"로 표시. `speakers`가 있으면 무시) | 비면 "세부 내용은 추후 안내합니다" |

- 섹션마다 주소가 있습니다: `#contact`(문의), `#directions`(오시는 길), `#rules`(꼭 지켜주세요), `#prep`(사전 준비), `#program`(프로그램). 제목 옆 링크 버튼을 누르면 그 섹션 링크가 복사됩니다
- 소요 시간(30분, 45분 …)은 `time`에서 계산합니다
- `part`가 있는 줄은 PART 표시와 제목이 강조색, 없는 줄(체크인·퇴실·점심 등)은 회색 바탕입니다
- 핵심 정보 카드는 4개면 4열, 3개면 3열입니다. 모바일에서는 한 줄에 하나씩

## 페이지 순서

1. 배너, '참가 확정자 안내' 라벨, 제목
2. 핵심 정보: 일시 / 체크인 / 장소 / 행동강령
3. 문의: 인스타그램 DM, 해시태그로 공유해요!
4. 오시는 길: 지도 1 : 대중교통 2
5. For all students, by Swift Student Challenge winners
   - 꼭 지켜주세요
   - 프로그램
6. 커뮤니티 소개

페이지 코드: `app/(home)/guide/[slug]/page.tsx`, 읽는 코드: `lib/event-guides.ts`
