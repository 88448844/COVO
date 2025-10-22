
'use client';

import { useFormContext, Controller } from 'react-hook-form';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Activity, Users, Eye, BadgePercent } from 'lucide-react';
import { ChipToggleGroup } from '@/components/ui/chip-toggle-group';
import { Skeleton } from '@/components/ui/skeleton';
import { FormItem } from '@/components/ui/form';


export default function StepPerformance() {
  const { watch } = useFormContext();
  const socials = watch('socials');
  
  const tiktokData = socials?.find((s: any) => s.platform === 'TikTok');
  const instagramData = socials?.find((s: any) => s.platform === 'Instagram'); // Assuming you might connect IG later

  const isLoading = !socials || socials.length === 0;

  const formatNumber = (num: number | undefined) => {
    if (num === undefined) return <Skeleton className="h-8 w-24" />;
    if (num >= 1000000) return `${(num / 1000000).toFixed(1)}M`;
    if (num >= 1000) return `${(num / 1000).toFixed(1)}K`;
    return num.toString();
  };

  const calculateEngagementRate = (stats: any | undefined) => {
      if (!stats || !stats.videoCount || !stats.followerCount) return 'N/A';
      // A pseudo engagement rate for TikTok (diggCount / followerCount) as an example
      const engagement = ((stats.diggCount || 0) / stats.followerCount) * 100;
      return engagement > 0 ? `${engagement.toFixed(1)}%` : 'N/A';
  }

  return (
    <div className="container py-8">
      <Card className="max-w-4xl mx-auto">
        <CardHeader>
          <CardTitle>Performance & Audience</CardTitle>
          <CardDescription>
            {isLoading
              ? 'Connecting to your accounts to pull stats...'
              : 'We’ve pulled these stats from your connected accounts. Does this look right?'}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-8">
            <div className="space-y-6">
                {socials?.length > 0 ? (
                  <>
                    {tiktokData && (
                        <div>
                            <h3 className="text-lg font-semibold mb-2">TikTok</h3>
                            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                                <Card>
                                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                        <CardTitle className="text-sm font-medium">Followers</CardTitle>
                                        <Users className="h-4 w-4 text-muted-foreground" />
                                    </CardHeader>
                                    <CardContent>
                                        <div className="text-2xl font-bold">{formatNumber(tiktokData.stats?.followerCount)}</div>
                                    </CardContent>
                                </Card>
                                <Card>
                                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                        <CardTitle className="text-sm font-medium">Eng. Rate</CardTitle>
                                        <BadgePercent className="h-4 w-4 text-muted-foreground" />
                                    </CardHeader>
                                    <CardContent>
                                        <div className="text-2xl font-bold">{calculateEngagementRate(tiktokData.stats)}</div>
                                    </CardContent>
                                </Card>
                            </div>
                        </div>
                    )}
                    {/* Placeholder for Instagram or other platforms */}
                  </>
                ) : (
                   <div>
                    <h3 className="text-lg font-semibold mb-2">TikTok</h3>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                        <Card>
                            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                <CardTitle className="text-sm font-medium">Followers</CardTitle>
                                <Users className="h-4 w-4 text-muted-foreground" />
                            </CardHeader>
                            <CardContent>
                                <Skeleton className="h-8 w-24" />
                            </CardContent>
                        </Card>
                        <Card>
                            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                <CardTitle className="text-sm font-medium">Eng. Rate</CardTitle>
                                <BadgePercent className="h-4 w-4 text-muted-foreground" />
                            </CardHeader>
                            <CardContent>
                                <Skeleton className="h-8 w-16" />
                            </CardContent>
                        </Card>
                    </div>
                </div>
                )}
            </div>

            <FormItem>
              <h3 className="text-lg font-semibold mb-2">Top Geos & Age Bands</h3>
                {isLoading ? (
                  <div className='flex gap-2'>
                    <Skeleton className="h-8 w-24" />
                    <Skeleton className="h-8 w-28" />
                    <Skeleton className="h-8 w-20" />
                  </div>
                ) : (
                  <p className='text-sm text-muted-foreground'>Audience data will be confirmed here once available from the API.</p>
                )}
            </FormItem>


          <div className="p-4 border rounded-lg space-y-2">
            <div className="flex justify-between items-center">
                <p className="font-medium">Brand Safety Meter</p>
                {isLoading ? <Skeleton className="h-7 w-20" /> : <span className="text-lg font-bold text-green-600">Clean</span>}
            </div>
            <p className="text-sm text-muted-foreground">
              {isLoading ? 'Scanning your content...' : 'Our AI has scanned your recent content and determined it to be suitable for all brands.'}
            </p>
            <Button variant="link" size="sm" className="p-0 h-auto" disabled={isLoading}>Dispute Score</Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
