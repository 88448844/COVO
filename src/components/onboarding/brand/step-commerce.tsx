'use client';

import { useFormContext, Controller } from 'react-hook-form';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { FormField, FormItem, FormLabel, FormControl, FormDescription } from '@/components/ui/form';
import { Switch } from '@/components/ui/switch';
import { Button } from '@/components/ui/button';
import { Check } from 'lucide-react';
import { useState, useEffect } from 'react';
import { cn } from '@/lib/utils';

const platforms = [
  { name: 'Shopify' },
  { name: 'WooCommerce' },
  { name: 'BigCommerce' },
  { name: 'Stripe' },
  { name: 'PayPal' },
  { name: 'Google Analytics' },
  { name: 'Meta Ads' },
  { name: 'TikTok Ads' },
];

export default function StepCommerce() {
  const { control, setValue, getValues, watch } = useFormContext();
  const formPlatforms = watch('shopPlatform');
  const [connectedPlatforms, setConnectedPlatforms] = useState<string[]>(getValues('shopPlatform') || []);

  useEffect(() => {
    setConnectedPlatforms(formPlatforms || []);
  }, [formPlatforms]);


  const handlePlatformConnect = (platformName: string) => {
    const currentConnected = [...connectedPlatforms];
    const isConnected = currentConnected.includes(platformName);
    const newConnected = isConnected
      ? currentConnected.filter((p: string) => p !== platformName)
      : [...currentConnected, platformName];
    
    setValue('shopPlatform', newConnected, { shouldDirty: true, shouldTouch: true });
  };


  return (
    <div className="container py-8">
      <Card className="max-w-4xl mx-auto">
        <CardHeader>
          <CardTitle>Commerce & Tracking</CardTitle>
          <CardDescription>Connect your platforms for seamless tracking and smart defaults.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-8">
          <FormItem>
            <FormLabel>Connect platform(s)</FormLabel>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {platforms.map((platform) => {
                const isConnected = connectedPlatforms.includes(platform.name);
                return (
                  <Button
                    key={platform.name}
                    variant="outline"
                    className={cn(
                      "h-24 flex-col gap-2 justify-center",
                      isConnected && "border-primary ring-2 ring-primary"
                    )}
                    onClick={() => handlePlatformConnect(platform.name)}
                    type="button"
                  >
                    {isConnected && <Check className="absolute top-2 right-2 h-5 w-5 text-primary" />}
                    <span className="text-lg">{platform.name}</span>
                  </Button>
                );
              })}
            </div>
          </FormItem>

          <FormField
            control={control}
            name="canShip"
            render={({ field }) => (
              <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
                <div className="space-y-0.5">
                  <FormLabel className="text-base">Can you ship PR/products?</FormLabel>
                  <FormDescription>
                    Enable if you can send products to creators.
                  </FormDescription>
                </div>
                <FormControl>
                  <Switch
                    checked={field.value}
                    onCheckedChange={field.onChange}
                  />
                </FormControl>
              </FormItem>
            )}
          />

          <FormField
            control={control}
            name="canCodes"
            render={({ field }) => (
              <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
                <div className="space-y-0.5">
                  <FormLabel className="text-base">Can you generate unique codes/links?</FormLabel>
                  <FormDescription>
                    Required for affiliate and sales tracking.
                  </FormDescription>
                </div>
                <FormControl>
                  <Switch
                    checked={field.value}
                    onCheckedChange={field.onChange}
                  />
                </FormControl>
              </FormItem>
            )}
          />

          <FormField
            control={control}
            name="useAutoUtm"
            render={({ field }) => (
              <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
                <div className="space-y-0.5">
                  <FormLabel className="text-base">Use our auto-UTM templates?</FormLabel>
                  <FormDescription>
                    We'll automatically generate tracking links.
                  </FormDescription>
                </div>
                <FormControl>
                  <Switch
                    checked={field.value}
                    onCheckedChange={field.onChange}
                  />
                </FormControl>
              </FormItem>
            )}
          />
        </CardContent>
      </Card>
    </div>
  );
}
