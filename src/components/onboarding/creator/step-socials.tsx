
'use client';

import { useFormContext } from 'react-hook-form';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Check, Link as LinkIcon, Loader2, Users, Youtube } from 'lucide-react';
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
                disabled={youtubeStatus === 'loading' || youtubeStatus === 'queued'}
            />
            <Button onClick={handleYouTubeConnect} disabled={youtubeStatus === 'loading' || youtubeStatus === 'queued' || !youtubeUrl}>
              {(youtubeStatus === 'loading' || youtubeStatus === 'queued' || isYoutubeChannelLoading) ? <Loader2 className="animate-spin" /> : 'Connect'}
            </Button>
          </div>

          <div className="flex gap-2 items-center">
            <LinkIcon className="h-5 w-5 text-muted-foreground" />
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
            
            {(youtubeStatus === 'queued' || isYoutubeChannelLoading) && !connectedYouTubeProfile && (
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
