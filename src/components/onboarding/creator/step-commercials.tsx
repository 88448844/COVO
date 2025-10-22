
'use client';

import { useFormContext, Controller } from 'react-hook-form';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { FormItem, FormLabel, FormControl, FormField, FormDescription } from '@/components/ui/form';
import { Slider } from '@/components/ui/slider';
import { ChipToggleGroup } from '@/components/ui/chip-toggle-group';
import { Switch } from '@/components/ui/switch';

const compOptions = [
  { label: 'Paid', value: 'paid' },
  { label: 'Product-only', value: 'product-only' },
  { label: 'Paid + Product', value: 'paid_product' },
  { label: 'Affiliate/Commission', value: 'affiliate' },
];

const rightsOptions = [
  { label: 'Organic Only', value: 'organic' },
  { label: 'Paid (30 days)', value: 'paid_30' },
  { label: 'Paid (60 days)', value: 'paid_60' },
  { label: 'Paid (90 days)', value: 'paid_90' },
  { label: 'Always-on', value: 'always_on' },
  { label: 'Whitelisting', value: 'whitelisting' },
];

const formatRateLabel = (value?: number[]) => {
  if (!value || value.length < 2) return '$0 - $500';
  return `$${value[0]} - $${value[1]}`;
};

export default function StepCommercials() {
  const { control, watch } = useFormContext();
  const ratePost = watch('rateBands.post');
  const rateShort = watch('rateBands.short');
  const rateWhitelist = watch('rateBands.whitelist');

  return (
    <div className="container py-8">
      <Card className="max-w-4xl mx-auto">
        <CardHeader>
          <CardTitle>Commercials & Rights</CardTitle>
          <CardDescription>Set your standard terms to get the right offers.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-8">
          <Controller
            name="compensation"
            control={control}
            render={({ field }) => (
              <FormItem>
                <FormLabel>How you work</FormLabel>
                <FormControl>
                  <ChipToggleGroup type="multiple" options={compOptions} value={field.value} onChange={field.onChange} />
                </FormControl>
              </FormItem>
            )}
          />

          <div className="space-y-6">
            <Controller
              name="rateBands.post"
              control={control}
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Starting range (per post): <span className="font-bold text-primary">{formatRateLabel(field.value)}</span></FormLabel>
                  <FormControl>
                    <Slider
                      defaultValue={[200, 500]}
                      max={5000}
                      step={50}
                      onValueChange={field.onChange}
                    />
                  </FormControl>
                </FormItem>
              )}
            />
            <Controller
              name="rateBands.short"
              control={control}
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Starting range (per short/story): <span className="font-bold text-primary">{formatRateLabel(field.value)}</span></FormLabel>
                  <FormControl>
                    <Slider
                      defaultValue={[150, 300]}
                      max={3000}
                      step={50}
                      onValueChange={field.onChange}
                    />
                  </FormControl>
                </FormItem>
              )}
            />
            <Controller
              name="rateBands.whitelist"
              control={control}
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Starting range (whitelisting/30d): <span className="font-bold text-primary">{formatRateLabel(field.value)}</span></FormLabel>
                  <FormControl>
                    <Slider
                      defaultValue={[300, 800]}
                      max={10000}
                      step={100}
                      onValueChange={field.onChange}
                    />
                  </FormControl>
                </FormItem>
              )}
            />
          </div>

          <Controller
            name="rights"
            control={control}
            render={({ field }) => (
              <FormItem>
                <FormLabel>Comfortable with...</FormLabel>
                <FormControl>
                  <ChipToggleGroup type="multiple" options={rightsOptions} value={field.value} onChange={field.onChange} />
                </FormControl>
              </FormItem>
            )}
          />

          <FormField
            control={control}
            name="linksAndCodes"
            render={({ field }) => (
              <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
                <div className="space-y-0.5">
                  <FormLabel className="text-base">Can you host links/codes?</FormLabel>
                  <FormDescription>For affiliate and sales tracking.</FormDescription>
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
