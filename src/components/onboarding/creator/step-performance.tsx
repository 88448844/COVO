'use client';

import { useFormContext } from 'react-hook-form';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Activity, Users, Eye, BadgePercent } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';

type SocialProfile = {
    platform: string;
    handle: string;
    link: string;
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
    return (
        <div>
            <h3 className="text-lg font-semibold mb-2 capitalize">{profile.platform}</h3>
             <p className='text-sm text-muted-foreground mb-4'>
                Your stats will be analyzed and displayed on your dashboard after onboarding is complete.
             </p>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <StatCard 
                    title={profile.platform === 'youtube' ? 'Subscribers' : 'Followers'}
                    value={<Skeleton className="h-8 w-24" />}
                    icon={Users}
                />
                 <StatCard 
                    title="Eng. Rate (est.)"
                    value={<Skeleton className="h-8 w-16" />}
                    icon={BadgePercent}
                />
            </div>
        </div>
    )
}


export default function StepPerformance() {
  const { watch } = useFormContext();
  const socials = watch('socials') as SocialProfile[] | undefined;
  
  return (
    <div className="container py-8">
      <Card className="max-w-4xl mx-auto">
        <CardHeader>
          <CardTitle>Performance & Audience</CardTitle>
          <CardDescription>
            Once you complete onboarding, we'll analyze your connected accounts.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-8">
            <div className="space-y-6">
                {socials && socials.length > 0 ? (
                  socials.map(profile => <SocialPerformanceBlock key={profile.platform} profile={profile} />)
                ) : (
                   <div className="text-center py-8 text-muted-foreground">
                       <p>Connect your social accounts on the previous step to see your stats here.</p>
                   </div>
                )}
            </div>
          <div className="p-4 border rounded-lg space-y-2">
            <div className="flex justify-between items-center">
                <p className="font-medium">Brand Safety Scan</p>
                <span className="text-lg font-bold text-amber-500">Pending</span>
            </div>
            <p className="text-sm text-muted-foreground">
              Our AI will scan your recent content for brand safety after you complete onboarding.
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
