
'use client';

import { useFormContext } from 'react-hook-form';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Check, Link, Loader2, Users } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useState } from 'react';
import { scrapeTikTokProfile, ScrapeTikTokProfileOutput } from '@/ai/flows/scrape-tiktok-profile';
import { useToast } from '@/hooks/use-toast';
import { Input } from '@/components/ui/input';
import Image from 'next/image';

type PlatformStatus = 'idle' | 'loading' | 'connected' | 'error';

export default function StepSocials() {
  const { setValue, getValues } = useFormContext();
  const { toast } = useToast();
  const [profileUrl, setProfileUrl] = useState('');
  const [status, setStatus] = useState<PlatformStatus>('idle');
  const [profileData, setProfileData] = useState<ScrapeTikTokProfileOutput | null>(null);

  const handleConnect = async () => {
    if (!profileUrl) {
      toast({ variant: 'destructive', title: 'Please enter a URL' });
      return;
    }
    
    // Basic URL validation
    if (!profileUrl.includes('tiktok.com')) {
        toast({ variant: 'destructive', title: 'Invalid URL', description: 'Please enter a valid TikTok profile URL.' });
        return;
    }

    setStatus('loading');
    setProfileData(null);

    try {
      const data = await scrapeTikTokProfile({ profileUrl });
      
      // Additional validation to ensure we have the data we need
      if (!data || !data.uniqueId) {
        throw new Error("Scraped data is incomplete. 'uniqueId' is missing.");
      }
      
      setProfileData(data);

      const currentSocials: any[] = getValues('socials') || [];
      const platformName = 'TikTok';
      const existingSocialIndex = currentSocials.findIndex(s => s.platform === platformName);
      
      const newSocial = {
        platform: platformName,
        handle: data.uniqueId,
        link: profileUrl,
        stats: data.stats,
        avatar: data.avatarThumb,
      };

      let newSocials;
      if (existingSocialIndex > -1) {
        newSocials = [...currentSocials];
        newSocials[existingSocialIndex] = newSocial;
      } else {
        newSocials = [...currentSocials, newSocial];
      }

      setValue('socials', newSocials, { shouldDirty: true, shouldTouch: true });
      setStatus('connected');
      toast({ title: "TikTok Connected!", description: `Successfully fetched data for @${data.uniqueId}.` });

    } catch (error) {
      console.error(`Failed to connect TikTok:`, error);
      const errorMessage = error instanceof Error ? error.message : "An unknown error occurred.";
      toast({ 
        variant: "destructive", 
        title: "Connection Failed", 
        description: `Could not fetch data for that URL. Please check the link and try again. (${errorMessage})` 
      });
      setStatus('error');
    }
  };
  
  const formatFollowers = (count: number | undefined) => {
    if (count === undefined) return 'N/A';
    if (count > 1000000) return `${(count/1000000).toFixed(1)}M`;
    if (count > 1000) return `${(count/1000).toFixed(0)}K`;
    return count;
  }

  return (
    <div className="container py-8">
      <Card className="max-w-4xl mx-auto">
        <CardHeader>
          <CardTitle>Social Links</CardTitle>
          <CardDescription>Paste your TikTok profile link to connect your account. We’ll pull your stats automatically.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-8">
          <div className="flex gap-2 items-center">
            <Link className="h-5 w-5 text-muted-foreground" />
            <Input 
                placeholder="https://www.tiktok.com/@yourprofile" 
                value={profileUrl}
                onChange={(e) => setProfileUrl(e.target.value)}
                disabled={status === 'loading'}
            />
            <Button onClick={handleConnect} disabled={status === 'loading' || !profileUrl}>
              {status === 'loading' ? <Loader2 className="animate-spin" /> : 'Connect'}
            </Button>
          </div>

          {status === 'connected' && profileData && (
             <Card className="bg-muted/50">
                <CardContent className="p-4 flex items-center gap-4">
                  {profileData.avatarThumb && (
                    <Image 
                      src={profileData.avatarThumb}
                      alt={profileData.nickname || 'avatar'}
                      width={80}
                      height={80}
                      className="rounded-full border-2 border-primary"
                    />
                  )}
                  <div className='flex-1 space-y-1'>
                      <h3 className="text-lg font-bold">{profileData.nickname}</h3>
                      <p className='text-sm text-muted-foreground'>@{profileData.uniqueId}</p>
                      <div className='flex items-center gap-2 text-sm'>
                        <Users className='h-4 w-4' />
                        <span className='font-semibold'>{formatFollowers(profileData.stats?.followerCount)}</span> followers
                      </div>
                  </div>
                   <div className="flex items-center gap-2 text-green-600 font-semibold">
                      <Check className="h-6 w-6" />
                      Connected
                   </div>
                </CardContent>
             </Card>
          )}

          <div className="text-center text-sm text-muted-foreground">
              Other platforms like Instagram and YouTube coming soon!
          </div>

        </CardContent>
      </Card>
    </div>
  );
}
