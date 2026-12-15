# 멘토링 신청 페이지 데이터

`mentors.json`은 https://wwdc.kr/mentorship 에 보이는 멘토 공개 프로필과 설정이에요. 고쳐서 main에 머지하면 배포돼요.

**멘토 개인 메일 주소는 이 파일과 저장소 어디에도 넣지 않아요.** 개인 주소는 운영진 스프레드시트 `멘토` 탭에만 둬요.

| 필드 | 설명 |
|---|---|
| `guideEvent` | 색을 맞출 참가자 안내 페이지의 행사 id(`event-guides/` 파일 이름). 그 페이지 강조색을 써요 |
| `ops` | 운영진 Gmail 주소. 멘토별 받는 주소를 만드는 기준 |
| `subject` | 신청 메일 제목. 운영 스크립트가 이 제목으로 메일함을 검색해요 |
| `period` | 멘토링 기간. `start`·`end`는 KST 날짜, `opensAt`은 신청을 받기 시작하는 시각(예: `2027-01-05T10:00:00+09:00`). `opensAt` 전에는 신청 버튼이 "멘토링 오픈 전"으로 꺼져 있고, `end` 다음 날 0시부터 모든 멘토가 마감으로 보여요 |
| `statusApi` | 운영 스크립트 웹 앱 주소. 비어 있거나 불러오지 못하면 아래 `status`로 그려요 |
| `mentors[].id` | 영문 소문자, 숫자, `-`만. 형식이 틀리면 목록에서 빠져요 |
| `mentors[].name` | 이름. 아바타 글자와 메일 첫 줄에 써요 |
| `mentors[].fields` | 맡는 분야 목록. `Tech` / `Ideation` / `Design` / `Essay` 중에서 하나 이상 |
| `mentors[].award` | 수상 정보 |
| `mentors[].photo` | 원형 프로필 사진 경로. `public/mentors/{id}.webp`에 정사각형(192×192)으로 넣고 `/mentors/{id}.webp`로 적어요. 없으면 이름 첫 글자를 보여 줘요 |
| `mentors[].tags` | 세부 기술·주제 |
| `mentors[].pitch` | "이런 고민이면 저한테 오세요" 한 문장. 없으면 빈 문자열 |
| `mentors[].notFor` | 소개 아래 흐린 글씨로 보이는 추가 안내 (맞지 않는 질문, 신청할 때 적어 주면 좋은 내용 등). 없으면 빈 문자열 |
| `mentors[].status` | `open` / `full`. 웹 앱을 불러오지 못했을 때만 써요. 평소 마감은 운영진 시트 `상태 지정`으로 해요 |

- 멘토별 받는 주소는 `ops`와 `id`로 만들어요: `wwdc.scholars.kr` + `kim-haneul` → `wwdc.scholars.kr+kim-haneul@gmail.com`
- `id`는 운영진 시트 `멘토` 탭의 `id`, Gmail 필터 별칭과 정확히 같아야 해요
- 멘토 링크: `https://wwdc.kr/mentorship#{id}`

운영 스크립트 설치와 Gmail 설정은 [`_mentorship-apps-script/README.md`](../_mentorship-apps-script/README.md)에 있어요. 페이지 코드는 `app/(home)/mentorship/page.tsx`, `components/mentorship/`, `lib/mentorship.ts`예요.
