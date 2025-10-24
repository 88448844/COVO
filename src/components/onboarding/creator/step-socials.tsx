
'use client';

import { useFormContext } from 'react-hook-form';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Youtube, Loader2, CheckCircle2 } from 'lucide-react';
import { useState, useEffect } from 'react';
import { useToast } from '@/hooks/use-toast';
import { Input } from '@/components/ui/input';
import Image from 'next/image';
import { Users, Upload } from 'lucide-react';
import { useAuth } from '@/firebase';
import { signInAnonymously } from 'firebase/auth';
import { addDoc, collection } from 'firebase/firestore';
import { useFirestore } from '@/firebase';

type SocialPlatform = 'tiktok' | 'youtube';

type ConnectedProfile = {
  platform: SocialPlatform;
  handle: string;
  link: string;
  stats?: any; // Placeholder for stats
};

export default function StepSocials() {
  const { setValue, getValues, watch } = useFormContext();
  const { toast } = useToast();
  const auth = useAuth();
  const firestore = useFirestore();

  const [tiktokUrl, setTiktokUrl] = useState('');
  const [youtubeUrl, setYoutubeUrl] = useState('');
  
  const [tiktokStatus, setTiktokStatus] = useState<'idle' | 'loading' | 'queued' | 'error'>('idle');
  const [youtubeStatus, setYoutubeStatus] = useState<'idle' | 'loading' | 'queued' | 'error'>('idle');
  
  const [connectedSocials, setConnectedSocials] = useState<ConnectedProfile[]>(getValues('socials') || []);
  const [isAuthenticating, setIsAuthenticating] = useState(false);

  useEffect(() => {
    const initialSocials: ConnectedProfile[] = getValues('socials') || [];
    setConnectedSocials(initialSocials);
    if (initialSocials.find(s => s.platform === 'tiktok')) {
      setTiktokStatus('queued');
    }
    if (initialSocials.find(s => s.platform === 'youtube')) {
      setYoutubeStatus('queued');
    }
  }, [getValues]);


  const extractHandle = (url: string, platform: SocialPlatform): string | null => {
    try {
        const urlObj = new URL(url);
        const pathParts = urlObj.pathname.split('/').filter(p => p);
        
        if (platform === 'tiktok' || platform === 'youtube') {
            const handlePart = pathParts.find(p => p.startsWith('@'));
            if (handlePart) return handlePart.substring(1);
        }
        
        if (platform === 'tiktok' && pathParts.length > 0) {
            return pathParts[0].startsWith('@') ? pathParts[0].substring(1) : pathParts[0];
        }

        if (platform === 'youtube' && pathParts.length > 0) {
          if (pathParts[0] === 'user' || pathParts[0] === 'c' || pathParts[0] === 'channel') {
            return pathParts[1];
          }
        }
        
        return pathParts[pathParts.length - 1] || null;

    } catch (e) {
        if (!url.includes('/') && url.length > 1) {
            return url.replace('@','');
        }
        return null;
    }
  };

  const handleConnect = async (platform: SocialPlatform) => {
    const url = platform === 'tiktok' ? tiktokUrl : youtubeUrl;
    const setStatus = platform === 'tiktok' ? setTiktokStatus : setYoutubeStatus;

    const handle = extractHandle(url, platform);

    if (!handle) {
      toast({ variant: 'destructive', title: 'Invalid URL or Handle', description: `Please enter a valid ${platform} handle or profile URL.` });
      return;
    }
    
    setStatus('loading');
    setIsAuthenticating(true);

    try {
      let currentUser = auth.currentUser;
      if (!currentUser) {
        const userCredential = await signInAnonymously(auth);
        currentUser = userCredential.user;
      }

      if (!currentUser) {
        throw new Error("Authentication failed. Please try again.");
      }

      await addDoc(collection(firestore, 'scrapeJobs'), {
        url,
        type: `${platform}-profile`,
        status: 'queued',
        requestedBy: currentUser.uid,
      });

      const newProfile: ConnectedProfile = { platform, handle, link: url };
      
      const existingSocials: ConnectedProfile[] = getValues('socials') || [];
      const updatedSocials = [...existingSocials.filter(s => s.platform !== platform), newProfile];
      
      setValue('socials', updatedSocials, { shouldDirty: true, shouldTouch: true });
      setConnectedSocials(updatedSocials);

      setStatus('queued');
      toast({ title: "Account Queued!", description: `We'll start scraping @${handle} on ${platform} shortly.` });

    } catch (error) {
      console.error(`Failed to queue ${platform} for scraping:`, error);
      setStatus('error');
      const message = error instanceof Error ? error.message : `Could not queue ${handle} for scraping.`;
      toast({ variant: 'destructive', title: 'Connection Failed', description: message });
    } finally {
      setIsAuthenticating(false);
    }
  };

  const renderStatusCard = (profile: ConnectedProfile) => {
    const isLoading = profile.platform === 'tiktok' ? tiktokStatus === 'loading' : youtubeStatus === 'loading';
    const isQueued = profile.platform === 'tiktok' ? tiktokStatus === 'queued' : youtubeStatus === 'queued';
    
    return (
     <Card key={profile.platform} className="bg-muted/50">
        <CardContent className="p-4 flex items-center gap-4">
          <div className='flex-1 space-y-2'>
            <h3 className="text-lg font-bold">{profile.handle}</h3>
            <div className='flex items-center gap-4 text-sm text-muted-foreground'>
              <div className='flex items-center gap-1'><Users className='w-4 h-4' /> ... Followers</div>
              <div className='flex items-center gap-1'><Upload className='w-4 h-4' /> ... Uploads</div>
            </div>
          </div>
          <div className="flex items-center gap-2 text-amber-600 font-semibold">
              <Loader2 className="h-5 w-5 animate-spin" />
              {isQueued ? 'Queued' : 'Processing...'}
          </div>
        </CardContent>
    </Card>
    )
  }

  return (
    <div className="container py-8">
      <Card className="max-w-4xl mx-auto">
        <CardHeader>
          <CardTitle>Social Links</CardTitle>
          <CardDescription>Connect your accounts to pull in your public stats and get better brand matches.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex gap-2 items-center">
            <Youtube className="h-5 w-5 text-muted-foreground" />
            <Input 
                placeholder="youtube.com/@yourhandle or just @yourhandle" 
                value={youtubeUrl}
                onChange={(e) => setYoutubeUrl(e.target.value)}
                disabled={youtubeStatus === 'loading' || youtubeStatus === 'queued' || isAuthenticating}
            />
            <Button onClick={() => handleConnect('youtube')} disabled={youtubeStatus !== 'idle' || !youtubeUrl || isAuthenticating}>
              {youtubeStatus === 'loading' || isAuthenticating ? <Loader2 className="animate-spin" /> : 'Connect'}
            </Button>
          </div>

          <div className="flex gap-2 items-center">
            <svg className="h-5 w-5 text-muted-foreground" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor"><path d="M21.0518 7.33789C21.0518 7.33789 21.0518 7.33789 21.0518 7.33789C21.4918 6.22321 22 5.01166 22 3.75C22 1.67893 20.3211 0 18.25 0C17.4777 0 16.7446 0.223214 16.125 0.604911L16.1241 0.602679C15.5348 0.23125 14.8304 0.00892857 14.0625 0C12.9723 0 11.9688 0.445536 11.2321 1.18214C10.4955 1.91875 10.05 2.92232 10.05 4.0125C10.05 5.10268 10.4955 6.10625 11.2321 6.84286C11.9688 7.57946 12.9723 8.025 14.0625 8.025C14.8304 8.01607 15.5348 7.79375 16.1241 7.42232L16.125 7.42455C16.7446 7.80625 17.4777 8.02946 18.25 8.025C19.9321 8.025 21.3696 6.94286 21.8598 5.4375H19.05C18.9643 5.71875 18.6321 5.925 18.25 5.925C17.5268 5.925 16.95 5.34821 16.95 4.625C16.95 3.90179 17.5268 3.325 18.25 3.325C18.6321 3.325 18.9643 3.53125 19.05 3.8125H21.9375C21.7312 2.33661 20.1321 1.35 18.25 1.35C17.7688 1.35 17.3125 1.44821 16.9062 1.625V6.8625C16.9062 12.4545 12.0196 17.025 6.375 17.025C6.13661 17.025 5.90268 17.0111 5.675 16.9839V10.275C5.675 10.0482 5.57679 9.83661 5.4125 9.6875C5.24821 9.53839 5.03661 9.45446 4.8125 9.45H1.425C0.6375 9.45 0 10.0875 0 10.875V21.15C0 21.9375 0.6375 22.575 1.425 22.575H4.8125C4.8125 23.3625 5.45 24 6.2375 24C7.025 24 7.6625 23.3625 7.6625 22.575H16.3375C16.3375 23.3625 16.975 24 17.7625 24C18.55 24 19.1875 23.3625 19.1875 22.575H22.575C23.3625 22.575 24 21.9375 24 21.15V19.554C23.9991 14.3161 22.7768 9.25536 21.0518 7.33789ZM4.8125 21.225H1.425V10.875H4.8125V21.225Z" /></svg>
            <Input 
                placeholder="tiktok.com/@yourprofile or just @yourprofile"
                value={tiktokUrl}
                onChange={(e) => setTiktokUrl(e.target.value)}
                disabled={tiktokStatus === 'loading' || tiktokStatus === 'queued' || isAuthenticating}
            />
            <Button onClick={() => handleConnect('tiktok')} disabled={tiktokStatus !== 'idle' || !tiktokUrl || isAuthenticating}>
              {tiktokStatus === 'loading' || isAuthenticating ? <Loader2 className="animate-spin" /> : 'Connect'}
            </Button>
          </div>

          <div className='space-y-4 pt-4'>
            {connectedSocials.map(profile => renderStatusCard(profile))}
          </div>

          <div className="text-center text-sm text-muted-foreground">
              Other platforms like Instagram coming soon!
          </div>

        </CardContent>
      </Card>
    </div>
  );
}
