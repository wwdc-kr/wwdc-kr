'use client'

import { useCallback, useEffect, useState } from 'react'
import type { LiveStatus } from '@/lib/mentorship'

const TIMEOUT_MS = 5000
const REFRESH_MS = 120_000

export type LiveState = { kind: 'loading' } | { kind: 'ok'; data: LiveStatus } | { kind: 'failed' }

function isLiveStatus(value: unknown): value is LiveStatus {
  if (typeof value !== 'object' || value === null) {
    return false
  }
  const record = value as Record<string, unknown>
  return typeof record.updatedAt === 'string' && Array.isArray(record.mentors) && !('error' in record)
}

async function fetchStatus(api: string) {
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS)
  try {
    const response = await fetch(api, { signal: controller.signal, cache: 'no-store' })
    if (!response.ok) {
      throw new Error(`status ${response.status}`)
    }
    const json: unknown = await response.json()
    if (!isLiveStatus(json)) {
      throw new Error('unexpected response')
    }
    return json
  } finally {
    clearTimeout(timer)
  }
}

/**
 * Apps Script 웹 앱에서 멘토별 마감 여부를 받아요
 * 페이지를 열 때, 다시 보일 때(메일 앱에서 돌아왔을 때 등), 보이는 동안 2분마다 불러와요
 * 주소가 비었거나 5초 안에 답이 없으면 failed. 그래도 신청 흐름은 그대로 동작해요
 */
export function useLiveStatus(api: string): LiveState {
  const [state, setState] = useState<LiveState>({ kind: 'loading' })

  const load = useCallback(async () => {
    if (!api) {
      setState({ kind: 'failed' })
      return
    }
    try {
      setState({ kind: 'ok', data: await fetchStatus(api) })
    } catch {
      setState({ kind: 'failed' })
    }
  }, [api])

  useEffect(() => {
    load()
    const onVisibility = () => {
      if (document.visibilityState === 'visible') {
        load()
      }
    }
    const timer = setInterval(() => {
      if (document.visibilityState === 'visible') {
        load()
      }
    }, REFRESH_MS)
    document.addEventListener('visibilitychange', onVisibility)
    return () => {
      clearInterval(timer)
      document.removeEventListener('visibilitychange', onVisibility)
    }
  }, [load])

  return state
}
