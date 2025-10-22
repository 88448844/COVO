
'use client';

import { useFormContext, Controller } from 'react-hook-form';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Activity, Users, Eye, BadgePercent } from 'lucide-react';
import { ChipToggleGroup } from '@/components/ui/chip-toggle-group';


const performanceData = {
    tiktok: { avgViews: '48K', er: '6.2%', topGeos: ['ZA', 'US'], audienceAges: ['18-24', '25-34'] },
    instagram: { avgViews: '12K', er: '3.1%', topGeos: ['US', 'UK'], audienceAges: ['25-34', '35-44'] },
};

const audienceAgeOptions = [
    { label: 'ZA 18-24', value: 'za_18_24' },
    { label: 'US 25-34', value: 'us_25_34' },
    { label: 'UK 25-34', value: 'uk_25_34' },
    { label: 'US 35-44', value: 'us_35_44' },
];

export default function StepPerformance() {
  const { control } = useFormContext();

  return (
    <div className="container py-8">
      <Card className="max-w-4xl mx-auto">
        <CardHeader>
          <CardTitle>Performance & Audience</CardTitle>
          <CardDescription>We’ve pulled these stats from your connected accounts. Does this look right?</CardDescription>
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
                                <div className="text-2xl font-bold">{performanceData.tiktok.avgViews}</div>
                            </CardContent>
                        </Card>
                        <Card>
                            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                <CardTitle className="text-sm font-medium">Eng. Rate</CardTitle>
                                <BadgePercent className="h-4 w-4 text-muted-foreground" />
                            </CardHeader>
                            <CardContent>
                                <div className="text-2xl font-bold">{performanceData.tiktok.er}</div>
                            </CardContent>
                        </Card>
                    </div>
                </div>

                <div>
                    <h3 className="text-lg font-semibold mb-2">Instagram</h3>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                        <Card>
                            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                <CardTitle className="text-sm font-medium">Avg Views</CardTitle>
                                <Eye className="h-4 w-4 text-muted-foreground" />
                            </CardHeader>
                            <CardContent>
                                <div className="text-2xl font-bold">{performanceData.instagram.avgViews}</div>
                            </CardContent>
                        </Card>
                        <Card>
                            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                <CardTitle className="text-sm font-medium">Eng. Rate</CardTitle>
                                <BadgePercent className="h-4 w-4 text-muted-foreground" />
                            </CardHeader>
                            <CardContent>
                                <div className="text-2xl font-bold">{performanceData.instagram.er}</div>
                            </CardContent>
                        </Card>
                    </div>
                </div>
            </div>

          <Controller
            name="audience-confirm"
            control={control}
            render={({ field }) => (
                <div>
                    <h3 className="text-lg font-semibold mb-2">Top Geos & Age Bands</h3>
                    <ChipToggleGroup type="multiple" options={audienceAgeOptions} value={field.value} onChange={field.onChange} />
                </div>
            )}
          />

          <div className="p-4 border rounded-lg space-y-2">
            <div className="flex justify-between items-center">
                <p className="font-medium">Brand Safety Meter</p>
                <span className="text-lg font-bold text-green-600">Clean</span>
            </div>
            <p className="text-sm text-muted-foreground">Our AI has scanned your recent content and determined it to be suitable for all brands.</p>
            <Button variant="link" size="sm" className="p-0 h-auto">Dispute Score</Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
