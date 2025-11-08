'use client';
import * as React from 'react';
import { useUser } from '@/firebase';
import { useRouter, useSearchParams } from 'next/navigation';

// This page is a router. It checks the user type and redirects to the appropriate dashboard.
export default function DashboardRedirectPage() {
  const { user, isUserLoading } = useUser();
  const router = useRouter();
  const searchParams = useSearchParams();

  React.useEffect(() => {
    if (isUserLoading) {
      return; // Wait until user status is determined
    }

    if (!user) {
      router.replace('/login'); // Not logged in, send to login
      return;
    }

    // This is a simple heuristic. In a real app, you'd store the user type in Firestore.
    // For now, we'll assume a user might be a creator if they previously went through that flow.
    const userType = searchParams.get('type');

    if (userType === 'creator') {
       router.replace('/dashboard/creator');
    } else {
       // Default to brand dashboard
       router.replace('/dashboard/brand');
    }
  }, [user, isUserLoading, router, searchParams]);

  return (
    <div className="flex h-screen w-full items-center justify-center bg-background">
      <p>Loading your dashboard...</p>
    </div>
  );
}
