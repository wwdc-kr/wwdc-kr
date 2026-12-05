import { readFileSync } from 'node:fs'
import path from 'node:path'
import { getWinnerApps, LOGO_CONTENT_TYPES, WINNER_APPS_DIR } from '@/lib/winner-apps'

// winner-apps/<slug>/logo.* 를 /winner-apps/<slug>/logo.* 주소로 정적 내보내기
export const dynamic = 'force-static'
export const dynamicParams = false

export function generateStaticParams() {
  const params = getWinnerApps().flatMap((app) => (app.logoFile ? [{ slug: app.slug, file: app.logoFile }] : []))
  // 정적 내보내기는 빈 목록을 허용하지 않아서, 로고가 하나도 없을 때를 위한 자리 표시
  return params.length > 0 ? params : [{ slug: '_', file: '_' }]
}

export async function GET(_request: Request, { params }: { params: Promise<{ slug: string; file: string }> }) {
  const { slug, file } = await params
  const app = getWinnerApps().find((item) => item.slug === slug)
  if (!app?.logoFile || app.logoFile !== file) {
    return new Response('Not found', { status: 404 })
  }
  const body = readFileSync(path.join(WINNER_APPS_DIR, slug, file))
  return new Response(body, {
    headers: { 'Content-Type': LOGO_CONTENT_TYPES[path.extname(file).toLowerCase()] ?? 'application/octet-stream' },
  })
}
