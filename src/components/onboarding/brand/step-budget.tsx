'use client';

import { useFormContext, Controller } from 'react-hook-form';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { FormItem, FormLabel, FormControl, FormDescription, FormMessage } from '@/components/ui/form';
import { Slider } from '@/components/ui/slider';
import { ChipToggleGroup } from '@/components/ui/chip-toggle-group';
import { Input } from '@/components/ui/input';

const compMixOptions = [
  { label: 'Paid', value: 'paid' },
  { label: 'Product-only', value: 'product-only' },
  { label: 'Paid + Product', value: 'paid_product' },
  { label: 'Commission/Affiliate', value: 'commission' },
];

const startWindowOptions = [
  { label: 'ASAP (2 weeks)', value: 'asap' },
  { label: 'This Month', value: 'this-month' },
  { label: 'Next Month', value: 'next-month' },
  { label: 'Seasonal', value: 'seasonal' },
];

export default function StepBudget() {
  const { control, watch } = useFormContext();
  const monthlyBudget = watch('monthlyBudget');
  const targetCpa = watch('targetCpa');
  
  return (
    <div className="container py-8">
      <Card className="max-w-4xl mx-auto">
        <CardHeader>
          <CardTitle>Budget & Incentives</CardTitle>
          <CardDescription>Define your budget for instant feasibility checks.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-8">

          <Controller
            name="monthlyBudget"
            control={control}
            render={({ field: { onChange, value } }) => (
              <FormItem>
                <FormLabel>
                  Monthly creator budget: <span className="font-bold text-primary">${(value || 0).toLocaleString()}</span>
                </FormLabel>
                <FormControl>
                  <Slider
                    value={[value || 0]}
                    onValueChange={(vals) => onChange(vals[0])}
                    max={100000}
                    step={500}
                  />
                </FormControl>
              </FormItem>
            )}
          />
          
          <Controller
            name="compMix"
            control={control}
            render={({ field }) => (
              <FormItem>
                <FormLabel>How you pay</FormLabel>
                <FormControl>
                  <ChipToggleGroup type="multiple" options={compMixOptions} value={field.value} onChange={field.onChange} />
                </FormControl>
              </FormItem>
            )}
          />

          <Controller
            name="targetCpa"
            control={control}
            render={({ field: { onChange, value } }) => (
              <FormItem>
                <FormLabel>
                  Target CPA/ROAS (optional): <span className="font-bold text-primary">{value ? `$${value}` : 'Skipped'}</span>
                </FormLabel>
                <FormDescription>Drag to set or leave to skip.</FormDescription>
                <FormControl>
                  <Slider
                    value={[value || 0]}
                    onValueChange={(vals) => onChange(vals[0])}
                    max={500}
                    step={5}
                  />
                </FormControl>
              </FormItem>
            )}
          />

          <Controller
            name="startWindow"
            control={control}
            render={({ field }) => (
              <FormItem>
                <FormLabel>When to start</FormLabel>
                <FormControl>
                  <ChipToggleGroup type="single" options={startWindowOptions} value={field.value ? [field.value] : []} onChange={(val) => field.onChange(val[0])} />
                </FormControl>
              </FormItem>
            )}
          />

        </CardContent>
      </Card>
    </div>
  );
}
