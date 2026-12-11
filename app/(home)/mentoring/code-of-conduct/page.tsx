import type { Metadata } from 'next'
import type { ReactNode } from 'react'
import { HomeFooter } from '@/components/home/home-sections'
import { INSTAGRAM_URL } from '@/lib/links'

export const metadata: Metadata = {
  title: '멘토 행동강령 | Community for Swift Students',
  description: 'Community for Swift Students 멘토십 프로그램에 참여하는 멘토가 지켜야 할 약속',
}

const HEADING = 'font-bold text-[#EBEBEB]'
const LIST = 'flex list-decimal flex-col gap-1.5 pl-5 marker:text-fd-muted-foreground'

function Chapter({ id, title, lead, children }: { id: string; title: string; lead: string; children: ReactNode }) {
  return (
    <section aria-labelledby={id} className="flex flex-col gap-6">
      <div className="flex flex-col gap-3">
        <h2 className={`${HEADING} text-[22px] leading-8`} id={id}>
          {title}
        </h2>
        <p>{lead}</p>
      </div>
      {children}
    </section>
  )
}

function Article({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-2">
      <h3 className={`${HEADING} text-lg leading-7`}>{title}</h3>
      {children}
    </section>
  )
}

export default function MentorCodeOfConductPage() {
  return (
    <main className="flex flex-1 flex-col break-keep">
      <article className="mx-auto flex w-full max-w-[752px] flex-col gap-12 px-4 pt-8 pb-16 text-[#D6D6D6] text-base leading-7 md:px-4 md:pt-12 md:pb-24">
        <header className="flex flex-col gap-3">
          <p className="font-bold text-fd-muted-foreground text-sm leading-5">
            Community for Swift Students 멘토십 프로그램
          </p>
          <h1 className="font-bold text-[#EBEBEB] text-[28px] leading-tight tracking-[-0.6px] md:text-[34px]">
            멘토 행동강령
          </h1>
          <p className="text-fd-muted-foreground text-sm leading-5">2026년 12월 11일</p>
        </header>

        <section aria-labelledby="preamble" className="flex flex-col gap-3">
          <h2 className={`${HEADING} text-[22px] leading-8`} id="preamble">
            전문
          </h2>
          <p>
            멘토는 멘티의 아이디어를 멘티의 것으로 존중하고, 멘토링 관계를 멘토링 외의 목적으로 쓰지 않는다는 데
            동의합니다. 이 행동강령은 Community for Swift Students(이하 "커뮤니티")의 멘토십 프로그램 (이하 "멘토링")에
            참여하는 모든 멘토에게 적용됩니다.
          </p>
          <p>
            멘티 대부분은 학생이고, 멘토와 멘티 사이에는 경력과 영향력의 차이가 있습니다. 이 강령은 그 차이 때문에
            멘티가 손해를 보거나 불편을 겪지 않도록 멘토가 지켜야 할 최소한의 약속입니다.
          </p>
        </section>

        <Chapter
          id="chapter-1"
          lead="멘티의 아이디어와 결과물에 대한 모든 권리는 멘티에게 있으며, 멘토는 이를 멘토링 외의 목적으로 쓰거나 남에게 알리지 않습니다."
          title="제1장 학생 개발자(멘티)의 아이디어 보호 및 책임"
        >
          <Article title="제1조 (권리의 귀속)">
            <p>
              멘티의 아이디어와 결과물(앱, 코드, 디자인, 문서 등)의 권리는 멘티에게 있으며, 멘토는 피드백이나 코드
              예시를 줬다는 이유로 권리를 주장할 수 없습니다.
            </p>
          </Article>
          <Article title="제2조 (비밀 유지)">
            <p>멘토는 멘티의 아이디어를 멘티의 동의 없이 제3자에게 공개, 전달, 발표하지 않습니다.</p>
          </Article>
          <Article title="제3조 (사용 및 도용 금지)">
            <ol className={LIST}>
              <li>
                멘토는 멘티의 아이디어를 본인 또는 제3자의 제품, 서비스, 창업, 공모전·대회 출품, 업무에 사용하지
                않습니다.
              </li>
              <li>
                멘토는 멘티의 아이디어를 일부만 바꾸어 유사한 결과물을 만들거나, 이를 다른 사람에게 제안하지 않습니다.
              </li>
              <li>
                멘토가 멘티의 아이디어와 비슷한 프로젝트를 이미 진행 중이거나 진행할 예정이라면, 해당 멘토링 전에
                운영진에게 알리고 그 멘티의 멘토링에서 빠집니다.
              </li>
            </ol>
          </Article>
          <Article title="제4조 (자료의 관리와 반환)">
            <p>
              멘토는 멘토링 중 받은 멘티의 자료를 멘토링에 필요한 범위에서만 보관하고, 다른 사람이 볼 수 없게
              관리합니다.
            </p>
          </Article>
          <Article title="제5조 (공정한 평가와 지도)">
            <ol className={LIST}>
              <li>
                멘토는 멘티가 스스로 아이디어를 개선하고 앱을 완성해 나갈 수 있도록 성실하게 멘토링합니다. 피드백은
                멘티의 아이디어를 존중하는 태도로, 근거를 들어 공정하게 전합니다.
              </li>
              <li>
                멘토는 Swift Student Challenge, Asia Student App Challenge 등의 심사 기준처럼 공개되지 않은 사실이나
                추측성 정보를 공식 정보나 사실처럼 말하지 않도록 주의합니다.
              </li>
            </ol>
          </Article>
        </Chapter>

        <Chapter
          id="chapter-2"
          lead="멘토는 멘토링 관계와 그 과정에서 얻은 연락처·정보를 멘티의 성장을 돕는 일에만 씁니다."
          title="제2장 멘토링 목적 외의 행동 금지 및 책임"
        >
          <Article title="제6조 (영리 목적 행위 금지)">
            <p>멘토는 멘토링 관계를 이용해 다음 행위를 하지 않습니다.</p>
            <ol className={LIST}>
              <li>유료 강의, 유료 컨설팅, 상품, 서비스의 판매나 홍보</li>
              <li>금전, 선물, 대가를 요구하거나 받는 것</li>
            </ol>
          </Article>
          <Article title="제7조 (사적 관계 및 부적절한 접촉 금지)">
            <ol className={LIST}>
              <li>멘토는 멘티에게 연애·성적 관심을 표현하거나 사적인 만남을 요구하지 않습니다.</li>
              <li>멘토는 외모, 성별, 나이, 출신, 학교 등에 관한 비하나 차별적 발언을 하지 않습니다.</li>
              <li>멘토는 멘토링에 필요하지 않은 개인정보를 묻거나 수집하지 않습니다.</li>
              <li>멘토링은 프로그램이 정한 채널이나 공개된 장소에서 진행합니다.</li>
              <li>멘티가 미성년자인 경우, 운영진의 허가를 받은 멘토만 해당 멘티를 멘토링할 수 있습니다.</li>
              <li>멘토는 멘티를 멘토링과 무관한 활동에 끌어들이지 않습니다.</li>
            </ol>
          </Article>
          <Article title="제8조 (영향력 남용 금지)">
            <ol className={LIST}>
              <li>
                멘토는 경력, 인맥, 추천서, 평가 권한 등을 이용해 멘티에게 압박을 주거나 원치 않는 일을 시키지 않습니다.
              </li>
              <li>멘토는 멘티의 거절이나 멘토링 종료 요청을 존중하며, 이를 이유로 불이익을 주지 않습니다.</li>
            </ol>
          </Article>
          <Article title="제9조 (개인정보와 연락처의 사용)">
            <p>멘토는 프로그램을 통해 알게 된 멘티의 연락처와 개인정보를 멘토링 연락 외의 목적으로 쓰지 않습니다.</p>
          </Article>
        </Chapter>

        <Chapter
          id="chapter-3"
          lead="위반이 확인되면 운영진은 위반의 정도에 따라 아래 조치를 취합니다."
          title="제3장 위반 시 조치, 신고 절차, 효력 기간"
        >
          <Article title="제10조 (신고와 확인)">
            <ol className={LIST}>
              <li>
                멘티, 다른 멘토, 커뮤니티 구성원 누구나 위반 사례를 운영진에게 신고할 수 있습니다. 신고 창구:{' '}
                <a className="text-[#6AA6FF] hover:underline" href={INSTAGRAM_URL} rel="noopener" target="_blank">
                  인스타그램 @wwdc_scholars_kr
                </a>{' '}
                (DM)
              </li>
              <li>운영진은 신고자의 신원을 보호하며, 신고를 이유로 신고자에게 불이익을 주지 않습니다.</li>
              <li>
                운영진은 신고 내용과 관련 자료를 확인하고, 멘토에게 소명 기회를 준 뒤 조치를 결정합니다. 멘티 보호가
                급한 경우 확인 전에 멘토링을 먼저 중단할 수 있습니다.
              </li>
            </ol>
          </Article>
          <Article title="제11조 (조치)">
            <p>
              행동강령에 위반하는 경우 위반 정도에 따라 경고부터 멘토 자격 박탈 및 프로그램 참여에 제한까지 조치할 수
              있습니다.
            </p>
          </Article>
          <Article title="제12조 (효력 기간)">
            <ol className={LIST}>
              <li>이 강령은 멘토가 동의한 날부터 효력이 생깁니다.</li>
              <li>
                제1장(아이디어 보호)과 제9조(개인정보)의 의무는 멘토링이 끝나거나 멘토가 프로그램을 떠난 뒤에도 기간의
                제한 없이 유지됩니다.
              </li>
              <li>운영진은 이 강령을 개정할 수 있으며, 개정 시 멘토에게 미리 알리고 다시 동의를 받습니다.</li>
            </ol>
          </Article>
        </Chapter>
      </article>

      <HomeFooter />
    </main>
  )
}
