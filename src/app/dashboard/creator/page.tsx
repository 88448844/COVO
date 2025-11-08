'use client';
import * as React from 'react';
import { useUser } from '@/firebase';
import { useRouter } from 'next/navigation';

export default function CreatorDashboardPage() {
  const { user, isUserLoading } = useUser();
  const router = useRouter();

  React.useEffect(() => {
    if (isUserLoading) return;
    if (!user) {
      router.replace('/signup?type=creator');
    } else {
      // Default to moodboard view for creators
      router.replace('/dashboard/creator/moodboard');
    }
  }, [user, isUserLoading, router]);

  // Render a loading state while checking auth and redirecting
  return (
    <div className="flex h-screen items-center justify-center">
      <p>Loading creator dashboard...</p>
    </div>
  );
}
