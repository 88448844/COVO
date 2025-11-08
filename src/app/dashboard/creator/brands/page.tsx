'use client';
import * as React from 'react';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { CreatorDashboardDock } from '@/components/dashboard/creator-dock';

export default function CreatorBrandsPage() {
  return (
    <div className="flex min-h-screen w-full flex-col bg-background">
      <CreatorDashboardDock />
      <main className="flex-1 items-start gap-4 p-4 pt-24 sm:px-6 md:gap-8">
        <Card>
          <CardHeader>
            <CardTitle>Discover Brands</CardTitle>
            <CardDescription>
              Explore brands looking for creators like you.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-center py-16 border-2 border-dashed rounded-lg">
              <p className="text-muted-foreground">Brand discovery coming soon!</p>
              <p className="text-sm text-muted-foreground">
                Complete your moodboard to get the best matches.
              </p>
            </div>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
