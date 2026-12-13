import path from 'node:path'
import sharp from 'sharp'
import { type ButtonColors, COMMUNITY_BUTTON } from '@/lib/event-colors-shared'
import { EVENTS } from '@/lib/events'

/**
 * 빌드할 때 행사 썸네일에서 대표색 2개를 뽑아 버튼을 왼쪽 → 오른쪽 그라데이션으로 칠해요
 * 썸네일이 없거나 색이 거의 없으면(회색·검정) 커뮤니티 주황 그라데이션을 써요
 */

type Rgb = [number, number, number]

const SAMPLE_SIZE = 64
const PALETTE_SIZE = 8
/** 두 색이 이만큼은 달라야 그라데이션으로 보여요 (RGB 거리) */
const MIN_DISTANCE = 48
/** 두 색 평균 채도가 이보다 낮으면 회색 버튼이 되니 주황으로 바꿔요 */
const MIN_SATURATION = 0.15
/** 둘 다 이보다 어두우면 검은 카드 위에서 버튼이 안 보여요 */
const MIN_BRIGHTNESS = 0.3
/** 평균 밝기가 이보다 밝으면 검은 글자 */
const LIGHT_LUMINANCE = 0.55

/** 색 범위가 가장 넓은 칸을 반으로 나누는 걸 반복해 대표색 PALETTE_SIZE 개를 만들어요 (median cut) */
function medianCut(pixels: Rgb[]) {
  const boxes = [pixels]
  while (boxes.length < PALETTE_SIZE) {
    let target = -1
    let channel = 0
    let widest = -1
    for (const [index, box] of boxes.entries()) {
      if (box.length < 2) {
        continue
      }
      for (let c = 0; c < 3; c++) {
        let min = 255
        let max = 0
        for (const pixel of box) {
          min = Math.min(min, pixel[c])
          max = Math.max(max, pixel[c])
        }
        if (max - min > widest) {
          widest = max - min
          target = index
          channel = c
        }
      }
    }
    if (target < 0) {
      break
    }
    const sorted = boxes[target].sort((a, b) => a[channel] - b[channel])
    const middle = Math.floor(sorted.length / 2)
    boxes.splice(target, 1, sorted.slice(0, middle), sorted.slice(middle))
  }
  return boxes.map((box) => {
    const sum = [0, 0, 0]
    for (const pixel of box) {
      sum[0] += pixel[0]
      sum[1] += pixel[1]
      sum[2] += pixel[2]
    }
    const rgb = sum.map((value) => Math.round(value / box.length)) as Rgb
    return { rgb, count: box.length }
  })
}

function saturationAndValue([r, g, b]: Rgb) {
  const max = Math.max(r, g, b) / 255
  const min = Math.min(r, g, b) / 255
  return { saturation: max === 0 ? 0 : (max - min) / max, value: max }
}

function luminance([r, g, b]: Rgb) {
  return (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255
}

function distance(a: Rgb, b: Rgb) {
  return Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2])
}

function hex(rgb: Rgb) {
  return `#${rgb.map((value) => value.toString(16).padStart(2, '0')).join('')}`.toUpperCase()
}

/** 썸네일에서 뽑은 대표색들. 많이 쓰였고, 선명하고, 밝은 색일수록 앞에 와요 */
async function rankedSwatches(thumbnail: string) {
  const file = path.join(process.cwd(), 'public', thumbnail)
  const { data } = await sharp(file)
    .resize(SAMPLE_SIZE, SAMPLE_SIZE, { fit: 'cover' })
    .removeAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true })
  const pixels: Rgb[] = []
  for (let i = 0; i < data.length; i += 3) {
    pixels.push([data[i], data[i + 1], data[i + 2]])
  }
  return medianCut(pixels)
    .map((swatch) => {
      const { saturation, value } = saturationAndValue(swatch.rgb)
      return { ...swatch, saturation, value, score: swatch.count * (0.2 + saturation) * (0.2 + value) }
    })
    .sort((a, b) => b.score - a.score)
}

async function buttonColors(thumbnail: string): Promise<ButtonColors> {
  const ranked = await rankedSwatches(thumbnail)
  const first = ranked[0]
  const second = ranked.find((swatch) => distance(swatch.rgb, first.rgb) > MIN_DISTANCE) ?? ranked[1] ?? first

  const saturation = (first.saturation + second.saturation) / 2
  if (saturation < MIN_SATURATION || Math.max(first.value, second.value) < MIN_BRIGHTNESS) {
    return COMMUNITY_BUTTON
  }
  const light = (luminance(first.rgb) + luminance(second.rgb)) / 2 > LIGHT_LUMINANCE
  return {
    background: `linear-gradient(90deg, ${hex(first.rgb)}, ${hex(second.rgb)})`,
    text: light ? 'black' : 'white',
  }
}

/** 썸네일 경로 → 버튼 색. 빌드할 때 한 번만 계산해요 */
export async function getEventButtonColors(): Promise<Record<string, ButtonColors>> {
  const entries = await Promise.all(
    EVENTS.filter((event) => event.thumbnail).map(async (event) => {
      const thumbnail = event.thumbnail as string
      try {
        return [thumbnail, await buttonColors(thumbnail)] as const
      } catch {
        // 파일을 못 읽으면 주황으로
        return [thumbnail, COMMUNITY_BUTTON] as const
      }
    })
  )
  return Object.fromEntries(entries)
}

/** 썸네일 대표색 1개 ('#658591'). 못 읽거나 색이 거의 없으면(회색·검정) null */
export async function getThumbnailColor(thumbnail: string): Promise<string | null> {
  try {
    const [first] = await rankedSwatches(thumbnail)
    return first && first.saturation >= MIN_SATURATION ? hex(first.rgb) : null
  } catch {
    return null
  }
}
