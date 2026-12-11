'use client'

import { useEffect, useState } from 'react'

const SECOND = 1000
const MINUTE = 60 * SECOND
const HOUR = 60 * MINUTE
const DAY = 24 * HOUR

const pad = (value: number) => String(value).padStart(2, '0')

/** '티켓 오픈 03일 14시 05분 09초 전' */
export function formatTicketCountdown(remaining: number) {
  const days = Math.floor(remaining / DAY)
  const hours = Math.floor((remaining % DAY) / HOUR)
  const minutes = Math.floor((remaining % HOUR) / MINUTE)
  const seconds = Math.floor((remaining % MINUTE) / SECOND)
  return `티켓 오픈 ${pad(days)}일 ${pad(hours)}시 ${pad(minutes)}분 ${pad(seconds)}초 전`
}

/** JavaScript 가 뜨기 전(정적 HTML)에 보여 줄 문구. '티켓 오픈 12월 18일 오전 10:00' */
export function formatTicketOpening(opensAt: string) {
  const formatted = new Intl.DateTimeFormat('ko-KR', {
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
    month: 'long',
    timeZone: 'Asia/Seoul',
  }).format(new Date(opensAt))
  return `티켓 오픈 ${formatted}`
}

/**
 * 티켓 오픈까지 남은 시간(ms). 1초마다 다시 셈해요
 * - null: 아직 방문자 시계로 세기 전(정적 HTML)
 * - 0: 이미 열림
 */
export function useTicketCountdown(opensAt: string | undefined) {
  const [remaining, setRemaining] = useState<number | null>(null)

  useEffect(() => {
    if (!opensAt) {
      setRemaining(0)
      return
    }
    const target = new Date(opensAt).getTime()
    const tick = () => {
      const left = Math.max(0, target - Date.now())
      setRemaining(left)
      return left
    }
    if (tick() === 0) {
      return
    }
    const timer = window.setInterval(() => {
      if (tick() === 0) {
        window.clearInterval(timer)
      }
    }, SECOND)
    return () => window.clearInterval(timer)
  }, [opensAt])

  return remaining
}
