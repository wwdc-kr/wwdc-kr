import { ChannelGrid } from '@/components/home/channel-grid'
import { WinnerAppsCarousel } from '@/components/home/winner-apps-carousel'
import { getWinnerApps } from '@/lib/winner-apps'

export default function HomePage() {
  return (
    <main className="flex flex-1 flex-col">
      <ChannelGrid />
      <WinnerAppsCarousel apps={getWinnerApps()} />
    </main>
  )
}
