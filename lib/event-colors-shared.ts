/** 히어로 행사 카드 주 버튼 색. 계산은 빌드할 때 lib/event-colors.ts 에서 해요 */
export interface ButtonColors {
  background: string
  /** 두 색의 평균 밝기로 정한 글자색 */
  text: 'black' | 'white'
}

/** 썸네일이 없거나 색이 거의 없을 때 쓰는 커뮤니티 주황 */
export const COMMUNITY_BUTTON: ButtonColors = {
  background: 'linear-gradient(90deg, #FF3B30, #FF9500 50%, #FFCC00)',
  text: 'black',
}
