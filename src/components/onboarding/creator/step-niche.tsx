
'use client';

import { useFormContext, Controller } from 'react-hook-form';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { FormItem, FormLabel, FormControl } from '@/components/ui/form';
import { ChipToggleGroup } from '@/components/ui/chip-toggle-group';
import Image from 'next/image';
import { Check } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useState } from 'react';

const niches = [
  { label: 'Beauty', value: 'beauty' },
  { label: 'Fashion', value: 'fashion' },
  { label: 'Tech', value: 'tech' },
  { label: 'Gaming', value: 'gaming' },
  { label: 'Food', value: 'food' },
  { label: 'Fitness', value: 'fitness' },
  { label: 'Finance', value: 'finance' },
  { label: 'Education', value: 'education' },
  { label: 'Travel', value: 'travel' },
  { label: 'Parenting', value: 'parenting' },
  { label: 'Auto', value: 'auto' },
  { label: 'Home', value: 'home' },
  { label: 'Music', value: 'music' },
  { label: 'Comedy', value: 'comedy' },
  { label: 'Photography', value: 'photography' },
  { label: 'Outdoors', value: 'outdoors' },
  { label: 'Health', value: 'health' },
  { label: 'Pets', value: 'pets' },
  { label: 'Books', value: 'books' },
  { label: 'Career', value: 'career' },
];

const formats = [
  { label: 'Short-form Video', value: 'short-form' },
  { label: 'Long-form Video', value: 'long-form' },
  { label: 'Livestream', value: 'live' },
  { label: 'Stories/Reels', value: 'stories' },
  { label: 'Carousels', value: 'carousels' },
  { label: 'Blogs', value: 'blogs' },
  { label: 'Podcasts', value: 'podcasts' },
  { label: 'Photos/UGC', value: 'photos' },
];

const aesthetics = [
  { name: 'Minimal', src: 'https://picsum.photos/seed/minimal-c/200/200', hint: 'simple minimal' },
  { name: 'Vibrant', src: 'https://picsum.photos/seed/vibrant-c/200/200', hint: 'colorful vibrant' },
  { name: 'Luxury', src: 'https://picsum.photos/seed/luxury-c/200/200', hint: 'elegant luxury' },
  { name: 'Earthy', src: 'https://picsum.photos/seed/earthy-c/200/200', hint: 'natural earthy' },
  { name: 'Urban', src: 'https://picsum.photos/seed/urban-c/200/200', hint: 'city urban' },
  { name: 'Cinematic', src: 'https://picsum.photos/seed/cinematic/200/200', hint: 'dramatic cinematic' },
  { name: 'Cozy', src: 'https://picsum.photos/seed/cozy/200/200', hint: 'warm cozy' },
  { name: 'Edgy', src: 'https://picsum.photos/seed/edgy/200/200', hint: 'dark edgy' },
  { name: 'Playful', src: 'https://picsum.photos/seed/playful/200/200', hint: 'fun playful' },
];

const tones = [
  { label: 'Educational', value: 'educational' },
  { label: 'Entertaining', value: 'entertaining' },
  { label: 'Relatable', value: 'relatable' },
  { label: 'Luxury', value: 'luxury' },
  { label: 'Expert', value: 'expert' },
  { label: 'Satirical', value: 'satirical' },
  { label: 'Inspirational', value: 'inspirational' },
];


export default function StepNiche() {
  const { control, getValues, setValue } = useFormContext();
  const [selectedAesthetics, setSelectedAesthetics] = useState<string[]>(getValues('aesthetic') || []);

  const handleAestheticSelect = (aestheticName: string) => {
    const currentSelected = getValues('aesthetic') || [];
    const newSelected = currentSelected.includes(aestheticName)
      ? currentSelected.filter((a: string) => a !== aestheticName)
      : [...currentSelected, aestheticName];
    setValue('aesthetic', newSelected);
    setSelectedAesthetics(newSelected);
  };

  return (
    <div className="container py-8">
      <Card className="max-w-4xl mx-auto">
        <CardHeader>
          <CardTitle>Niche & Content Style</CardTitle>
          <CardDescription>Tell us about your content so we can find the perfect brand fit.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-8">
          <Controller
            name="niches"
            control={control}
            render={({ field }) => (
              <FormItem>
                <FormLabel>What do you create about? (Select up to 3)</FormLabel>
                <FormControl>
                  <ChipToggleGroup type="multiple" options={niches} value={field.value} onChange={field.onChange} />
                </FormControl>
              </FormItem>
            )}
          />

          <Controller
            name="formats"
            control={control}
            render={({ field }) => (
              <FormItem>
                <FormLabel>What do you make?</FormLabel>
                <FormControl>
                  <ChipToggleGroup type="multiple" options={formats} value={field.value} onChange={field.onChange} />
                </FormControl>
              </FormItem>
            )}
          />

          <FormItem>
            <FormLabel>Pick your vibe (moodboard)</FormLabel>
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
            name="tone"
            control={control}
            render={({ field }) => (
              <FormItem>
                <FormLabel>Your tone</FormLabel>
                <FormControl>
                  <ChipToggleGroup type="multiple" options={tones} value={field.value} onChange={field.onChange} />
                </FormControl>
              </FormItem>
            )}
          />
        </CardContent>
      </Card>
    </div>
  );
}
