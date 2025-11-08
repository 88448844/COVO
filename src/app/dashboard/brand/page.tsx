'use client';
import * as React from 'react';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  CardFooter,
} from '@/components/ui/card';
import { DashboardHeader } from '@/components/dashboard/header';
import { BrandDashboardSidebar } from '@/components/dashboard/brand-sidebar';
import { useUser, useDoc, useMemoFirebase } from '@/firebase';
import { Skeleton } from '@/components/ui/skeleton';
import { useRouter } from 'next/navigation';
import { doc, getFirestore } from 'firebase/firestore';
import type { BrandIdentity } from '@/ai/flows/populate-brand-onboarding';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { PlusCircle } from 'lucide-react';

function DashboardLoading() {
  return (
    <div className="flex min-h-screen w-full flex-col bg-background">
      <BrandDashboardSidebar />
      <div className="flex flex-col sm:gap-4 sm:py-4 sm:pl-14">
        <DashboardHeader />
        <main className="grid flex-1 items-start gap-4 p-4 sm:px-6 sm:py-0 md:gap-8">
          <div className="grid auto-rows-max items-start gap-4 md:gap-8 lg:col-span-2">
            <Card>
              <CardHeader className="pb-4">
                <Skeleton className="h-6 w-1/4" />
                <Skeleton className="h-4 w-2/4" />
              </CardHeader>
              <CardContent>
                <Skeleton className="h-4 w-full" />
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <Skeleton className="h-6 w-1/4" />
                <Skeleton className="h-4 w-2/4" />
              </CardHeader>
              <CardContent>
                <Skeleton className="h-32 w-full" />
              </CardContent>
            </Card>
          </div>
        </main>
      </div>
    </div>
  );
}

function EmptyCampaigns() {
    return (
        <div className="text-center py-12 border-2 border-dashed rounded-lg">
            <h3 className="text-xl font-semibold">No Campaigns Yet</h3>
            <p className="text-muted-foreground mt-2 mb-4">
                Launch your first creator campaign to get started.
            </p>
            <Button>
                <PlusCircle className="mr-2" />
                New Campaign
            </Button>
        </div>
    )
}

export default function BrandDashboardPage() {
  const { user, isUserLoading } = useUser();
  const router = useRouter();
  const firestore = getFirestore();

  const brandIdentityRef = useMemoFirebase(() => 
    user ? doc(firestore, `brands/${user.uid}/identity`, user.uid) : null
  , [firestore, user]);
  
  const { data: brandIdentity, isLoading: isBrandLoading } = useDoc<BrandIdentity>(brandIdentityRef);

  React.useEffect(() => {
    if (!isUserLoading && !user) {
      router.replace('/login');
    }
  }, [user, isUserLoading, router]);

  const isLoading = isUserLoading || isBrandLoading;

  if (isLoading) {
    return <DashboardLoading />;
  }

  return (
    <div className="flex min-h-screen w-full flex-col bg-background">
      <BrandDashboardSidebar />
      <div className="flex flex-col sm:gap-4 sm:py-4 sm:pl-14">
        <DashboardHeader />
        <main className="grid flex-1 items-start gap-4 p-4 sm:px-6 sm:py-0 md:gap-8">
          <div className="grid auto-rows-max items-start gap-4 md:gap-8 lg:col-span-2">
            <Card>
              <CardHeader>
                <CardTitle>Welcome, {brandIdentity?.name || 'Brand'}</CardTitle>
                <CardDescription>
                  This is your central hub for managing campaigns and creators.
                </CardDescription>
              </CardHeader>
              {!brandIdentity && (
                <>
                  <CardContent>
                    <p className="text-muted-foreground">It looks like your brand profile is incomplete. Finish your profile to get matched with creators.</p>
                  </CardContent>
                  <CardFooter>
                    <Button asChild>
                      <Link href="/onboarding/brand">Complete Your Profile</Link>
                    </Button>
                  </CardFooter>
                </>
              )}
            </Card>
            <Card>
                <CardHeader>
                    <CardTitle>Recent Campaigns</CardTitle>
                    <CardDescription>
                    An overview of your recent and active campaigns.
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <EmptyCampaigns />
                </CardContent>
            </Card>
          </div>
        </main>
      </div>
    </div>
  );
}
