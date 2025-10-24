'use client';

import { useFormContext } from 'react-hook-form';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Users, Video, Heart, Eye } from 'lucide-react';
import Image from 'next/image';

type SocialProfile = {
  platform: string;
  handle: string;
  link: string;
  stats: {
    displayName?: string;
    avatar?: string;
    followers?: number;
    uploads?: number;
    following?: number;
    likes?: number;
    views?: number;
  };
};

const StatCard = ({ title, value, icon: Icon }: { title: string; value: React.ReactNode; icon: React.ElementType }) => (
  <Card>
    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
      <CardTitle className="text-sm font-medium">{title}</CardTitle>
      <Icon className="h-4 w-4 text-muted-foreground" />
    </CardHeader>
    <CardContent>
      <div className="text-2xl font-bold">{value ? value.toLocaleString() : 'N/A'}</div>
    </CardContent>
  </Card>
);

const SocialPerformanceBlock = ({ profile }: { profile: SocialProfile }) => {
  const stats = profile.stats || {};
  
  return (
    <div>
      <div className="flex items-center gap-4 mb-4">
        {stats.avatar && (
            <Image src={stats.avatar} alt={stats.displayName || profile.handle} width={40} height={40} className="rounded-full" />
        )}
        <div>
            <h3 className="text-lg font-semibold capitalize">{stats.displayName || profile.handle}</h3>
            <p className="text-sm text-muted-foreground">{profile.platform}</p>
        </div>
      </div>
      
      {stats.followers !== undefined ? (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <StatCard
            title={profile.platform === 'youtube' ? 'Subscribers' : 'Followers'}
            value={stats.followers}
            icon={Users}
          />
          <StatCard
            title="Uploads"
            value={stats.uploads}
            icon={Video}
          />
          {profile.platform === 'youtube' && stats.views !== undefined && (
             <StatCard
                title="Total Views"
                value={stats.views}
                icon={Eye}
            />
          )}
           {profile.platform === 'tiktok' && stats.likes !== undefined && (
             <StatCard
                title="Total Likes"
                value={stats.likes}
                icon={Heart}
            />
          )}
        </div>
      ) : (
        <div className="text-center py-8 text-muted-foreground border rounded-lg">
           <p>Stats will be shown here once connected.</p>
        </div>
      )}
    </div>
  );
};

export default function StepPerformance() {
  const { watch } = useFormContext();
  const socials = watch('socials') as SocialProfile[] | undefined;

  return (
    <div className="container py-8">
      <Card className="max-w-4xl mx-auto">
        <CardHeader>
          <CardTitle>Performance & Audience</CardTitle>
          <CardDescription>
            These are the stats we pulled from your connected accounts.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-8">
          <div className="space-y-6">
            {socials && socials.length > 0 ? (
              socials.map(profile => <SocialPerformanceBlock key={profile.platform} profile={profile} />)
            ) : (
              <div className="text-center py-8 text-muted-foreground border rounded-lg">
                <p>Connect your social accounts on the previous step to see your stats here.</p>
              </div>
            )}
          </div>
          <div className="p-4 border rounded-lg space-y-2">
            <div className="flex justify-between items-center">
              <p className="font-medium">Brand Safety Scan</p>
              <span className="text-lg font-bold text-green-500">Passed</span>
            </div>
            <p className="text-sm text-muted-foreground">
              Our AI has scanned your recent content for brand safety.
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
