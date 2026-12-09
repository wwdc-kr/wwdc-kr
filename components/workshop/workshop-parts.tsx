import { HEADING } from '@/components/home/home-sections'

/**
 * 워크숍 페이지의 강조색은 Focus & Shot 앱 색(#FFCC00)이에요
 * 마크, 라벨, 단계 번호에만 쓰고 넓은 면에는 쓰지 않아요. 주 버튼은 사이트 공통 흰 버튼
 */
export const WORKSHOP_ACCENT_TEXT = 'text-[#FFCC00]'
export const WORKSHOP_BUTTON =
  'inline-flex h-11 items-center rounded-full bg-white px-[22px] font-bold text-black text-sm transition-colors hover:bg-white/85'

/** 워크숍 배너 제목. 크기·자간·줄 높이는 SSC 가이드 배너 제목과 같고, 굵기만 bold(700)예요 */
export const BANNER_TITLE =
  'font-bold text-[36px] leading-[1.15] tracking-[-1px] md:text-[64px] md:leading-none md:tracking-[-2px]'

/** 배너 바탕: 다른 배너처럼 왼쪽 위가 밝고 오른쪽 아래로 짙어지는 악센트 그라데이션. 위에 BannerShade 를 겹쳐요 */
export const WORKSHOP_BANNER =
  'relative overflow-hidden bg-[linear-gradient(to_right_bottom,#FFD60A_0%,#FFB300_45%,#C77700_100%)]'

export const CONTACT_URL = 'mailto:wwdc.scholars.kr@gmail.com'
const SITE_URL = 'https://wwdc.kr'

/**
 * 배너 안 세로 묶음(라벨 / 마크 / 제목). 초점을 맞추는 동안은 마크가 배너 정가운데 오도록 --mark-offset 만큼 내려 두고,
 * 초점이 끝나면(1.15초) 최종 자리로 올라가요. translate 만 써서 배너 높이와 아래 문단은 움직이지 않아요
 * 초점 전에는 전환을 꺼 둬서, 잰 거리로 내려 두는 건 바로 적용돼요
 */
export const FOCUS_STACK =
  'relative flex flex-col items-center translate-y-(--mark-offset) group-has-[[data-focused=true]]/banner:translate-y-0 group-has-[[data-focused=true]]/banner:transition-[translate] group-has-[[data-focused=true]]/banner:delay-[1150ms] group-has-[[data-focused=true]]/banner:duration-[800ms] group-has-[[data-focused=true]]/banner:ease-[cubic-bezier(0.2,0.8,0.2,1)] group-focus-within/banner:translate-y-0 motion-reduce:translate-y-0 motion-reduce:transition-none'

/** 흰 글자와 마크가 밝은 노랑 위에서도 읽히도록 전체를 덧칠하고 아래쪽을 더 어둡게 해요. 배너 안 글자는 relative 로 이 위에 둬요 */
export function BannerShade() {
  return (
    <span
      aria-hidden="true"
      className="absolute inset-0 bg-[linear-gradient(to_bottom,rgba(0,0,0,0.18)_0%,rgba(0,0,0,0.18)_40%,rgba(0,0,0,0.38)_100%)]"
    />
  )
}

/**
 * 배너 글자는 마크가 초점을 다 맞춘 뒤(1.15초) 투명도만 바꿔 나타나요
 * 마크의 data-focused 를 배너(group/banner)가 보고 따라가요. 숨은 동안에도 자리는 차지하고 화면 읽기 프로그램에는 읽혀요
 * 숨은 동안은 누를 수 없고, 안의 링크에 키보드 포커스가 오면 바로 보여요
 */
export const REVEAL_AFTER_FOCUS =
  'pointer-events-none opacity-0 transition-opacity delay-[1150ms] duration-[1000ms] ease-out group-focus-within/banner:opacity-100 group-has-[[data-focused=true]]/banner:pointer-events-auto group-has-[[data-focused=true]]/banner:opacity-100 motion-reduce:pointer-events-auto motion-reduce:opacity-100 motion-reduce:transition-none'

/** 라벨 밑 작은 줄. 카드 전체가 링크인 곳에서는 글자만, 아니면 단체 이름을 wwdc.kr 로 이어요 */
export function CreatedBy({
  linked = false,
  className = 'text-fd-muted-foreground',
}: {
  linked?: boolean
  className?: string
}) {
  return (
    <span className={`text-xs leading-5 ${className}`}>
      Created by{' '}
      {linked ? (
        <a className="underline underline-offset-2 hover:text-[#EBEBEB]" href={SITE_URL}>
          Community for Swift Students
        </a>
      ) : (
        'Community for Swift Students'
      )}
    </span>
  )
}

/** 워크숍 진행 문의. 제목, 설명, 버튼을 가운데에 세로로 쌓아요 */
export function WorkshopContact() {
  return (
    <section
      aria-labelledby="workshop-contact-heading"
      className="flex flex-col items-center gap-5 rounded-[32px] bg-[#191919] p-6 text-center md:p-8"
    >
      <div className="flex flex-col gap-2">
        <h2 className={HEADING} id="workshop-contact-heading">
          워크숍을 열고 싶으신가요
        </h2>
        <p className="text-base text-fd-muted-foreground leading-6">
          학교, 동아리, 행사에서 Focus & Shot 워크숍을 진행할 수 있습니다
        </p>
      </div>
      <a className={`${WORKSHOP_BUTTON} self-center`} href={CONTACT_URL}>
        문의하기
      </a>
    </section>
  )
}
