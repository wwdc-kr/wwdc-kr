'use client'

import { useEffect, useRef } from 'react'

/** 빛나는 점으로 찍는 도시 [이름, 위도, 경도] */
const CITIES = [
  ['서울', 37.57, 126.98],
  ['포항', 36.02, 129.34],
  ['도쿄', 35.68, 139.69],
  ['싱가포르', 1.35, 103.82],
] as const

const DEG = Math.PI / 180
/** 처음에는 동아시아가 정면에 오게 */
const START_LONGITUDE = 120
/** 북반구가 조금 더 보이게 기울여요 */
const TILT = 18 * DEG
/** 1초에 도는 각도 */
const SPIN_PER_SECOND = 4 * DEG
const GRATICULE_STEP = 30

const COLOR_SPHERE = 'rgb(255 255 255 / 0.35)'
const COLOR_GRATICULE = 'rgb(255 255 255 / 0.08)'
const COLOR_LAND = 'rgb(255 255 255 / 0.85)'

interface Projected {
  x: number
  y: number
  front: boolean
}

/** 위도·경도를 정사영으로 화면 좌표에 옮겨요. front 는 보이는 반구인지 */
function project(lat: number, lon: number, rotation: number, radius: number): Projected {
  const phi = lat * DEG
  const lambda = lon * DEG + rotation
  const x = Math.cos(phi) * Math.sin(lambda)
  const y = Math.sin(phi)
  const z = Math.cos(phi) * Math.cos(lambda)
  // 앞뒤로 기울이기 (x 축 회전)
  const y2 = y * Math.cos(TILT) - z * Math.sin(TILT)
  const z2 = y * Math.sin(TILT) + z * Math.cos(TILT)
  return { x: x * radius, y: -y2 * radius, front: z2 > 0 }
}

/** 보이는 반구에 있는 점만 이어 그려요. 뒤로 넘어가면 선을 끊어요 */
function strokePath(ctx: CanvasRenderingContext2D, points: Projected[]) {
  let drawing = false
  ctx.beginPath()
  for (const point of points) {
    if (!point.front) {
      drawing = false
      continue
    }
    if (drawing) {
      ctx.lineTo(point.x, point.y)
    } else {
      ctx.moveTo(point.x, point.y)
      drawing = true
    }
  }
  ctx.stroke()
}

function drawGraticule(ctx: CanvasRenderingContext2D, rotation: number, radius: number) {
  ctx.strokeStyle = COLOR_GRATICULE
  ctx.lineWidth = 1
  for (let lon = -180; lon < 180; lon += GRATICULE_STEP) {
    const meridian: Projected[] = []
    for (let lat = -90; lat <= 90; lat += 3) {
      meridian.push(project(lat, lon, rotation, radius))
    }
    strokePath(ctx, meridian)
  }
  for (let lat = -60; lat <= 60; lat += GRATICULE_STEP) {
    const parallel: Projected[] = []
    for (let lon = -180; lon <= 180; lon += 3) {
      parallel.push(project(lat, lon, rotation, radius))
    }
    strokePath(ctx, parallel)
  }
}

function drawLand(
  ctx: CanvasRenderingContext2D,
  rings: readonly (readonly number[])[],
  rotation: number,
  radius: number
) {
  ctx.strokeStyle = COLOR_LAND
  ctx.lineWidth = 1.1
  ctx.lineJoin = 'round'
  for (const ring of rings) {
    const points: Projected[] = []
    for (let i = 0; i < ring.length; i += 2) {
      points.push(project(ring[i + 1], ring[i], rotation, radius))
    }
    strokePath(ctx, points)
  }
}

function drawCities(ctx: CanvasRenderingContext2D, rotation: number, radius: number, time: number) {
  for (const [, lat, lon] of CITIES) {
    const point = project(lat, lon, rotation, radius)
    if (!point.front) {
      continue
    }
    // 천천히 숨 쉬듯 빛나요
    const pulse = 0.6 + 0.4 * Math.sin(time / 500 + lon)
    const glow = ctx.createRadialGradient(point.x, point.y, 0, point.x, point.y, 14)
    glow.addColorStop(0, `rgb(255 255 255 / ${0.55 * pulse})`)
    glow.addColorStop(1, 'rgb(255 255 255 / 0)')
    ctx.fillStyle = glow
    ctx.beginPath()
    ctx.arc(point.x, point.y, 14, 0, Math.PI * 2)
    ctx.fill()
    ctx.fillStyle = '#FFFFFF'
    ctx.beginPath()
    ctx.arc(point.x, point.y, 2.4, 0, Math.PI * 2)
    ctx.fill()
  }
}

/**
 * 해안선만 흰 실선으로 그린 3D 지구. 외부 라이브러리 없이 캔버스로 그려요
 * active 일 때만 돌아가고, 동작 줄이기 설정이면 멈춘 채로 보여요
 */
export function Globe({ active, className }: { active: boolean; className?: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const ringsRef = useRef<readonly (readonly number[])[] | null>(null)
  const rotationRef = useRef(-START_LONGITUDE * DEG)

  useEffect(() => {
    if (!active) {
      return
    }
    const canvas = canvasRef.current
    const ctx = canvas?.getContext('2d')
    if (!(canvas && ctx)) {
      return
    }
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    // 펼칠 때마다 동아시아가 정면에 오도록 되돌려요
    rotationRef.current = -START_LONGITUDE * DEG
    let frame = 0
    let last = performance.now()
    let cancelled = false

    const draw = (now: number) => {
      const size = canvas.clientWidth
      const ratio = window.devicePixelRatio || 1
      if (canvas.width !== Math.round(size * ratio)) {
        canvas.width = Math.round(size * ratio)
        canvas.height = Math.round(size * ratio)
      }
      if (!reducedMotion) {
        // 실제 지구처럼 서쪽에서 동쪽으로 돌아요
        rotationRef.current += ((now - last) / 1000) * SPIN_PER_SECOND
      }
      last = now
      const radius = size / 2 - 16
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0)
      ctx.clearRect(0, 0, size, size)
      ctx.translate(size / 2, size / 2)

      ctx.strokeStyle = COLOR_SPHERE
      ctx.lineWidth = 1
      ctx.beginPath()
      ctx.arc(0, 0, radius, 0, Math.PI * 2)
      ctx.stroke()

      drawGraticule(ctx, rotationRef.current, radius)
      if (ringsRef.current) {
        drawLand(ctx, ringsRef.current, rotationRef.current, radius)
      }
      drawCities(ctx, rotationRef.current, radius, now)

      if (!cancelled) {
        frame = requestAnimationFrame(draw)
      }
    }

    // 해안선 데이터는 처음 펼칠 때 불러와요
    if (!ringsRef.current) {
      import('@/lib/globe-land').then(({ LAND_RINGS }) => {
        ringsRef.current = LAND_RINGS
      })
    }
    frame = requestAnimationFrame(draw)
    return () => {
      cancelled = true
      cancelAnimationFrame(frame)
    }
  }, [active])

  return (
    <canvas aria-label="서울, 포항, 도쿄, 싱가포르가 빛나는 지구" className={className} ref={canvasRef} role="img" />
  )
}
