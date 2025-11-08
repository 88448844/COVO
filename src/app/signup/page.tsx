'use client';

import { useState, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Button } from '@/components/ui/button';
import CovoLogo from '@/components/covo-logo';
import { useToast } from '@/hooks/use-toast';
import { GoogleAuthProvider, signInWithPopup, createUserWithEmailAndPassword, User } from 'firebase/auth';
import { useAuth, useUser } from '@/firebase';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';

export default function SignupPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isGoogleLoading, setGoogleLoading] = useState(false);
  const router = useRouter();
  const searchParams = useSearchParams();
  const { toast } = useToast();
  const auth = useAuth();
  const { user, isUserLoading } = useUser();
  const [userType, setUserType] = useState<'brand' | 'creator' | null>(null);

  useEffect(() => {
    const type = searchParams.get('type') as 'brand' | 'creator' | null;
    if (type) {
      setUserType(type);
    }
  }, [searchParams]);

  const handleSuccessfulSignup = (signedInUser: User, type: 'brand' | 'creator') => {
    toast({
      title: 'Account Created!',
      description: "Welcome to COVO.",
    });
    // Redirect to the main dashboard router, passing the type along
    router.push(`/dashboard?type=${type}`);
  }

  useEffect(() => {
    const type = searchParams.get('type') as 'brand' | 'creator' | null;
    if (!isUserLoading && user) {
      // User is already signed in, redirect them.
      router.replace(`/dashboard?type=${type || 'brand'}`);
    }
  }, [user, isUserLoading, router, searchParams]);


  const handleEmailSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userType) {
        toast({ variant: 'destructive', title: 'Please select an account type first.'});
        router.push('/signup'); // Go back to the main signup choice page
        return;
    }
    setIsLoading(true);
    try {
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      handleSuccessfulSignup(userCredential.user, userType);
    } catch (error: any) {
      console.error(error);
      toast({
        variant: 'destructive',
        title: 'Sign Up Failed',
        description: error.message || 'Could not create account.',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    if (!userType) {
        toast({ variant: 'destructive', title: 'Please select an account type first.'});
        router.push('/signup'); // Go back to the main signup choice page
        return;
    }
    setGoogleLoading(true);
    try {
      const provider = new GoogleAuthProvider();
      const userCredential = await signInWithPopup(auth, provider);
      handleSuccessfulSignup(userCredential.user, userType);
    } catch (error: any) {
      console.error(error);
      toast({
        variant: 'destructive',
        title: 'Sign In Failed',
        description: error.message || 'Could not complete sign-in. Please try again.',
      });
    } finally {
      setGoogleLoading(false);
    }
  };

  if (isUserLoading || user) {
    return (
        <div className="flex h-screen items-center justify-center">
            <p>Loading...</p>
        </div>
    );
  }

  // If user type isn't specified, show the choice page.
  if (!userType) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-background px-4">
        <div className="w-full max-w-md space-y-8 text-center">
          <CovoLogo className="mx-auto text-6xl" />
          <div className="space-y-2">
            <h1 className="text-3xl font-bold tracking-tight">Join COVO</h1>
            <p className="text-muted-foreground">
              How would you like to get started?
            </p>
          </div>
          <div className="space-y-4 pt-4">
            <Button size="lg" className="w-full" asChild>
              <Link href="/signup?type=brand">
                I&apos;m a Brand
                <ArrowRight className="ml-2 h-5 w-5" />
              </Link>
            </Button>
            <Button size="lg" variant="outline" className="w-full" asChild>
              <Link href="/signup?type=creator">
                I&apos;m a Creator
              </Link>
            </Button>
          </div>
          <p className="text-center text-sm text-muted-foreground">
            Already have an account?{' '}
            <Link href="/login" className="font-semibold text-primary hover:underline">
              Log In
            </Link>
          </p>
        </div>
      </div>
    );
  }

  // If user type is specified, show the sign-up form.
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background px-4">
      <div className="w-full max-w-md space-y-6 text-center">
        <CovoLogo className="mx-auto text-6xl" />
        <div className="space-y-2">
          <h1 className="text-3xl font-bold tracking-tight">Create a {userType} account</h1>
          <p className="text-muted-foreground">
            Get started by creating your account.
          </p>
        </div>
        
        <form onSubmit={handleEmailSignUp} className="space-y-4 text-left">
          <div>
            <Label htmlFor="email">Email</Label>
            <Input 
              id="email" 
              type="email" 
              placeholder="you@example.com" 
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              disabled={isLoading || isGoogleLoading}
            />
          </div>
          <div>
            <Label htmlFor="password">Password</Label>
            <Input 
              id="password" 
              type="password" 
              placeholder="••••••••" 
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              disabled={isLoading || isGoogleLoading}
            />
          </div>
          <Button
            type="submit"
            disabled={isLoading || isGoogleLoading}
            className="w-full"
          >
            {isLoading ? 'Creating Account...' : 'Create Account'}
          </Button>
        </form>

        <div className="relative">
          <div className="absolute inset-0 flex items-center">
            <span className="w-full border-t" />
          </div>
          <div className="relative flex justify-center text-xs uppercase">
            <span className="bg-background px-2 text-muted-foreground">
              Or continue with
            </span>
          </div>
        </div>

        <Button
          onClick={handleGoogleSignIn}
          disabled={isLoading || isGoogleLoading}
          variant="outline"
          className="w-full"
        >
          {isGoogleLoading ? 'Signing in...' : 'Sign up with Google'}
        </Button>

        <p className="text-center text-sm text-muted-foreground">
          Already have an account?{' '}
          <Link href="/login" className="font-semibold text-primary hover:underline">
            Log In
          </Link>
        </p>
      </div>
    </div>
  );
}
