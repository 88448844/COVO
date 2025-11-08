'use client';
import * as React from 'react';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { DashboardHeader } from '@/components/dashboard/header';
import { BrandDashboardSidebar } from '@/components/dashboard/brand-sidebar';
import { OverviewStats } from '@/components/dashboard/overview-stats';
import { PerformanceChart } from '@/components/dashboard/performance-chart';
import { CreatorRecommendations } from '@/components/dashboard/creator-recommendations';
import { RecentCampaigns } from '@/components/dashboard/recent-campaigns';
import { useUser } from '@/firebase';
import { generateAIDashboardData } from '@/ai/flows/generate-ai-dashboard-data';
import type { GenerateAIDashboardDataOutput } from '@/ai/flows/generate-ai-dashboard-data';
import { Skeleton } from '@/components/ui/skeleton';
import { useRouter } from 'next/navigation';

function DashboardLoading() {
  return (
    <div className="flex min-h-screen w-full flex-col bg-background">
      <BrandDashboardSidebar />
      <div className="flex flex-col sm:gap-4 sm:py-4 sm:pl-14">
        <DashboardHeader />
        <main className="grid flex-1 items-start gap-4 p-4 sm:px-6 sm:py-0 md:gap-8 lg:grid-cols-3 xl:grid-cols-3">
          <div className="grid auto-rows-max items-start gap-4 md:gap-8 lg:col-span-2">
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              {[...Array(4)].map((_, i) => (
                <Card key={i}>
                  <CardHeader className="pb-2">
                    <Skeleton className="h-4 w-2/4" />
                  </CardHeader>
                  <CardContent>
                    <Skeleton className="h-6 w-3/4" />
                    <Skeleton className="mt-2 h-3 w-1/2" />
                  </CardContent>
                </Card>
              ))}
            </div>
            <Card>
              <CardHeader className="pb-4">
                <Skeleton className="h-6 w-1/4" />
                <Skeleton className="h-4 w-2/4" />
              </CardHeader>
              <CardContent>
                <Skeleton className="h-[250px] w-full" />
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <Skeleton className="h-6 w-1/4" />
                <Skeleton className="h-4 w-2/4" />
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {[...Array(4)].map((_, i) => (
                    <div key={i} className="flex items-center gap-4">
                      <Skeleton className="h-10 w-10 rounded-md" />
                      <div className="flex-1 space-y-2">
                        <Skeleton className="h-4 w-3/4" />
                      </div>
                      <Skeleton className="h-4 w-1/4" />
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
          <div className="grid auto-rows-max items-start gap-4 md:gap-8 lg:col-span-1">
             <Card>
              <CardHeader>
                <Skeleton className="h-6 w-1/2" />
                <Skeleton className="h-4 w-3/4" />
              </CardHeader>
              <CardContent>
                 <div className="space-y-4">
                  {[...Array(4)].map((_, i) => (
                    <div key={i} className="flex items-center gap-4">
                      <Skeleton className="h-12 w-12 rounded-full" />
                      <div className="flex-1 space-y-2">
                        <Skeleton className="h-4 w-3/4" />
                         <Skeleton className="h-3 w-1/2" />
                      </div>
                      <Skeleton className="h-8 w-16" />
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </main>
      </div>
    </div>
  )
}

export default function BrandDashboardPage() {
  const { user, isUserLoading } = useUser();
  const router = useRouter();
  const [data, setData] = React.useState<GenerateAIDashboardDataOutput | null>(null);
  const [isLoading, setIsLoading] = React.useState(true);

  React.useEffect(() => {
    if (!isUserLoading && !user) {
      router.replace('/login');
    }
  }, [user, isUserLoading, router]);

  React.useEffect(() => {
    async function fetchData() {
      if (user) {
        setIsLoading(true);
        try {
          const dashboardData = await generateAIDashboardData({ userId: user.uid });
          setData(dashboardData);
        } catch (error) {
          console.error("Failed to generate AI dashboard data", error);
        } finally {
          setIsLoading(false);
        }
      }
    }
    if (!isUserLoading && user) {
      fetchData();
    }
  }, [user, isUserLoading]);

  if (isUserLoading || isLoading || !data) {
    return <DashboardLoading />;
  }

  return (
    <div className="flex min-h-screen w-full flex-col bg-background">
      <BrandDashboardSidebar />
      <div className="flex flex-col sm:gap-4 sm:py-4 sm:pl-14">
        <DashboardHeader />
        <main className="grid flex-1 items-start gap-4 p-4 sm:px-6 sm:py-0 md:gap-8 lg:grid-cols-3 xl:grid-cols-3">
          <div className="grid auto-rows-max items-start gap-4 md:gap-8 lg:col-span-2">
            <OverviewStats stats={data.overviewStats} />
            <Card>
              <CardHeader className="pb-4">
                <CardTitle>Campaign Performance</CardTitle>
                <CardDescription>
                  Track your campaign engagement and ROI over the last 6 months.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <PerformanceChart chartData={data.performanceChart} />
              </CardContent>
            </Card>
            <RecentCampaigns campaigns={data.recentCampaigns} />
          </div>
          <div className="grid auto-rows-max items-start gap-4 md:gap-8 lg:col-span-1">
            <CreatorRecommendations creators={data.creatorRecommendations} />
          </div>
        </main>
      </div>
    </div>
  );
}
