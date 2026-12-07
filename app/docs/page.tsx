import { redirect } from 'next/navigation'

/** 소개 페이지는 /ssc-guide 로 합쳤어요. 예전 /docs 링크는 그쪽으로 보내요 */
export default function DocsPage() {
  redirect('/ssc-guide')
}

// 정적 내보내기를 위한 설정
export const dynamic = 'force-static'
export const revalidate = false
