
'use client';

import { useFormContext } from 'react-hook-form';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Check, Link as LinkIcon, Loader2, Youtube } from 'lucide-react';
import { useState, useEffect } from 'react';
import { scrapeTikTokProfile } from '@/ai/flows/scrape-tiktok-profile';
import { scrapeYouTubeChannel } from '@/ai/flows/scrape-youtube-channel';
import { useToast } from '@/hooks/use-toast';
import { Input } from '@/components/ui/input';
import Image from 'next/image';
import { useUser, useDoc, useFirestore, useMemoFirebase } from '@/firebase';
import { doc } from 'firebase/firestore';

// Define the type for the scraped profile data based on your Firestore schema
type TikTokProfileData = {
    basics: {
        name: string;
        avatarUrl: string;
        bio: string;
        externalLink: string;
    };
    totals: {
        followers: number;
        following: number;
        likes: number;
        videos: number;
    };
};

type YouTubeChannelData = {
    channelId: string;
    basics: {
        title: string;
        description: string;
        thumbnailUrl: string;
    };
    totals: {
        subscriberCount: number;
        viewCount: number;
        videoCount: number;
    };
};


export default function StepSocials() {
  const { setValue, getValues, watch } = useFormContext();
  const { user } = useUser();
  const firestore = useFirestore();
  const { toast } = useToast();
  
  const [tiktokUrl, setTiktokUrl] = useState('');
  const [youtubeUrl, setYoutubeUrl] = useState('');

  const [tiktokStatus, setTiktokStatus] = useState<'idle' | 'loading' | 'queued' | 'error'>('idle');
  const [youtubeStatus, setYoutubeStatus] = useState<'idle' | 'loading' | 'queued' | 'success' | 'error'>('idle');

  const [tiktokHandle, setTiktokHandle] = useState<string | null>(null);
  const [youtubeChannelId, setYoutubeChannelId] = useState<string | null>(null);


  // Watch for changes in the form's social data
  const socialsFormValue = watch('socials');

  const tiktokProfileDocRef = useMemoFirebase(() => {
    if (!firestore || !tiktokHandle) return null;
    return doc(firestore, 'tiktokProfiles', tiktokHandle);
  }, [firestore, tiktokHandle]);
  
  const { data: tiktokProfileData, isLoading: isTiktokProfileLoading } = useDoc<TikTokProfileData>(tiktokProfileDocRef);

  const youtubeChannelDocRef = useMemoFirebase(() => {
    if (!firestore || !youtubeChannelId) return null;
    return doc(firestore, 'youtubeChannels', youtubeChannelId);
    }, [firestore, youtubeChannelId]);

  const { data: youtubeChannelData, isLoading: isYoutubeChannelLoading } = useDoc<YouTubeChannelData>(youtubeChannelDocRef);


  useEffect(() => {
    if (tiktokProfileData) {
        setTiktokStatus('idle');
        
        const existingSocials = getValues('socials') || [];
        const newSocial = {
            platform: 'TikTok',
            handle: tiktokHandle,
            link: tiktokUrl,
            stats: tiktokProfileData.totals,
            avatar: tiktokProfileData.basics.avatarUrl,
            name: tiktokProfileData.basics.name,
        };

        const existingIndex = existingSocials.findIndex((s: any) => s.platform === 'TikTok');
        if (existingIndex > -1) {
            existingSocials[existingIndex] = newSocial;
        } else {
            existingSocials.push(newSocial);
        }
        
        setValue('socials', existingSocials, { shouldDirty: true, shouldTouch: true });
        toast({ title: "TikTok Connected!", description: `Successfully scraped data for @${tiktokHandle}.` });
    }
  }, [tiktokProfileData, tiktokHandle, tiktokUrl, setValue, getValues, toast]);

  useEffect(() => {
    if (youtubeChannelData) {
        setYoutubeStatus('success');
        
        const existingSocials = getValues('socials') || [];
        const newSocial = {
            platform: 'YouTube',
            handle: youtubeChannelData.basics.title,
            link: youtubeUrl,
            stats: youtubeChannelData.totals,
            avatar: youtubeChannelData.basics.thumbnailUrl,
            name: youtubeChannelData.basics.title,
        };

        const existingIndex = existingSocials.findIndex((s: any) => s.platform === 'YouTube');
        if (existingIndex > -1) {
            existingSocials[existingIndex] = newSocial;
        } else {
            existingSocials.push(newSocial);
        }
        
        setValue('socials', existingSocials, { shouldDirty: true, shouldTouch: true });
        toast({ title: "YouTube Connected!", description: `Successfully fetched data for ${youtubeChannelData.basics.title}.` });
    }
  }, [youtubeChannelData, youtubeUrl, setValue, getValues, toast]);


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
        toast({ variant: 'destructive', title: 'Not Authenticated', description: 'You must be signed in to connect an account.' });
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
    
    setTiktokHandle(extractedHandle);

    try {
      await scrapeTikTokProfile({ profileUrl: tiktokUrl, requestedBy: user.uid });
      setTiktokStatus('queued');
      toast({ title: "Scrape Queued", description: "Your TikTok profile is being scraped. This may take a moment." });

    } catch (error) {
      console.error(`Failed to queue TikTok scrape job:`, error);
      const errorMessage = error instanceof Error ? error.message : "An unknown error occurred.";
      toast({ 
        variant: "destructive", 
        title: "Queue Failed", 
        description: `Could not add scrape job to the queue. ${errorMessage}` 
      });
      setTiktokStatus('error');
    }
  };

  const handleYouTubeConnect = async () => {
    if (!youtubeUrl) {
      toast({ variant: 'destructive', title: 'Please enter a URL' });
      return;
    }
    if (!user) {
        toast({ variant: 'destructive', title: 'Not Authenticated', description: 'You must be signed in to connect an account.' });
        return;
    }
    setYoutubeStatus('loading');
    try {
        const result = await scrapeYouTubeChannel({ channelUrl: youtubeUrl, requestedBy: user.uid });
        // If the API call falls back to the queue
        if (result.jobId) {
            setYoutubeStatus('queued');
            // Extract channel ID or handle from URL to use as a document ID for listening
            const idMatch = getChannelIdentifier(youtubeUrl);
            if (idMatch?.type === 'id') {
                setYoutubeChannelId(idMatch.value);
            } // Note: This is a simplification. A real implementation might need to listen to the job result.
            toast({ title: "YouTube Scrape Queued", description: "The API failed, so we've queued a manual scrape. This may take a few minutes." });
        } else if (result.channelId) {
            // API call was successful
            setYoutubeChannelId(result.channelId); // This will trigger the useDoc listener
        } else {
             throw new Error("Invalid response from YouTube scrape flow.");
        }
    } catch (error) {
        console.error(`Failed to fetch YouTube data:`, error);
        const errorMessage = error instanceof Error ? error.message : "An unknown error occurred.";
        toast({ 
            variant: "destructive", 
            title: "Connection Failed", 
            description: `Could not fetch data for that URL. ${errorMessage}`
        });
        setYoutubeStatus('error');
    }
  };

  const getChannelIdentifier = (url: string): { type: 'id' | 'username' | 'handle', value: string } | null => {
    const patterns = {
        id: /(?:youtube\.com\/channel\/)([a-zA-Z0-9_-]{24})/,
        handle: /(?:youtube\.com\/@)([a-zA-Z0-9_.-]+)/,
        username: /(?:youtube\.com\/user\/)([a-zA-Z0-9_-]+)/,
    };
    for (const [type, pattern] of Object.entries(patterns)) {
        const match = url.match(pattern as RegExp);
        if (match && match[1]) return { type: type as 'id' | 'username' | 'handle', value: match[1] };
    }
    return null;
  };

  
  const formatFollowers = (count: number | undefined) => {
    if (count === undefined) return 'N/A';
    if (count > 1000000) return `${(count/1000000).toFixed(1)}M`;
    if (count > 1000) return `${(count/1000).toFixed(0)}K`;
    return count;
  }

  const connectedTikTokProfile = socialsFormValue?.find((s: any) => s.platform === 'TikTok');
  const connectedYouTubeProfile = socialsFormValue?.find((s: any) => s.platform === 'YouTube');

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
                disabled={youtubeStatus === 'loading' || youtubeStatus === 'queued' || isYoutubeChannelLoading}
            />
            <Button onClick={handleYouTubeConnect} disabled={youtubeStatus === 'loading' || youtubeStatus === 'queued' || isYoutubeChannelLoading || !youtubeUrl}>
              {(youtubeStatus === 'loading' || youtubeStatus === 'queued' || isYoutubeChannelLoading) ? <Loader2 className="animate-spin" /> : 'Connect'}
            </Button>
          </div>

          <div className="flex gap-2 items-center">
            <svg className="h-5 w-5 text-muted-foreground" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor"><path d="M21.0518 7.33789C21.0518 7.33789 21.0518 7.33789 21.0518 7.33789C21.4918 6.22321 22 5.01166 22 3.75C22 1.67893 20.3211 0 18.25 0C17.4777 0 16.7446 0.223214 16.125 0.604911L16.1241 0.602679C15.5348 0.23125 14.8304 0.00892857 14.0625 0C12.9723 0 11.9688 0.445536 11.2321 1.18214C10.4955 1.91875 10.05 2.92232 10.05 4.0125C10.05 5.10268 10.4955 6.10625 11.2321 6.84286C11.9688 7.57946 12.9723 8.025 14.0625 8.025C14.8304 8.01607 15.5348 7.79375 16.1241 7.42232L16.125 7.42455C16.7446 7.80625 17.4777 8.02946 18.25 8.025C19.9321 8.025 21.3696 6.94286 21.8598 5.4375H19.05C18.9643 5.71875 18.6321 5.925 18.25 5.925C17.5268 5.925 16.95 5.34821 16.95 4.625C16.95 3.90179 17.5268 3.325 18.25 3.325C18.6321 3.325 18.9643 3.53125 19.05 3.8125H21.9375C21.7312 2.33661 20.1321 1.35 18.25 1.35C17.7688 1.35 17.3125 1.44821 16.9062 1.625V6.8625C16.9062 12.4545 12.0196 17.025 6.375 17.025C6.13661 17.025 5.90268 17.0111 5.675 16.9839V10.275C5.675 10.0482 5.57679 9.83661 5.4125 9.6875C5.24821 9.53839 5.03661 9.45446 4.8125 9.45H1.425C0.6375 9.45 0 10.0875 0 10.875V21.15C0 21.9375 0.6375 22.575 1.425 22.575H4.8125C4.8125 23.3625 5.45 24 6.2375 24C7.025 24 7.6625 23.3625 7.6625 22.575H16.3375C16.3375 23.3625 16.975 24 17.7625 24C18.55 24 19.1875 23.3625 19.1875 22.575H22.575C23.3625 22.575 24 21.9375 24 21.15V19.554C23.9991 14.3161 22.7768 9.25536 21.0518 7.33789ZM4.8125 21.225H1.425V10.875H4.8125V21.225Z" /></svg>
            <Input 
                placeholder="https://www.tiktok.com/@yourprofile" 
                value={tiktokUrl}
                onChange={(e) => setTiktokUrl(e.target.value)}
                disabled={tiktokStatus === 'loading' || tiktokStatus === 'queued'}
            />
            <Button onClick={handleTikTokConnect} disabled={tiktokStatus === 'loading' || tiktokStatus === 'queued' || !tiktokUrl}>
              {(tiktokStatus === 'loading' || tiktokStatus === 'queued' || isTiktokProfileLoading) ? <Loader2 className="animate-spin" /> : 'Connect'}
            </Button>
          </div>

          <div className='space-y-4 pt-4'>
            {(tiktokStatus === 'queued' || isTiktokProfileLoading) && !connectedTikTokProfile && (
                <Card className="bg-muted/50">
                    <CardContent className="p-4 flex items-center justify-center gap-4">
                    <Loader2 className="animate-spin h-6 w-6 text-primary" />
                    <p className="text-primary font-semibold">Scraping TikTok profile data...</p>
                    </CardContent>
                </Card>
            )}

            {connectedTikTokProfile && (
                <Card className="bg-muted/50">
                    <CardContent className="p-4 flex items-center gap-4">
                    {connectedTikTokProfile.avatar && (
                        <Image 
                        src={connectedTikTokProfile.avatar}
                        alt={connectedTikTokProfile.handle || 'avatar'}
                        width={80}
                        height={80}
                        className="rounded-full border-2 border-primary"
                        />
                    )}
                    <div className='flex-1 space-y-1'>
                        <h3 className="text-lg font-bold">{connectedTikTokProfile.name}</h3>
                        <p className='text-sm text-muted-foreground'>@{connectedTikTokProfile.handle}</p>
                        <div className='flex items-center gap-2 text-sm'>
                            <Users className='h-4 w-4' />
                            <span className='font-semibold'>{formatFollowers(connectedTikTokProfile.stats?.followers)}</span> followers
                        </div>
                    </div>
                    <div className="flex items-center gap-2 text-green-600 font-semibold">
                        <Check className="h-6 w-6" />
                        Connected
                    </div>
                    </CardContent>
                </Card>
            )}
            
            {(youtubeStatus === 'queued' || (youtubeStatus === 'loading' && !youtubeChannelData)) && !connectedYouTubeProfile && (
                <Card className="bg-muted/50">
                    <CardContent className="p-4 flex items-center justify-center gap-4">
                    <Loader2 className="animate-spin h-6 w-6 text-primary" />
                    <p className="text-primary font-semibold">Processing YouTube channel...</p>
                    </CardContent>
                </Card>
            )}

            {connectedYouTubeProfile && (
                <Card className="bg-muted/50">
                    <CardContent className="p-4 flex items-center gap-4">
                    {connectedYouTubeProfile.avatar && (
                        <Image 
                        src={connectedYouTubeProfile.avatar}
                        alt={connectedYouTubeProfile.handle || 'avatar'}
                        width={80}
                        height={80}
                        className="rounded-full border-2 border-primary"
                        />
                    )}
                    <div className='flex-1 space-y-1'>
                        <h3 className="text-lg font-bold">{connectedYouTubeProfile.name}</h3>
                        <p className='text-sm text-muted-foreground'>@{connectedYouTubeProfile.handle}</p>
                        <div className='flex items-center gap-2 text-sm'>
                            <Users className='h-4 w-4' />
                            <span className='font-semibold'>{formatFollowers(connectedYouTubeProfile.stats?.subscriberCount)}</span> subscribers
                        </div>
                    </div>
                    <div className="flex items-center gap-2 text-green-600 font-semibold">
                        <Check className="h-6 w-6" />
                        Connected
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
