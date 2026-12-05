'use client'

import { useEffect, useState } from 'react'

const MAX_DIMENSION = 200
const BAND_COUNT = 3

/**
 * 썸네일 가운데 정사각형을 위아래 BAND_COUNT 칸으로 나눠 칸마다 평균 색을 뽑아요 (ImageGradient.swift 의 areaAverage 와 같은 방식)
 * 계산이 가볍도록 MAX_DIMENSION 크기로 줄인 뒤 픽셀을 읽어요
 */
function extractBandColors(image: HTMLImageElement): string[] {
  // 화면에 보이는 썸네일과 같게, 가운데 기준 정사각형만 읽어요
  const side = Math.min(image.naturalWidth, image.naturalHeight)
  const sourceX = (image.naturalWidth - side) / 2
  const sourceY = (image.naturalHeight - side) / 2
  const width = Math.max(BAND_COUNT, Math.min(MAX_DIMENSION, side))
  const height = width
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const context = canvas.getContext('2d', { willReadFrequently: true })
  if (!context) {
    return []
  }
  context.drawImage(image, sourceX, sourceY, side, side, 0, 0, width, height)

  const colors: string[] = []
  const bandHeight = height / BAND_COUNT
  for (let band = 0; band < BAND_COUNT; band++) {
    const top = Math.round(band * bandHeight)
    const bottom = Math.round((band + 1) * bandHeight)
    const { data } = context.getImageData(0, top, width, bottom - top)
    let red = 0
    let green = 0
    let blue = 0
    let alpha = 0
    for (let i = 0; i < data.length; i += 4) {
      red += data[i]
      green += data[i + 1]
      blue += data[i + 2]
      alpha += data[i + 3]
    }
    const pixels = data.length / 4
    colors.push(
      `rgba(${Math.round(red / pixels)}, ${Math.round(green / pixels)}, ${Math.round(blue / pixels)}, ${(alpha / pixels / 255).toFixed(3)})`
    )
  }
  return colors
}

/**
 * 썸네일에서 뽑은 위→아래 그라데이션. 썸네일이 없거나 아직 읽는 중이면 null 이라 기본 주황 그라데이션을 써요
 */
export function useImageGradient(src: string | undefined): string | null {
  const [gradient, setGradient] = useState<string | null>(null)

  useEffect(() => {
    setGradient(null)
    if (!src) {
      return
    }
    let cancelled = false
    const image = new Image()
    image.crossOrigin = 'anonymous'
    image.decoding = 'async'
    image.onload = () => {
      if (cancelled) {
        return
      }
      try {
        const colors = extractBandColors(image)
        if (colors.length > 0) {
          setGradient(`linear-gradient(to bottom, ${colors.join(', ')})`)
        }
      } catch {
        // 다른 도메인 이미지라 픽셀을 읽을 수 없으면 기본 그라데이션을 그대로 써요
      }
    }
    image.src = src
    return () => {
      cancelled = true
    }
  }, [src])

  return gradient
}
