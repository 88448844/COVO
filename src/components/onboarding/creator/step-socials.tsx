
'use client';

import { useFormContext } from 'react-hook-form';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Check, Link as LinkIcon, Loader2, Users } from 'lucide-react';
import { useState, useEffect } from 'react';
import { scrapeTikTokProfile } from '@/ai/flows/scrape-tiktok-profile';
import { useToast } from '@/hooks/use-toast';
import { Input } from '@/components/ui/input';
import Image from 'next/image';
import { useAuth, useDoc, useFirestore, useMemoFirebase } from '@/firebase';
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


export default function StepSocials() {
  const { setValue, getValues, watch } = useFormContext();
  const { user } = useAuth();
  const firestore = useFirestore();
  const { toast } = useToast();
  
  const [profileUrl, setProfileUrl] = useState('');
  const [status, setStatus] = useState<'idle' | 'loading' | 'queued' | 'error'>('idle');
  const [handle, setHandle] = useState<string | null>(null);

  // Watch for changes in the form's social data
  const socialsFormValue = watch('socials');

  const profileDocRef = useMemoFirebase(() => {
    if (!firestore || !handle) return null;
    return doc(firestore, 'tiktokProfiles', handle);
  }, [firestore, handle]);
  
  const { data: profileData, isLoading: isProfileLoading } = useDoc<TikTokProfileData>(profileDocRef);

  useEffect(() => {
    if (profileData) {
        setStatus('idle');
        
        const existingSocials = getValues('socials') || [];
        const newSocial = {
            platform: 'TikTok',
            handle: handle,
            link: profileUrl,
            stats: profileData.totals,
            avatar: profileData.basics.avatarUrl,
        };

        const existingIndex = existingSocials.findIndex((s: any) => s.platform === 'TikTok');
        if (existingIndex > -1) {
            existingSocials[existingIndex] = newSocial;
        } else {
            existingSocials.push(newSocial);
        }
        
        setValue('socials', existingSocials, { shouldDirty: true, shouldTouch: true });
        toast({ title: "TikTok Connected!", description: `Successfully scraped data for @${handle}.` });
    }
  }, [profileData, handle, profileUrl, setValue, getValues, toast]);


  const handleConnect = async () => {
    if (!profileUrl) {
      toast({ variant: 'destructive', title: 'Please enter a URL' });
      return;
    }
    
    if (!profileUrl.includes('tiktok.com/@')) {
        toast({ variant: 'destructive', title: 'Invalid URL', description: 'Please enter a valid TikTok profile URL (e.g., https://www.tiktok.com/@yourhandle).' });
        return;
    }
    
    if (!user) {
        toast({ variant: 'destructive', title: 'Not Authenticated', description: 'You must be signed in to connect an account.' });
        return;
    }

    setStatus('loading');
    const handleMatch = /@([a-zA-Z0-9_.-]+)/.exec(profileUrl);
    const extractedHandle = handleMatch ? handleMatch[1] : null;

    if (!extractedHandle) {
        toast({ variant: 'destructive', title: 'Invalid URL', description: 'Could not extract a handle from the URL.' });
        setStatus('error');
        return;
    }
    
    setHandle(extractedHandle);

    try {
      await scrapeTikTokProfile({ profileUrl, requestedBy: user.uid });
      setStatus('queued');
      toast({ title: "Scrape Queued", description: "Your profile is being scraped. This may take a moment." });

    } catch (error) {
      console.error(`Failed to queue scrape job:`, error);
      const errorMessage = error instanceof Error ? error.message : "An unknown error occurred.";
      toast({ 
        variant: "destructive", 
        title: "Queue Failed", 
        description: `Could not add scrape job to the queue. ${errorMessage}` 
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

  const connectedTikTokProfile = socialsFormValue?.find((s: any) => s.platform === 'TikTok');

  return (
    <div className="container py-8">
      <Card className="max-w-4xl mx-auto">
        <CardHeader>
          <CardTitle>Social Links</CardTitle>
          <CardDescription>Paste your TikTok profile link to connect your account. We’ll scrape your public stats.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-8">
          <div className="flex gap-2 items-center">
            <LinkIcon className="h-5 w-5 text-muted-foreground" />
            <Input 
                placeholder="https://www.tiktok.com/@yourprofile" 
                value={profileUrl}
                onChange={(e) => setProfileUrl(e.target.value)}
                disabled={status === 'loading' || status === 'queued'}
            />
            <Button onClick={handleConnect} disabled={status === 'loading' || status === 'queued' || !profileUrl}>
              {(status === 'loading' || status === 'queued') ? <Loader2 className="animate-spin" /> : 'Connect'}
            </Button>
          </div>

          {(status === 'queued' || isProfileLoading) && !connectedTikTokProfile && (
             <Card className="bg-muted/50">
                <CardContent className="p-4 flex items-center justify-center gap-4">
                  <Loader2 className="animate-spin h-6 w-6 text-primary" />
                  <p className="text-primary font-semibold">Scraping profile data...</p>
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
                      <h3 className="text-lg font-bold">{connectedTikTokProfile.handle}</h3>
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


          <div className="text-center text-sm text-muted-foreground">
              Other platforms like Instagram and YouTube coming soon!
          </div>

        </CardContent>
      </Card>
    </div>
  );
}
