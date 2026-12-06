import { CafeBlock } from '@/components/home/cafe-block'
import { Hero } from '@/components/home/hero'
import { ChannelsBlock, HomeFooter, StoriesBlock } from '@/components/home/home-sections'
import { WinnerAppsCarousel } from '@/components/home/winner-apps-carousel'
import { getEventButtonColors } from '@/lib/event-colors'
import { todayInSeoul } from '@/lib/events'
import { getWinnerApps } from '@/lib/winner-apps'

export default async function HomePage() {
  // 행사 버튼 색은 빌드할 때 썸네일에서 뽑아 둬요
  const buttonColors = await getEventButtonColors()
  return (
    <main className="flex flex-1 flex-col break-keep">
      <Hero buttonColors={buttonColors} initialToday={todayInSeoul()} />
      <WinnerAppsCarousel apps={getWinnerApps()} />
      <CafeBlock />
      <StoriesBlock />
      <ChannelsBlock />
      <HomeFooter />
    </main>
  )
}
