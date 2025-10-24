'use client';

import { useFormContext } from 'react-hook-form';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Check, Link as LinkIcon, Loader2, Youtube } from 'lucide-react';
import { useState, useEffect } from 'react';
import { scrapeTikTokProfile } from '@/ai/flows/scrape-tiktok-profile';
import { scrapeYouTubeChannelWithAI } from '@/ai/flows/scrape-youtube-channel-with-ai';
import { useToast } from '@/hooks/use-toast';
import { Input } from '@/components/ui/input';
import Image from 'next/image';
import { useUser, useFirestore } from '@/firebase';

type SocialConnectionStatus = 'idle' | 'loading' | 'queued' | 'error' | 'success';

type ConnectedProfile = {
  platform: 'TikTok' | 'YouTube';
  handle: string;
  link: string;
  name?: string;
  avatar?: string;
  stats?: {
    followers?: number;
    subscriberCount?: number;
  };
};

export default function StepSocials() {
  const { setValue, getValues } = useFormContext();
  const { user } = useUser();
  const { toast } = useToast();
  
  const [tiktokUrl, setTiktokUrl] = useState('');
  const [youtubeUrl, setYoutubeUrl] = useState('');

  const [tiktokStatus, setTiktokStatus] = useState<SocialConnectionStatus>('idle');
  const [youtubeStatus, setYoutubeStatus] = useState<SocialConnectionStatus>('idle');

  const [connectedTikTok, setConnectedTikTok] = useState<ConnectedProfile | null>(null);
  const [connectedYouTube, setConnectedYouTube] = useState<ConnectedProfile | null>(null);

  // Sync with form state on initial render
  useEffect(() => {
    const existingSocials = getValues('socials') || [];
    const tiktok = existingSocials.find((s: any) => s.platform === 'TikTok');
    const youtube = existingSocials.find((s: any) => s.platform === 'YouTube');
    if (tiktok) {
      setConnectedTikTok(tiktok);
      setTiktokUrl(tiktok.link);
      setTiktokStatus('success');
    }
    if (youtube) {
      setConnectedYouTube(youtube);
      setYoutubeUrl(youtube.link);
      setYoutubeStatus('success');
    }
  }, [getValues]);


  const updateSocialsInForm = (newProfile: ConnectedProfile) => {
    const existingSocials = getValues('socials') || [];
    const existingIndex = existingSocials.findIndex((s: any) => s.platform === newProfile.platform);

    if (existingIndex > -1) {
      existingSocials[existingIndex] = { ...existingSocials[existingIndex], ...newProfile };
    } else {
      existingSocials.push(newProfile);
    }
    setValue('socials', existingSocials, { shouldDirty: true, shouldTouch: true });
  };

  const handleTikTokConnect = async () => {
    if (!tiktokUrl) {
      toast({ variant: 'destructive', title: 'Please enter a URL' });
      return;
    }
    if (!tiktokUrl.includes('tiktok.com/@')) {
        toast({ variant: 'destructive', title: 'Invalid URL', description: 'Please enter a valid TikTok profile URL (e.g., https://www.tiktok.com/@yourhandle).' });
        return;
    }
    if (!user) {
        toast({ variant: 'destructive', title: 'Not Authenticated', description: 'This is a demo. In a real app, you would be signed in.' });
        return;
    }

    setTiktokStatus('loading');
    const handleMatch = /@([a-zA-Z0-9_.-]+)/.exec(tiktokUrl);
    const extractedHandle = handleMatch ? handleMatch[1] : null;

    if (!extractedHandle) {
        toast({ variant: 'destructive', title: 'Invalid URL', description: 'Could not extract a handle from the URL.' });
        setTiktokStatus('error');
        return;
    }

    try {
      await scrapeTikTokProfile({ profileUrl: tiktokUrl, requestedBy: user.uid, handle: extractedHandle });
      setTiktokStatus('queued');
      const profile: ConnectedProfile = { platform: 'TikTok', handle: extractedHandle, link: tiktokUrl };
      setConnectedTikTok(profile);
      updateSocialsInForm(profile);
      toast({ title: "Scrape Queued", description: "Your TikTok profile is being scraped. This may take a moment." });
    } catch (error) {
      console.error(`Failed to queue TikTok scrape job:`, error);
      setTiktokStatus('error');
    }
  };

  const handleYouTubeConnect = async () => {
    if (!youtubeUrl) {
      toast({ variant: 'destructive', title: 'Please enter a URL' });
      return;
    }
     if (!user) {
        toast({ variant: 'destructive', title: 'Not Authenticated', description: 'This is a demo. In a real app, you would be signed in.' });
        return;
    }

    setYoutubeStatus('loading');
    const handleMatch = /@([a-zA-Z0-9_.-]+)/.exec(youtubeUrl);
    const extractedHandle = handleMatch ? handleMatch[1] : null;

    if (!extractedHandle) {
        toast({ variant: 'destructive', title: 'Invalid URL', description: 'Could not extract a handle from the URL.' });
        setYoutubeStatus('error');
        return;
    }

    try {
      await scrapeYouTubeChannelWithAI({ channelUrl: youtubeUrl, requestedBy: user.uid, handle: extractedHandle });
      setYoutubeStatus('queued');
      const profile: ConnectedProfile = { platform: 'YouTube', handle: extractedHandle, link: youtubeUrl };
      setConnectedYouTube(profile);
      updateSocialsInForm(profile);
      toast({ title: "Scrape Queued", description: "Your YouTube channel is being scraped. This may take a moment." });
    } catch (error) {
      console.error(`Failed to queue YouTube scrape job:`, error);
      setYoutubeStatus('error');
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
          <CardDescription>Paste your profile links to connect your accounts. We’ll scrape your public stats.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex gap-2 items-center">
            <Youtube className="h-5 w-5 text-muted-foreground" />
            <Input 
                placeholder="https://www.youtube.com/@yourchannel" 
                value={youtubeUrl}
                onChange={(e) => setYoutubeUrl(e.target.value)}
                disabled={youtubeStatus === 'loading' || youtubeStatus === 'queued' || youtubeStatus === 'success'}
            />
            <Button onClick={handleYouTubeConnect} disabled={youtubeStatus === 'loading' || youtubeStatus === 'queued' || youtubeStatus === 'success' || !youtubeUrl}>
              {(youtubeStatus === 'loading') && <Loader2 className="animate-spin" />}
              {youtubeStatus !== 'loading' && 'Connect'}
            </Button>
          </div>

          <div className="flex gap-2 items-center">
            <svg className="h-5 w-5 text-muted-foreground" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor"><path d="M21.0518 7.33789C21.0518 7.33789 21.0518 7.33789 21.0518 7.33789C21.4918 6.22321 22 5.01166 22 3.75C22 1.67893 20.3211 0 18.25 0C17.4777 0 16.7446 0.223214 16.125 0.604911L16.1241 0.602679C15.5348 0.23125 14.8304 0.00892857 14.0625 0C12.9723 0 11.9688 0.445536 11.2321 1.18214C10.4955 1.91875 10.05 2.92232 10.05 4.0125C10.05 5.10268 10.4955 6.10625 11.2321 6.84286C11.9688 7.57946 12.9723 8.025 14.0625 8.025C14.8304 8.01607 15.5348 7.79375 16.1241 7.42232L16.125 7.42455C16.7446 7.80625 17.4777 8.02946 18.25 8.025C19.9321 8.025 21.3696 6.94286 21.8598 5.4375H19.05C18.9643 5.71875 18.6321 5.925 18.25 5.925C17.5268 5.925 16.95 5.34821 16.95 4.625C16.95 3.90179 17.5268 3.325 18.25 3.325C18.6321 3.325 18.9643 3.53125 19.05 3.8125H21.9375C21.7312 2.33661 20.1321 1.35 18.25 1.35C17.7688 1.35 17.3125 1.44821 16.9062 1.625V6.8625C16.9062 12.4545 12.0196 17.025 6.375 17.025C6.13661 17.025 5.90268 17.0111 5.675 16.9839V10.275C5.675 10.0482 5.57679 9.83661 5.4125 9.6875C5.24821 9.53839 5.03661 9.45446 4.8125 9.45H1.425C0.6375 9.45 0 10.0875 0 10.875V21.15C0 21.9375 0.6375 22.575 1.425 22.575H4.8125C4.8125 23.3625 5.45 24 6.2375 24C7.025 24 7.6625 23.3625 7.6625 22.575H16.3375C16.3375 23.3625 16.975 24 17.7625 24C18.55 24 19.1875 23.3625 19.1875 22.575H22.575C23.3625 22.575 24 21.9375 24 21.15V19.554C23.9991 14.3161 22.7768 9.25536 21.0518 7.33789ZM4.8125 21.225H1.425V10.875H4.8125V21.225Z" /></svg>
            <Input 
                placeholder="https://www.tiktok.com/@yourprofile" 
                value={tiktokUrl}
                onChange={(e) => setTiktokUrl(e.target.value)}
                disabled={tiktokStatus === 'loading' || tiktokStatus === 'queued' || tiktokStatus === 'success'}
            />
            <Button onClick={handleTikTokConnect} disabled={tiktokStatus === 'loading' || tiktokStatus === 'queued' || tiktokStatus === 'success' || !tiktokUrl}>
              {(tiktokStatus === 'loading') && <Loader2 className="animate-spin" />}
              {tiktokStatus !== 'loading' && 'Connect'}
            </Button>
          </div>

          <div className='space-y-4 pt-4'>
            {youtubeStatus === 'queued' && (
                <Card className="bg-muted/50">
                    <CardContent className="p-4 flex items-center justify-center gap-4">
                    <Loader2 className="animate-spin h-6 w-6 text-primary" />
                    <p className="text-primary font-semibold">Scraping YouTube channel... this can take up to a minute.</p>
                    </CardContent>
                </Card>
            )}
             {tiktokStatus === 'queued' && (
                <Card className="bg-muted/50">
                    <CardContent className="p-4 flex items-center justify-center gap-4">
                    <Loader2 className="animate-spin h-6 w-6 text-primary" />
                    <p className="text-primary font-semibold">Scraping TikTok profile... this can take up to a minute.</p>
                    </CardContent>
                </Card>
            )}

            {connectedTikTok && tiktokStatus === 'queued' && (
                <Card className="bg-muted/50">
                    <CardContent className="p-4 flex items-center gap-4">
                    <div className='flex-1 space-y-1'>
                        <h3 className="text-lg font-bold">TikTok</h3>
                        <p className='text-sm text-muted-foreground'>@{connectedTikTok.handle}</p>
                    </div>
                    <div className="flex items-center gap-2 text-amber-600 font-semibold">
                        <Loader2 className="animate-spin h-6 w-6" />
                        Queued
                    </div>
                    </CardContent>
                </Card>
            )}

            {connectedYouTube && youtubeStatus === 'queued' && (
                <Card className="bg-muted/50">
                    <CardContent className="p-4 flex items-center gap-4">
                    <div className='flex-1 space-y-1'>
                        <h3 className="text-lg font-bold">YouTube</h3>
                        <p className='text-sm text-muted-foreground'>@{connectedYouTube.handle}</p>
                    </div>
                     <div className="flex items-center gap-2 text-amber-600 font-semibold">
                        <Loader2 className="animate-spin h-6 w-6" />
                        Queued
                    </div>
                    </CardContent>
                </Card>
            )}
          </div>

          <div className="text-center text-sm text-muted-foreground">
              Other platforms like Instagram coming soon!
          </div>

        </CardContent>
      </Card>
    </div>
  );
}
