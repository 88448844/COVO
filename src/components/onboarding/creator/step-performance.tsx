
'use client';

import { useFormContext, Controller } from 'react-hook-form';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Activity, Users, Eye, BadgePercent } from 'lucide-react';
import { ChipToggleGroup } from '@/components/ui/chip-toggle-group';
import { Skeleton } from '@/components/ui/skeleton';
import { FormItem } from '@/components/ui/form';


export default function StepPerformance() {
  const { control } = useFormContext();

  // Since we are not pulling real data yet, we show a loading/placeholder state
  const isLoading = true;

  return (
    <div className="container py-8">
      <Card className="max-w-4xl mx-auto">
        <CardHeader>
          <CardTitle>Performance & Audience</CardTitle>
          <CardDescription>
            {isLoading
              ? 'Connecting to your accounts to pull stats...'
              : 'We’ve pulled these stats from your connected accounts. Does this look right?'}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-8">
            <div className="space-y-6">
                <div>
                    <h3 className="text-lg font-semibold mb-2">TikTok</h3>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                        <Card>
                            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                <CardTitle className="text-sm font-medium">Avg Views</CardTitle>
                                <Eye className="h-4 w-4 text-muted-foreground" />
                            </CardHeader>
                            <CardContent>
                                {isLoading ? <Skeleton className="h-8 w-24" /> : <div className="text-2xl font-bold">48K</div>}
                            </CardContent>
                        </Card>
                        <Card>
                            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                <CardTitle className="text-sm font-medium">Eng. Rate</CardTitle>
                                <BadgePercent className="h-4 w-4 text-muted-foreground" />
                            </CardHeader>
                            <CardContent>
                                {isLoading ? <Skeleton className="h-8 w-16" /> : <div className="text-2xl font-bold">6.2%</div>}
                            </CardContent>
                        </Card>
                    </div>
                </div>

                <div>
                    <h3 className="text-lg font-semibold mb-2">Instagram</h3>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                        <Card>
                            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                <CardTitle className="text-sm font-medium">Avg Reach</CardTitle>
                                <Eye className="h-4 w-4 text-muted-foreground" />
                            </CardHeader>
                            <CardContent>
                                {isLoading ? <Skeleton className="h-8 w-20" /> : <div className="text-2xl font-bold">12K</div>}
                            </CardContent>
                        </Card>
                        <Card>
                            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                <CardTitle className="text-sm font-medium">Eng. Rate</CardTitle>
                                <BadgePercent className="h-4 w-4 text-muted-foreground" />
                            </CardHeader>
                            <CardContent>
                                {isLoading ? <Skeleton className="h-8 w-16" /> : <div className="text-2xl font-bold">3.1%</div>}
                            </CardContent>
                        </Card>
                    </div>
                </div>
            </div>

            <FormItem>
              <h3 className="text-lg font-semibold mb-2">Top Geos & Age Bands</h3>
                {isLoading ? (
                  <div className='flex gap-2'>
                    <Skeleton className="h-8 w-24" />
                    <Skeleton className="h-8 w-28" />
                    <Skeleton className="h-8 w-20" />
                  </div>
                ) : (
                  <p className='text-sm text-muted-foreground'>Audience data will be confirmed here.</p>
                )}
            </FormItem>


          <div className="p-4 border rounded-lg space-y-2">
            <div className="flex justify-between items-center">
                <p className="font-medium">Brand Safety Meter</p>
                {isLoading ? <Skeleton className="h-7 w-20" /> : <span className="text-lg font-bold text-green-600">Clean</span>}
            </div>
            <p className="text-sm text-muted-foreground">
              {isLoading ? 'Scanning your content...' : 'Our AI has scanned your recent content and determined it to be suitable for all brands.'}
            </p>
            <Button variant="link" size="sm" className="p-0 h-auto" disabled={isLoading}>Dispute Score</Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
