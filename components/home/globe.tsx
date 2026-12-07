'use client'

import { useEffect, useRef } from 'react'

/** 빛나는 점으로 찍는 도시 [이름, 위도, 경도] */
const CITIES = [
  ['서울', 37.57, 126.98],
  ['포항', 36.02, 129.34],
  ['도쿄', 35.68, 139.69],
  ['싱가포르', 1.35, 103.82],
  ['타이베이', 25.03, 121.57],
  ['방콕', 13.76, 100.5],
  ['쿠알라룸푸르', 3.14, 101.69],
  ['탕그랑', -6.18, 106.63],
] as const

const DEG = Math.PI / 180
/** 처음에는 동아시아가 정면에 오게 */
const START_LONGITUDE = 120
/** 북반구가 조금 더 보이게 기울여요 */
const TILT = 18 * DEG
/** 1초에 도는 각도 */
const SPIN_PER_SECOND = 1 * DEG
const GRATICULE_STEP = 30

const COLOR_SPHERE = 'rgb(255 255 255 / 0.35)'
const COLOR_GRATICULE = 'rgb(255 255 255 / 0.08)'
const COLOR_LAND = 'rgb(255 255 255 / 0.85)'
const COLOR_ARC = 'rgb(255 255 255 / 0.22)'

/** 서울에서 뻗어 나가는 도시 쌍 [출발, 도착] (CITIES 순서 번호). 광자는 늘 출발 → 도착 */
const LINKS = [
  [0, 1],
  [0, 2],
  [0, 3],
  [0, 4],
  [0, 5],
  [0, 6],
  [0, 7],
] as const
/** 호 하나에 동시에 달리는 광자 수 (같은 간격으로 뒤따라요) */
const PHOTONS_PER_ARC = 2
/** 호 하나를 나누는 점 개수 */
const ARC_SAMPLES = 64
/** 광자 꼬리 길이 (호 길이에 대한 비율) */
const TRAIL = 0.07
const TRAIL_DOTS = 6

type Vec3 = readonly [number, number, number]

function toVec(lat: number, lon: number): Vec3 {
  const phi = lat * DEG
  const lambda = lon * DEG
  return [Math.cos(phi) * Math.sin(lambda), Math.sin(phi), Math.cos(phi) * Math.cos(lambda)]
}

/**
 * 두 도시를 잇는 대권 호. 가운데가 지표면 위로 살짝 떠오르게 만들어요
 * 멀수록 더 높이 떠요
 */
function buildArc(a: Vec3, b: Vec3): { points: Vec3[]; angle: number } {
  const dot = Math.min(1, Math.max(-1, a[0] * b[0] + a[1] * b[1] + a[2] * b[2]))
  const angle = Math.acos(dot)
  const lift = 0.03 + angle * 0.22
  const points: Vec3[] = []
  for (let i = 0; i <= ARC_SAMPLES; i++) {
    const t = i / ARC_SAMPLES
    const wa = Math.sin((1 - t) * angle) / Math.sin(angle)
    const wb = Math.sin(t * angle) / Math.sin(angle)
    const height = 1 + lift * Math.sin(Math.PI * t)
    points.push([(wa * a[0] + wb * b[0]) * height, (wa * a[1] + wb * b[1]) * height, (wa * a[2] + wb * b[2]) * height])
  }
  return { points, angle }
}

const ARCS = LINKS.map(([from, to]) => {
  const arc = buildArc(toVec(CITIES[from][1], CITIES[from][2]), toVec(CITIES[to][1], CITIES[to][2]))
  // 먼 길일수록 광자가 오래 걸려요
  return { ...arc, duration: 1800 + arc.angle * 5000 }
})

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

/**
 * 지구 밖으로 떠 있는 점도 옮길 수 있는 정사영
 * 지구 뒤에 가려지지 않으면(앞쪽이거나 테두리 바깥) front
 */
function projectVec(v: Vec3, rotation: number, radius: number): Projected {
  const x = v[0] * Math.cos(rotation) + v[2] * Math.sin(rotation)
  const z = -v[0] * Math.sin(rotation) + v[2] * Math.cos(rotation)
  const y2 = v[1] * Math.cos(TILT) - z * Math.sin(TILT)
  const z2 = v[1] * Math.sin(TILT) + z * Math.cos(TILT)
  return { x: x * radius, y: -y2 * radius, front: z2 > 0 || x * x + y2 * y2 > 1 }
}

/** 호 위의 위치 (0~1) 를 점 사이를 이어 계산해요 */
function pointOnArc(points: Vec3[], progress: number): Vec3 {
  const position = Math.min(1, Math.max(0, progress)) * (points.length - 1)
  const index = Math.min(points.length - 2, Math.floor(position))
  const t = position - index
  const a = points[index]
  const b = points[index + 1]
  return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]
}

function drawArcs(ctx: CanvasRenderingContext2D, rotation: number, radius: number) {
  ctx.strokeStyle = COLOR_ARC
  ctx.lineWidth = 1
  for (const arc of ARCS) {
    strokePath(
      ctx,
      arc.points.map((point) => projectVec(point, rotation, radius))
    )
  }
}

type Arc = (typeof ARCS)[number]

/** 광자 하나와 꼬리. head 는 머리 위치(0~1), direction 은 달리는 방향 */
function drawPhoton(
  ctx: CanvasRenderingContext2D,
  arc: Arc,
  head: number,
  direction: 1 | -1,
  rotation: number,
  radius: number
) {
  for (let dot = TRAIL_DOTS; dot >= 0; dot--) {
    const progress = head - direction * (dot / TRAIL_DOTS) * TRAIL
    if (progress < 0 || progress > 1) {
      continue
    }
    const point = projectVec(pointOnArc(arc.points, progress), rotation, radius)
    if (!point.front) {
      continue
    }
    const strength = 1 - dot / (TRAIL_DOTS + 1)
    if (dot === 0) {
      const glow = ctx.createRadialGradient(point.x, point.y, 0, point.x, point.y, 6)
      glow.addColorStop(0, 'rgb(255 255 255 / 0.7)')
      glow.addColorStop(1, 'rgb(255 255 255 / 0)')
      ctx.fillStyle = glow
      ctx.beginPath()
      ctx.arc(point.x, point.y, 6, 0, Math.PI * 2)
      ctx.fill()
    }
    ctx.fillStyle = `rgb(255 255 255 / ${0.9 * strength})`
    ctx.beginPath()
    ctx.arc(point.x, point.y, 1.4 * strength + 0.4, 0, Math.PI * 2)
    ctx.fill()
  }
}

/** 서울에서 출발해 다른 도시로 뻗어 가는 작은 광자 */
function drawPhotons(ctx: CanvasRenderingContext2D, rotation: number, radius: number, time: number) {
  ARCS.forEach((arc, arcIndex) => {
    for (let photon = 0; photon < PHOTONS_PER_ARC; photon++) {
      const offset = arcIndex * 0.29 + photon / PHOTONS_PER_ARC
      drawPhoton(ctx, arc, (time / arc.duration + offset) % 1, 1, rotation, radius)
    }
  })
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
 * 서울에서 다른 도시로 떠오른 호가 뻗고, 그 위로 작은 광자가 서울에서 출발해 날아가요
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
      drawArcs(ctx, rotationRef.current, radius)
      drawCities(ctx, rotationRef.current, radius, now)
      if (!reducedMotion) {
        drawPhotons(ctx, rotationRef.current, radius, now)
      }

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
    <canvas
      aria-label={`${CITIES.map(([name]) => name).join(', ')}가 빛나는 지구`}
      className={className}
      ref={canvasRef}
      role="img"
    />
  )
}
