'use client';

import { useFormContext, Controller } from 'react-hook-form';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { FormField, FormItem, FormLabel, FormControl, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Slider } from '@/components/ui/slider';
import { ChipToggleGroup } from '@/components/ui/chip-toggle-group';
import { UploadCloud } from 'lucide-react';
import Image from 'next/image';
import { useState } from 'react';

const industries = [
  { label: 'Fashion', value: 'fashion' },
  { label: 'Beauty', value: 'beauty' },
  { label: 'Tech', value: 'tech' },
  { label: 'Gaming', value: 'gaming' },
  { label: 'Food/Bev', value: 'food_bev' },
  { label: 'Fitness', value: 'fitness' },
  { label: 'Education', value: 'education' },
  { label: 'Finance', value: 'finance' },
  { label: 'Health', value: 'health' },
  { label: 'Travel', value: 'travel' },
  { label: 'Home', value: 'home' },
  { label: 'Auto', value: 'auto' },
  { label: 'Other', value: 'other' },
];

const regions = [
  { label: 'Africa', value: 'africa' },
  { label: 'North America', value: 'north_america' },
  { label: 'Europe', value: 'europe' },
  { label: 'APAC', value: 'apac' },
  { label: 'LATAM', value: 'latam' },
  { label: 'Middle East', value: 'middle_east' },
];

const goals = [
  { label: 'Awareness', value: 'awareness' },
  { label: 'UGC', value: 'ugc' },
  { label: 'Sales', value: 'sales' },
  { label: 'App Installs', value: 'app_installs' },
  { label: 'Leads', value: 'leads' },
  { label: 'Launch', value: 'launch' },
  { label: 'Re-activation', value: 're_activation' },
];

const sizeBands = ['1–10', '11–50', '51–200', '201–1000', '1000+'];


export default function StepEssentials() {
  const { control, watch, setValue } = useFormContext();
  const sizeBandValue = watch('sizeBand');
  const sizeBandIndex = sizeBands.indexOf(sizeBandValue) || 0;
  const [logoPreview, setLogoPreview] = useState<string | null>(null);

  const handleLogoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setValue('logo', file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setLogoPreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className="container py-8">
      <Card className="max-w-4xl mx-auto">
        <CardHeader>
          <CardTitle>Brand Essentials</CardTitle>
          <CardDescription>Tell us who you are. This helps us find the perfect match.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <FormField
              control={control}
              name="logo"
              render={() => (
                <FormItem>
                  <FormLabel>Logo / Brand Kit</FormLabel>
                  <FormControl>
                     <div className="flex items-center justify-center w-full">
                        <label htmlFor="dropzone-file" className="flex flex-col items-center justify-center w-full h-32 border-2 border-border border-dashed rounded-lg cursor-pointer bg-muted hover:bg-muted/80">
                            {logoPreview ? (
                              <Image src={logoPreview} alt="Logo Preview" width={100} height={100} className="object-contain h-full" />
                            ) : (
                              <div className="flex flex-col items-center justify-center pt-5 pb-6">
                                  <UploadCloud className="w-8 h-8 mb-4 text-muted-foreground" />
                                  <p className="mb-2 text-sm text-muted-foreground"><span className="font-semibold">Click to upload</span> or drag and drop</p>
                                  <p className="text-xs text-muted-foreground">SVG, PNG, JPG or GIF</p>
                              </div>
                            )}
                            <Input id="dropzone-file" type="file" className="hidden" onChange={handleLogoChange} accept="image/*" />
                        </label>
                    </div> 
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <div className="space-y-8">
               <FormField
                control={control}
                name="domain"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Is this your website?</FormLabel>
                    <div className="flex items-center gap-2">
                      <FormControl>
                        <Input placeholder="yourbrand.com" {...field} />
                      </FormControl>
                      <Button type="button">Yes</Button>
                      <Button type="button" variant="outline">No</Button>
                    </div>
                    <FormMessage />
                  </FormItem>
                )}
              />
               <FormField
                control={control}
                name="legalName"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Confirm brand name</FormLabel>
                    <FormControl>
                      <Input placeholder="Your Brand Inc." {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
          </div>
          
          <Controller
            control={control}
            name="industry"
            render={({ field }) => (
              <FormItem>
                <FormLabel>What’s your industry?</FormLabel>
                <FormControl>
                  <ChipToggleGroup
                    options={industries}
                    value={field.value}
                    onChange={field.onChange}
                    type="multiple"
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <Controller
            control={control}
            name="regions"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Primary market(s)</FormLabel>
                <FormControl>
                  <ChipToggleGroup
                    options={regions}
                    value={field.value}
                    onChange={field.onChange}
                    type="multiple"
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={control}
            name="sizeBand"
            render={() => (
              <FormItem>
                <FormLabel>Company size: <span className="text-primary font-bold">{sizeBandValue || '1-10'}</span></FormLabel>
                <FormControl>
                  <Slider
                    min={0}
                    max={sizeBands.length - 1}
                    step={1}
                    value={[sizeBandIndex]}
                    onValueChange={(value) => setValue('sizeBand', sizeBands[value[0]])}
                  />
                </FormControl>
              </FormItem>
            )}
          />

          <Controller
            control={control}
            name="goals"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Today you want to...</FormLabel>
                <FormControl>
                  <ChipToggleGroup
                    options={goals}
                    value={field.value}
                    onChange={field.onChange}
                    type="multiple"
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </CardContent>
      </Card>
    </div>
  );
}
