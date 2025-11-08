
'use client';

import { useFormContext, Controller } from 'react-hook-form';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { FormItem, FormLabel, FormControl, FormDescription } from '@/components/ui/form';
import { ChipToggleGroup } from '@/components/ui/chip-toggle-group';
import { Check } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useState } from 'react';
import Image from 'next/image';

const tiers = [
  { label: 'Nano (1k-10k)', value: 'nano' },
  { label: 'Micro (10k-50k)', value: 'micro' },
  { label: 'Mid (50k-500k)', value: 'mid' },
  { label: 'Macro (500k-1M)', value: 'macro' },
  { label: 'Celebrity (1M+)', value: 'celebrity' },
];

const platforms = [
  { label: 'TikTok', value: 'tiktok' },
  { label: 'Instagram', value: 'instagram' },
  { label: 'YouTube', value: 'youtube' },
  { label: 'X', value: 'x' },
  { label: 'Twitch', value: 'twitch' },
  { label: 'Facebook', value: 'facebook' },
  { label: 'Reddit', value: 'reddit' },
  { label: 'Pinterest', value: 'pinterest' },
];

const formats = [
  { label: 'Short-form Video', value: 'short-form' },
  { label: 'Long-form Video', value: 'long-form' },
  { label: 'Livestream', value: 'live' },
  { label: 'Image/Carousel', value: 'carousels' },
  { label: 'Stories', value: 'stories' },
  { label: 'Blog Post', value: 'blogs' },
  { label: 'Podcast', value: 'podcasts' },
  { label: 'UGC Only', value: 'ugc' },
];

const aesthetics = [
  { name: 'Minimal', src: 'https://picsum.photos/seed/minimal/200/200', hint: 'simple minimal' },
  { name: 'Vibrant', src: 'https://picsum.photos/seed/vibrant/200/200', hint: 'colorful vibrant' },
  { name: 'Luxury', src: 'https://picsum.photos/seed/luxury/200/200', hint: 'elegant luxury' },
  { name: 'Earthy', src: 'https://picsum.photos/seed/earthy/200/200', hint: 'natural earthy' },
  { name: 'Urban', src: 'https://picsum.photos/seed/urban/200/200', hint: 'city urban' },
  { name: 'Cinematic', src: 'https://picsum.photos/seed/cinematic/200/200', hint: 'dramatic cinematic' },
  { name: 'Cozy', src: 'https://picsum.photos/seed/cozy/200/200', hint: 'warm cozy' },
  { name: 'Edgy', src: 'https://picsum.photos/seed/edgy/200/200', hint: 'dark edgy' },
  { name: 'Playful', src: 'https://picsum.photos/seed/playful/200/200', hint: 'fun playful' },
];

const noTopics = [
  { label: 'Explicit Content', value: 'explicit' },
  { label: 'Politics', value: 'politics' },
  { label: 'Alcohol', value: 'alcohol' },
  { label: 'Gambling', value: 'gambling' },
  { label: 'Medical Claims', value: 'medical' },
  { label: 'Financial Advice', value: 'financial' },
];

const diversity = [
  { label: 'Women', value: 'women' },
  { label: 'Men', value: 'men' },
  { label: 'Non-binary', value: 'non-binary' },
  { label: 'African', value: 'african' },
  { label: 'African-Diaspora', value: 'african-diaspora' },
  { label: 'LatAm', value: 'latam' },
  { label: 'APAC', value: 'apac' },
  { label: 'MENA', value: 'mena' },
  { label: 'Disability', value: 'disability' },
  { label: 'LGBTQIA+', value: 'lgbtqia+' },
];


export default function StepCreatorPrefs() {
  const { control, setValue, getValues } = useFormContext();
  const [selectedAesthetics, setSelectedAesthetics] = useState<string[]>(getValues('aesthetics') || []);

  const handleAestheticSelect = (aestheticName: string) => {
    const currentSelected = getValues('aesthetics') || [];
    const isSelected = currentSelected.includes(aestheticName);
    const newSelected = isSelected
      ? currentSelected.filter((a: string) => a !== aestheticName)
      : [...currentSelected, aestheticName];
    
    setValue('aesthetics', newSelected);
    setSelectedAesthetics(newSelected);
  };

  return (
    <div className="container py-8">
      <Card className="max-w-4xl mx-auto">
        <CardHeader>
          <CardTitle>Creator Preferences</CardTitle>
          <CardDescription>Tell us who you want to work with so we can find the perfect fit.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-8">

          <Controller
            name="tiers"
            control={control}
            render={({ field }) => (
              <FormItem>
                <FormLabel>Preferred creator size</FormLabel>
                <FormControl>
                  <ChipToggleGroup type="multiple" options={tiers} value={field.value} onChange={field.onChange} />
                </FormControl>
              </FormItem>
            )}
          />

          <Controller
            name="platforms"
            control={control}
            render={({ field }) => (
              <FormItem>
                <FormLabel>Platforms you care about</FormLabel>
                <FormControl>
                  <ChipToggleGroup type="multiple" options={platforms} value={field.value} onChange={field.onChange} />
                </FormControl>
              </FormItem>
            )}
          />

          <Controller
            name="formats"
            control={control}
            render={({ field }) => (
              <FormItem>
                <FormLabel>Content formats</FormLabel>
                <FormControl>
                  <ChipToggleGroup type="multiple" options={formats} value={field.value} onChange={field.onChange} />
                </FormControl>
              </FormItem>
            )}
          />
          
          <FormItem>
            <FormLabel>Pick your vibe (moodboard)</FormLabel>
            <FormDescription>Select the styles that best represent your brand's aesthetic.</FormDescription>
            <div className="grid grid-cols-3 md:grid-cols-5 gap-4 pt-2">
              {aesthetics.map((aesthetic) => {
                const isSelected = selectedAesthetics.includes(aesthetic.name);
                return (
                  <div
                    key={aesthetic.name}
                    className={cn(
                      "relative rounded-lg overflow-hidden cursor-pointer aspect-square",
                      isSelected && "ring-2 ring-primary ring-offset-2"
                    )}
                    onClick={() => handleAestheticSelect(aesthetic.name)}
                  >
                    <Image src={aesthetic.src} alt={aesthetic.name} fill className="object-cover" data-ai-hint={aesthetic.hint} />
                    <div className="absolute inset-0 bg-black/30 flex items-end justify-start p-2">
                      <p className="text-white font-bold text-sm">{aesthetic.name}</p>
                    </div>
                    {isSelected && <Check className="absolute top-2 right-2 h-6 w-6 text-white bg-primary rounded-full p-1" />}
                  </div>
                );
              })}
            </div>
          </FormItem>

          <Controller
            name="noTopics"
            control={control}
            render={({ field }) => (
              <FormItem>
                <FormLabel>Hard no’s</FormLabel>
                <FormDescription>Select topics creators should avoid.</FormDescription>
                <FormControl>
                  <ChipToggleGroup type="multiple" options={noTopics} value={field.value} onChange={field.onChange} />
                </FormControl>
              </FormItem>
            )}
          />

          <Controller
            name="diversity"
            control={control}
            render={({ field }) => (
              <FormItem>
                <FormLabel>Representation priorities</FormLabel>
                <FormControl>
                  <ChipToggleGroup type="multiple" options={diversity} value={field.value} onChange={field.onChange} />
                </FormControl>
              </FormItem>
            )}
          />

        </CardContent>
      </Card>
    </div>
  );
}
