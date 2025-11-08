'use client';
import * as React from 'react';
import { DashboardHeader } from '@/components/dashboard/header';
import { useUser } from '@/firebase';
import { useRouter } from 'next/navigation';
import { CreatorDashboardSidebar } from '@/components/dashboard/creator-sidebar';

export default function CreatorDashboardPage() {
  const { user, isUserLoading } = useUser();
  const router = useRouter();

  React.useEffect(() => {
    if (isUserLoading) return;
    if (!user) {
      router.replace('/signup?type=creator');
    } else {
      router.replace('/dashboard/creator/brands');
    }
  }, [user, isUserLoading, router]);

  if (isUserLoading || !user) {
    return (
      <div className="flex h-screen items-center justify-center">
        <p>Loading...</p>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen w-full flex-col bg-background">
      <CreatorDashboardSidebar />
      <div className="flex flex-col sm:gap-4 sm:py-4 sm:pl-14">
        <DashboardHeader />
        <main className="flex-1 items-start gap-4 p-4 sm:px-6 sm:py-0 md:gap-8">
          {/* Content will be determined by the redirect */}
           <div className="flex h-[80vh] items-center justify-center">
            <p>Loading your dashboard...</p>
          </div>
        </main>
      </div>
    </div>
  );
}
