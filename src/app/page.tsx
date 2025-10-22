import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { DashboardHeader } from '@/components/dashboard/header';
import { DashboardSidebar } from '@/components/dashboard/sidebar';
import { OverviewStats } from '@/components/dashboard/overview-stats';
import { PerformanceChart } from '@/components/dashboard/performance-chart';
import { CreatorRecommendations } from '@/components/dashboard/creator-recommendations';
import { RecentCampaigns } from '@/components/dashboard/recent-campaigns';

export default function DashboardPage() {
  return (
    <div className="flex min-h-screen w-full flex-col bg-background">
      <DashboardSidebar />
      <div className="flex flex-col sm:gap-4 sm:py-4 sm:pl-14">
        <DashboardHeader />
        <main className="grid flex-1 items-start gap-4 p-4 sm:px-6 sm:py-0 md:gap-8 lg:grid-cols-3 xl:grid-cols-3">
          <div className="grid auto-rows-max items-start gap-4 md:gap-8 lg:col-span-2">
            <OverviewStats />
            <Card className="glass-card">
              <CardHeader className="pb-4">
                <CardTitle>Campaign Performance</CardTitle>
                <CardDescription>
                  Track your campaign engagement and ROI over the last 30 days.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <PerformanceChart />
              </CardContent>
            </Card>
            <RecentCampaigns />
          </div>
          <div className="grid auto-rows-max items-start gap-4 md:gap-8 lg:col-span-1">
            <CreatorRecommendations />
          </div>
        </main>
      </div>
    </div>
  );
}
