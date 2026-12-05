import { Card, Cards } from 'fumadocs-ui/components/card'
import { Tab, Tabs } from 'fumadocs-ui/components/tabs'
import defaultMdxComponents from 'fumadocs-ui/mdx'
import type { MDXComponents } from 'mdx/types'
import { PastEvents, UpcomingEvents } from '@/components/events/events-overview'
import { todayInSeoul } from '@/lib/events'

export function getMDXComponents(components?: MDXComponents): MDXComponents {
  return {
    ...defaultMdxComponents,
    Card,
    Cards,
    Tab,
    Tabs,
    // 이벤트 페이지: 빌드한 날 기준으로 먼저 나누고 브라우저에서 오늘 날짜로 다시 나눠요
    UpcomingEvents: () => <UpcomingEvents initialToday={todayInSeoul()} />,
    PastEvents: () => <PastEvents initialToday={todayInSeoul()} />,
    ...components,
  }
}
