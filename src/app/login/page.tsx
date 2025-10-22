'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import CovoLogo from '@/components/covo-logo';
import { useToast } from '@/hooks/use-toast';
import { GoogleAuthProvider, linkWithPopup } from 'firebase/auth';
import { useAuth } from '@/firebase';

export default function LoginPage() {
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();
  const { toast } = useToast();
  const auth = useAuth();

  const handleGoogleSignIn = async () => {
    setIsLoading(true);
    try {
      if (auth.currentUser) {
        const provider = new GoogleAuthProvider();
        // The Google Client ID is automatically picked up by Firebase from the config.
        await linkWithPopup(auth.currentUser, provider);
        toast({
          title: 'Account Linked!',
          description: 'Your anonymous account has been linked to your Google account.',
        });
        router.push('/dashboard');
      } else {
         throw new Error("No anonymous user to link.");
      }
    } catch (error: any) {
      console.error(error);
      toast({
        variant: 'destructive',
        title: 'Sign In Failed',
        description: error.message || 'Could not complete sign-in. Please try again.',
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background px-4">
      <div className="w-full max-w-md space-y-8 text-center">
        <CovoLogo className="mx-auto text-6xl" />
        <div className="space-y-2">
          <h1 className="text-3xl font-bold tracking-tight">Almost there!</h1>
          <p className="text-muted-foreground">
            Sign in with Google to save your profile and start collaborating.
          </p>
        </div>
        <Button
          onClick={handleGoogleSignIn}
          disabled={isLoading}
          size="lg"
          className="w-full"
        >
          {isLoading ? 'Signing in...' : 'Sign In with Google'}
        </Button>
      </div>
    </div>
  );
}
