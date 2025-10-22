
'use client';

import { useFormContext, Controller } from 'react-hook-form';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { FormItem, FormLabel, FormControl, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { ChipToggleGroup } from '@/components/ui/chip-toggle-group';
import { Slider } from '@/components/ui/slider';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';

const languages = [
  { label: 'English', value: 'en' },
  { label: 'Spanish', value: 'es' },
  { label: 'French', value: 'fr' },
  { label: 'Arabic', value: 'ar' },
  { label: 'Hausa', value: 'ha' },
  { label: 'Swahili', value: 'sw' },
  { label: 'Zulu', value: 'zu' },
  { label: 'Portuguese', value: 'pt' },
];

const capacity = ['1-2', '3-5', '6-10', '10+'];
const workTypes = [
  { label: 'Solo Creator', value: 'solo' },
  { label: 'Duo', value: 'duo' },
  { label: 'Team/Studio', value: 'team' },
];

export default function StepIdentity() {
  const { control, watch, setValue } = useFormContext();
  const capacityValue = watch('capacityPerWeek');
  const capacityIndex = capacity.indexOf(capacityValue) || 0;

  return (
    <div className="container py-8">
      <Card className="max-w-4xl mx-auto">
        <CardHeader>
          <CardTitle>Identity & Basics</CardTitle>
          <CardDescription>Let’s start with the basics. This helps us know who you are.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-8">
          <div className="flex items-center gap-4">
            <Avatar className="h-20 w-20">
              <AvatarImage src={watch('avatarUrl')} alt="Creator Avatar" />
              <AvatarFallback>AV</AvatarFallback>
            </Avatar>
            <div className="flex-1 space-y-2">
              <FormItem>
                <FormLabel>Confirm display name</FormLabel>
                <FormControl>
                  <Input placeholder="Your Name (from socials)" {...control.register('displayName')} />
                </FormControl>
              </FormItem>
            </div>
          </div>
          
          <FormItem>
            <FormLabel>Where are you based?</FormLabel>
            <div className="flex gap-4">
              <FormControl>
                <Input placeholder="Country" {...control.register('region.country')} />
              </FormControl>
              <FormControl>
                <Input placeholder="City" {...control.register('region.city')} />
              </FormControl>
            </div>
            <FormMessage />
          </FormItem>

          <Controller
            name="languages"
            control={control}
            render={({ field }) => (
              <FormItem>
                <FormLabel>Content languages</FormLabel>
                <FormControl>
                  <ChipToggleGroup type="multiple" options={languages} value={field.value} onChange={field.onChange} />
                </FormControl>
              </FormItem>
            )}
          />

          <FormItem>
            <FormLabel>Weekly creation capacity: <span className="text-primary font-bold">{capacityValue || '1-2'} assets/week</span></FormLabel>
            <FormControl>
              <Slider
                min={0}
                max={capacity.length - 1}
                step={1}
                value={[capacityIndex]}
                onValueChange={(value) => setValue('capacityPerWeek', capacity[value[0]])}
              />
            </FormControl>
          </FormItem>

          <Controller
            name="workType"
            control={control}
            render={({ field }) => (
              <FormItem>
                <FormLabel>Are you a solo creator or a team?</FormLabel>
                <FormControl>
                  <ChipToggleGroup type="single" options={workTypes} value={field.value ? [field.value] : []} onChange={(val) => field.onChange(val[0])} />
                </FormControl>
              </FormItem>
            )}
          />
        </CardContent>
      </Card>
    </div>
  );
}
