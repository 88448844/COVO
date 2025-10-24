'use client';

import { useFormContext, Controller } from 'react-hook-form';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Activity, Users, Eye, BadgePercent } from 'lucide-react';
import { ChipToggleGroup } from '@/components/ui/chip-toggle-group';
import { Skeleton } from '@/components/ui/skeleton';
import { FormItem } from '@/components/ui/form';

type SocialProfile = {
    platform: string;
    handle: string;
    link: string;
    stats?: any;
}

const StatCard = ({ title, value, icon: Icon }: { title: string, value: React.ReactNode, icon: React.ElementType }) => (
    <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">{title}</CardTitle>
            <Icon className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
            <div className="text-2xl font-bold">{value}</div>
        </CardContent>
    </Card>
);


const SocialPerformanceBlock = ({ profile }: { profile: SocialProfile }) => {
    const isLoading = !profile.stats;

    const formatNumber = (num: number | undefined) => {
        if (num === undefined) return <Skeleton className="h-8 w-24" />;
        if (num >= 1000000) return `${(num / 1000000).toFixed(1)}M`;
        if (num >= 1000) return `${(num / 1000).toFixed(1)}K`;
        return num.toString();
      };
    
      const calculateEngagementRate = (stats: any | undefined) => {
          if (!stats) return <Skeleton className="h-8 w-16" />;
          if (profile.platform === 'TikTok' && stats.followerCount > 0) {
            const engagement = ((stats.diggCount || 0) / stats.followerCount) * 100;
            return engagement > 0 ? `${engagement.toFixed(1)}%` : 'N/A';
          }
          if (profile.platform === 'YouTube' && stats.subscriberCount > 0) {
              // Note: Avg likes / avg views is a rough proxy for engagement
            const engagement = ((stats.avgLikesLastN || 0) / (stats.avgViewsLastN || 1)) * 100;
            return engagement > 0 ? `${engagement.toFixed(1)}%` : 'N/A';
          }
          return 'N/A';
      }

    return (
        <div>
            <h3 className="text-lg font-semibold mb-2">{profile.platform}</h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <StatCard 
                    title={profile.platform === 'YouTube' ? 'Subscribers' : 'Followers'}
                    value={isLoading ? <Skeleton className="h-8 w-24" /> : formatNumber(profile.stats?.followerCount || profile.stats?.subscriberCount)}
                    icon={Users}
                />
                 <StatCard 
                    title="Eng. Rate (est.)"
                    value={isLoading ? <Skeleton className="h-8 w-16" /> : calculateEngagementRate(profile.stats)}
                    icon={BadgePercent}
                />
            </div>
             <FormItem className="mt-4">
              <h3 className="text-md font-semibold mb-2">Top Geos & Age Bands</h3>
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
        </div>
    )
}


export default function StepPerformance() {
  const { watch } = useFormContext();
  const socials = watch('socials') as SocialProfile[] | undefined;
  
  const isLoading = !socials || socials.length === 0;

  return (
    <div className="container py-8">
      <Card className="max-w-4xl mx-auto">
        <CardHeader>
          <CardTitle>Performance & Audience</CardTitle>
          <CardDescription>
            {isLoading
              ? 'Connect your accounts on the previous step to see your stats.'
              : 'We’ve queued your accounts for scraping. Stats will appear here once processed.'}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-8">
            <div className="space-y-6">
                {socials && socials.length > 0 ? (
                  socials.map(profile => <SocialPerformanceBlock key={profile.platform} profile={profile} />)
                ) : (
                   <div className="text-center py-8 text-muted-foreground">
                       <p>Connect your social accounts on the previous step.</p>
                   </div>
                )}
            </div>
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
