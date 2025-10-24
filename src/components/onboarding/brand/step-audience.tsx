'use client';

import { useFormContext, Controller } from 'react-hook-form';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { FormItem, FormLabel, FormControl } from '@/components/ui/form';
import { Slider } from '@/components/ui/slider';
import { ChipToggleGroup } from '@/components/ui/chip-toggle-group';
import { Button } from '@/components/ui/button';
import { Check } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useState, useEffect } from 'react';

const personas = [
  { name: 'Students' },
  { name: 'Young Pros' },
  { name: 'Parents' },
  { name: 'Athletes' },
  { name: 'Gamers' },
  { name: 'Creators' },
  { name: 'Luxury Buyers' },
  { name: 'B2B Buyers' },
];

const targetGeos = [
  { label: 'USA', value: 'usa' },
  { label: 'UK', value: 'uk' },
  { label: 'Canada', value: 'canada' },
  { label: 'Australia', value: 'australia' },
  { label: 'Germany', value: 'germany' },
  { label: 'France', value: 'france' },
];

const valueProps = [
  { label: 'Price', value: 'price' },
  { label: 'Quality', value: 'quality' },
  { label: 'Sustainability', value: 'sustainability' },
  { label: 'Local', value: 'local' },
  { label: 'Tech-driven', value: 'tech-driven' },
  { label: 'Handmade', value: 'handmade' },
  { label: 'Fast Delivery', value: 'fast-delivery' },
  { label: 'Premium', value: 'premium' },
];

const tones = [
  { label: 'Fun', value: 'fun' },
  { label: 'Minimal', value: 'minimal' },
  { label: 'Bold', value: 'bold' },
  { label: 'Luxury', value: 'luxury' },
  { label: 'Warm', value: 'warm' },
  { label: 'Expert', value: 'expert' },
];

export default function StepAudience() {
  const { control, watch, setValue, getValues } = useFormContext();
  const ageRange = watch('ageRange');
  const formPersonas = watch('personas');

  const [selectedPersonas, setSelectedPersonas] = useState<string[]>(getValues('personas') || []);

  useEffect(() => {
    setSelectedPersonas(formPersonas || []);
  }, [formPersonas]);

  const handlePersonaSelect = (personaName: string) => {
    const currentSelected = [...selectedPersonas];
    const isSelected = currentSelected.includes(personaName);
    const newSelected = isSelected
      ? currentSelected.filter((p: string) => p !== personaName)
      : [...currentSelected, personaName];
    
    setValue('personas', newSelected, { shouldDirty: true, shouldTouch: true });
  };

  return (
    <div className="container py-8">
      <Card className="max-w-4xl mx-auto">
        <CardHeader>
          <CardTitle>Audience & Positioning</CardTitle>
          <CardDescription>Define your target customer to get the best creator matches.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-8">
          
          <FormItem>
            <FormLabel>Your customer looks like…</FormLabel>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {personas.map((persona) => {
                const isSelected = selectedPersonas.includes(persona.name);
                return (
                  <Button
                    key={persona.name}
                    variant="outline"
                    className={cn(
                      "h-24 flex-col gap-2 justify-center text-center",
                      isSelected && "border-primary ring-2 ring-primary"
                    )}
                    onClick={() => handlePersonaSelect(persona.name)}
                    type="button"
                  >
                    {isSelected && <Check className="absolute top-2 right-2 h-5 w-5 text-primary" />}
                    <span className="text-md font-semibold">{persona.name}</span>
                  </Button>
                );
              })}
            </div>
          </FormItem>

          <Controller
            name="ageRange"
            control={control}
            render={({ field }) => (
              <FormItem>
                <FormLabel>Core age band: <span className="font-bold text-primary">{`${field.value[0]} - ${field.value[1]}`}</span></FormLabel>
                <FormControl>
                  <Slider
                    value={field.value}
                    onValueChange={field.onChange}
                    max={65}
                    min={13}
                    step={1}
                  />
                </FormControl>
              </FormItem>
            )}
          />

          <Controller
            name="targetGeos"
            control={control}
            render={({ field }) => (
              <FormItem>
                <FormLabel>Target locations</FormLabel>
                <FormControl>
                  <ChipToggleGroup type="multiple" options={targetGeos} value={field.value} onChange={field.onChange} />
                </FormControl>
              </FormItem>
            )}
          />

          <Controller
            name="valueProps"
            control={control}
            render={({ field }) => (
              <FormItem>
                <FormLabel>What makes you different?</FormLabel>
                <FormControl>
                  <ChipToggleGroup type="multiple" options={valueProps} value={field.value} onChange={field.onChange} />
                </FormControl>
              </FormItem>
            )}
          />

          <Controller
            name="tone"
            control={control}
            render={({ field }) => (
              <FormItem>
                <FormLabel>Tone of voice</FormLabel>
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
