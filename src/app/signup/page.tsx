
'use client';

import { Button } from '@/components/ui/button';
import CovoLogo from '@/components/covo-logo';
import { ArrowRight } from 'lucide-react';
import Link from 'next/link';

export default function SignupPage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background px-4">
      <div className="w-full max-w-md space-y-8 text-center">
        <CovoLogo className="mx-auto text-6xl" />
        <div className="space-y-2">
          <h1 className="text-3xl font-bold tracking-tight">Join Covo</h1>
          <p className="text-muted-foreground">
            How would you like to get started?
          </p>
        </div>
        <div className="space-y-4 pt-4">
          <Button size="lg" className="w-full" asChild>
            <Link href="/onboarding/brand">
              I&apos;m a Brand
              <ArrowRight className="ml-2 h-5 w-5" />
            </Link>
          </Button>
          <Button size="lg" variant="outline" className="w-full" asChild>
             <Link href="/onboarding/creator">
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
