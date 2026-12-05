// 빌드할 때 서버 컴포넌트에서만 읽어요 (node:fs 사용)
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs'
import path from 'node:path'

/** 수상작 폴더 위치. 앱 하나당 `winner-apps/<slug>/index.md` + 로고 이미지 */
export const WINNER_APPS_DIR = path.join(process.cwd(), 'winner-apps')

export const LOGO_FILES = ['logo.png', 'logo.jpg', 'logo.jpeg', 'logo.webp', 'logo.svg'] as const

export const LOGO_CONTENT_TYPES: Record<string, string> = {
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml',
}

export interface WinnerApp {
  slug: string
  title: string
  /** 카드에 먼저 보이는 짧은 소개 (App Store 부제처럼). 없으면 introduction 을 한 줄로 줄여 보여 줘요 */
  tagline?: string
  /** 포인터를 올리면 보이는 가치문장 또는 App Concept Statement */
  introduction: string
  year: string
  winner?: string
  /** 사이트에서 쓰는 로고 주소. 로고 파일이 없으면 undefined */
  logoUrl?: string
  logoFile?: string
}

const FRONTMATTER = /^---\r?\n([\s\S]*?)\r?\n---/
const LINE_BREAK = /\r?\n/
const WRAPPING_QUOTES = /^(['"])(.*)\1$/
const DIGITS = /\d+/
const TRAILING_PERIOD = /\.$/

/** `key: value` 한 줄짜리 YAML만 읽는 작은 파서. 따옴표는 벗겨 낸다 */
function parseFrontmatter(source: string): Record<string, string> {
  const match = FRONTMATTER.exec(source)
  if (!match) {
    return {}
  }
  const fields: Record<string, string> = {}
  for (const line of match[1].split(LINE_BREAK)) {
    const separator = line.indexOf(':')
    if (separator <= 0) {
      continue
    }
    const key = line.slice(0, separator).trim()
    const value = line
      .slice(separator + 1)
      .trim()
      .replace(WRAPPING_QUOTES, '$2')
    if (key && value) {
      fields[key] = value
    }
  }
  return fields
}

function yearNumber(year: string): number {
  const digits = year.match(DIGITS)?.[0] ?? '0'
  return Number(digits.length === 2 ? `20${digits}` : digits)
}

function readApp(slug: string): WinnerApp | undefined {
  const dir = path.join(WINNER_APPS_DIR, slug)
  const file = path.join(dir, 'index.md')
  if (!existsSync(file)) {
    return
  }
  const fields = parseFrontmatter(readFileSync(file, 'utf8'))
  const { title, introduction, year } = fields
  if (!(title && introduction && year)) {
    throw new Error(`winner-apps/${slug}/index.md 에 title, introduction, year 가 모두 있어야 해요`)
  }
  const logoFile = LOGO_FILES.find((name) => existsSync(path.join(dir, name)))
  return {
    slug,
    title,
    tagline: fields.tagline?.replace(TRAILING_PERIOD, ''),
    introduction: introduction.replace(TRAILING_PERIOD, ''),
    year,
    winner: fields.winner,
    logoFile,
    logoUrl: logoFile ? `/winner-apps/${slug}/${logoFile}` : undefined,
  }
}

/** 최신 수상 연도 순으로 정렬한 수상작 목록 */
export function getWinnerApps(): WinnerApp[] {
  if (!existsSync(WINNER_APPS_DIR)) {
    return []
  }
  return readdirSync(WINNER_APPS_DIR)
    .filter((name) => !name.startsWith('.') && statSync(path.join(WINNER_APPS_DIR, name)).isDirectory())
    .map(readApp)
    .filter((app): app is WinnerApp => app !== undefined)
    .sort((a, b) => yearNumber(b.year) - yearNumber(a.year) || a.title.localeCompare(b.title))
}
