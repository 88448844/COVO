'use client';

import { useFormContext, Controller } from 'react-hook-form';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { FormField, FormItem, FormLabel, FormControl, FormDescription, FormMessage } from '@/components/ui/form';
import { Switch } from '@/components/ui/switch';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Input } from '@/components/ui/input';
import { UploadCloud } from 'lucide-react';

const rightsOptions = [
    { label: 'Organic Only', value: 'organic_only' },
    { label: 'Paid Ads (30 Days)', value: 'paid_30' },
    { label: 'Paid Ads (60 Days)', value: 'paid_60' },
    { label: 'Paid Ads (90 Days)', value: 'paid_90' },
    { label: 'Always-On', value: 'always_on' },
    { label: 'Paid + Whitelisting', value: 'paid_whitelisting' },
];


export default function StepCompliance() {
  const { control, setValue } = useFormContext();

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setValue('guidelines', file);
    }
  };

  return (
    <div className="container py-8">
      <Card className="max-w-4xl mx-auto">
        <CardHeader>
          <CardTitle>Compliance & Approvals</CardTitle>
          <CardDescription>Set your rules of engagement so campaigns don't stall.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-8">
          <FormField
            control={control}
            name="needsPreApproval"
            render={({ field }) => (
              <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
                <div className="space-y-0.5">
                  <FormLabel className="text-base">Legal/medical claims require pre-approval?</FormLabel>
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
            name="whitelisting"
            render={({ field }) => (
              <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
                <div className="space-y-0.5">
                  <FormLabel className="text-base">Whitelisting for paid ads allowed?</FormLabel>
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

          <Controller
            name="rights"
            control={control}
            render={({ field }) => (
              <FormItem>
                <FormLabel>Usage rights needed</FormLabel>
                <FormControl>
                    <RadioGroup
                        onValueChange={field.onChange}
                        defaultValue={field.value}
                        className="grid grid-cols-2 gap-4"
                    >
                        {rightsOptions.map(option => (
                            <FormItem key={option.value} className="flex items-center space-x-3 space-y-0">
                                <FormControl>
                                    <RadioGroupItem value={option.value} />
                                </FormControl>
                                <FormLabel className="font-normal">{option.label}</FormLabel>
                            </FormItem>
                        ))}
                    </RadioGroup>
                </FormControl>
              </FormItem>
            )}
          />

            <FormField
              control={control}
              name="guidelines"
              render={() => (
                <FormItem>
                  <FormLabel>Brand Guidelines / Claim List (optional)</FormLabel>
                   <FormControl>
                    <div className="flex items-center justify-center w-full">
                        <label htmlFor="guidelines-file" className="flex flex-col items-center justify-center w-full h-32 border-2 border-border border-dashed rounded-lg cursor-pointer bg-muted hover:bg-muted/80">
                            <div className="flex flex-col items-center justify-center pt-5 pb-6">
                                <UploadCloud className="w-8 h-8 mb-4 text-muted-foreground" />
                                <p className="mb-2 text-sm text-muted-foreground"><span className="font-semibold">Click to upload</span> or drag and drop</p>
                                <p className="text-xs text-muted-foreground">PDF or DOC</p>
                            </div>
                            <Input id="guidelines-file" type="file" className="hidden" onChange={handleFileChange} accept=".pdf,.doc,.docx" />
                        </label>
                    </div> 
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          
           <FormField
            control={control}
            name="preGoLiveReview"
            render={({ field }) => (
              <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
                <div className="space-y-0.5">
                  <FormLabel className="text-base">Pre-go-live review required?</FormLabel>
                  <FormDescription>We recommend keeping this on.</FormDescription>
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
