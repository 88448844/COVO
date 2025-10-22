
'use client';

import { useFormContext } from 'react-hook-form';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Check, Link, Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useState } from 'react';
import { scrapeTikTokProfile } from '@/ai/flows/scrape-tiktok-profile';
import { useToast } from '@/hooks/use-toast';


const socialPlatforms = [
  'TikTok', 'Instagram', 'YouTube', 'X', 'Facebook', 'Twitch', 'Pinterest', 'LinkedIn'
];

type PlatformStatus = 'idle' | 'loading' | 'connected' | 'error';
type AllPlatformStatuses = Record<string, PlatformStatus>;


export default function StepSocials() {
  const { setValue, getValues } = useFormContext();
  const { toast } = useToast();
  const [platformStatuses, setPlatformStatuses] = useState<AllPlatformStatuses>(() => {
    const initialStatuses: AllPlatformStatuses = {};
    const currentSocials: { platform: string }[] = getValues('socials') || [];
    for (const platform of socialPlatforms) {
        initialStatuses[platform] = currentSocials.some(s => s.platform === platform) ? 'connected' : 'idle';
    }
    return initialStatuses;
  });

  const handleConnect = async (platformName: string) => {
    if (platformName !== 'TikTok') {
        toast({ title: "Coming Soon!", description: `Connecting with ${platformName} is not yet supported.`});
        return;
    }

    setPlatformStatuses(prev => ({ ...prev, [platformName]: 'loading' }));

    try {
        // In a real app, you would get this from a user input.
        const fakeProfileUrl = 'https://www.tiktok.com/@tiktok';
        const profileData = await scrapeTikTokProfile({ profileUrl: fakeProfileUrl });

        const currentSocials: any[] = getValues('socials') || [];
        const isConnected = currentSocials.some(s => s.platform === platformName);

        let newSocials;
        if (isConnected) {
            // If we want to allow disconnecting
            // newSocials = currentSocials.filter(s => s.platform !== platformName);
            // For now, let's assume we don't disconnect here.
            newSocials = currentSocials;
        } else {
            const newSocial = {
                platform: platformName,
                handle: profileData.uniqueId || 'unknown',
                followers: profileData.stats?.followerCount,
                avgViews: profileData.stats?.videoCount ? (profileData.stats.diggCount || 0) / profileData.stats.videoCount : 0,
                // Add other relevant fields from profileData
                link: fakeProfileUrl,
            };
            newSocials = [...currentSocials, newSocial];
        }

        setValue('socials', newSocials);
        setPlatformStatuses(prev => ({ ...prev, [platformName]: 'connected' }));
        toast({ title: "TikTok Connected!", description: `Successfully fetched data for @${profileData.uniqueId}.` });
    
    } catch(error) {
        console.error(`Failed to connect ${platformName}:`, error);
        toast({ variant: 'destructive', title: "Connection Failed", description: `Could not connect to ${platformName}.` });
        setPlatformStatuses(prev => ({ ...prev, [platformName]: 'error' }));
    }
  };

  return (
    <div className="container py-8">
      <Card className="max-w-4xl mx-auto">
        <CardHeader>
          <CardTitle>Social Links</CardTitle>
          <CardDescription>Tap to connect your accounts. We’ll pull your stats automatically.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {socialPlatforms.map((platform) => {
              const status = platformStatuses[platform] || 'idle';
              const isConnected = status === 'connected';
              const isLoading = status === 'loading';

              return (
                <Button
                  key={platform}
                  variant="outline"
                  className={cn(
                    "h-24 flex-col gap-2 justify-center text-center",
                    isConnected && "border-primary ring-2 ring-primary"
                  )}
                  onClick={() => handleConnect(platform)}
                  type="button"
                  disabled={isLoading}
                >
                  {isConnected && <Check className="absolute top-2 right-2 h-5 w-5 text-primary" />}
                  {isLoading && <Loader2 className="absolute top-2 right-2 h-5 w-5 animate-spin" />}
                  <span className="text-lg font-semibold">{platform}</span>
                </Button>
              );
            })}
          </div>
          <div className="text-center">
            <Button variant="link">
                <Link className="mr-2 h-4 w-4" />
                Scan profile URL from clipboard
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
