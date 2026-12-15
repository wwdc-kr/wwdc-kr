/** 멘토링 페이지 공통 클래스. 어두운 카드(#191919)와 참가자 안내 페이지 강조색(--accent)을 따라요 */

export const CARD = 'flex flex-col rounded-[18px] bg-[#191919] p-5 md:p-6'
export const H2 = 'mb-4 font-bold text-[22px] leading-7 md:text-[28px] md:leading-9'

/** 44px 이상 터치 영역, 키보드 포커스 외곽선 */
export const FOCUS =
  'outline-none focus-visible:ring-2 focus-visible:ring-[#0A84FF] focus-visible:ring-offset-2 focus-visible:ring-offset-[#121212]'
export const BUTTON = `inline-flex min-h-11 items-center justify-center rounded-xl px-4 font-semibold text-[15px] transition-colors ${FOCUS}`
export const BUTTON_PRIMARY = `${BUTTON} bg-[var(--accent)] text-[var(--on-accent)] hover:brightness-110 disabled:bg-white/8 disabled:text-white/40`
export const BUTTON_PLAIN = `${BUTTON} bg-white/10 text-[#EBEBEB] hover:bg-white/16`
