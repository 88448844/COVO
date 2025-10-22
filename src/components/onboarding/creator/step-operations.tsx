
'use client';

import { useFormContext, Controller } from 'react-hook-form';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { FormField, FormItem, FormLabel, FormControl, FormMessage, FormDescription } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { UploadCloud, Mic, X } from 'lucide-react';
import Image from 'next/image';
import { useState } from 'react';
import { ChipToggleGroup } from '@/components/ui/chip-toggle-group';
import { Slider } from '@/components/ui/slider';

const contactMethods = [
  { label: 'Email', value: 'email' },
  { label: 'WhatsApp', value: 'whatsapp' },
  { label: 'Slack', value: 'slack' },
];

const turnaroundTimes = ['48h', '3-5d', '1 week', '2+ weeks'];

const equipment = [
  { label: 'iPhone', value: 'iphone' },
  { label: 'Android', value: 'android' },
  { label: 'Mirrorless', value: 'mirrorless' },
  { label: 'Mic', value: 'mic' },
  { label: 'Lights', value: 'lights' },
  { label: 'Editing Suite', value: 'editing_suite' },
];

const hardNos = [
  { label: 'Alcohol', value: 'alcohol' },
  { label: 'Gambling', value: 'gambling' },
  { label: 'Politics', value: 'politics' },
  { label: 'Medical Claims', value: 'medical_claims' },
  { label: 'Financial Advice', value: 'financial_advice' },
  { label: 'Adult Content', value: 'adult' },
];

export default function StepOperations() {
  const { control, setValue, watch } = useFormContext();
  const [portfolio, setPortfolio] = useState<File[]>([]);
  const [isRecording, setIsRecording] = useState(false);
  const turnaroundValue = watch('turnaround');
  const turnaroundIndex = turnaroundTimes.indexOf(turnaroundValue) || 0;

  const handlePortfolioChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length) {
      const newPortfolio = [...portfolio, ...files];
      setPortfolio(newPortfolio);
      setValue('portfolio', newPortfolio);
    }
  };

  const removePortfolioItem = (index: number) => {
    const newPortfolio = portfolio.filter((_, i) => i !== index);
    setPortfolio(newPortfolio);
    setValue('portfolio', newPortfolio);
  };

  const handleVoiceNote = () => setIsRecording(!isRecording);

  return (
    <div className="container py-8">
      <Card className="max-w-4xl mx-auto">
        <CardHeader>
          <CardTitle>Operations & Safety</CardTitle>
          <CardDescription>Help brands understand how you work.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-8">
          <Controller
            name="contactMethod"
            control={control}
            render={({ field }) => (
              <FormItem>
                <FormLabel>Best way to reach you</FormLabel>
                <FormControl>
                  <ChipToggleGroup type="multiple" options={contactMethods} value={field.value} onChange={field.onChange} />
                </FormControl>
              </FormItem>
            )}
          />

          <FormItem>
            <FormLabel>Typical delivery: <span className="font-bold text-primary">{turnaroundValue || '48h'}</span></FormLabel>
            <FormControl>
              <Slider
                min={0}
                max={turnaroundTimes.length - 1}
                step={1}
                value={[turnaroundIndex]}
                onValueChange={(value) => setValue('turnaround', turnaroundTimes[value[0]])}
              />
            </FormControl>
          </FormItem>

          <Controller
            name="equipment"
            control={control}
            render={({ field }) => (
              <FormItem>
                <FormLabel>Your gear</FormLabel>
                <FormControl>
                  <ChipToggleGroup type="multiple" options={equipment} value={field.value} onChange={field.onChange} />
                </FormControl>
              </FormItem>
            )}
          />

          <Controller
            name="hardNos"
            control={control}
            render={({ field }) => (
              <FormItem>
                <FormLabel>I won’t promote...</FormLabel>
                <FormControl>
                  <ChipToggleGroup type="multiple" options={hardNos} value={field.value} onChange={field.onChange} />
                </FormControl>
              </FormItem>
            )}
          />

          <FormField
            control={control}
            name="portfolio"
            render={() => (
              <FormItem>
                <FormLabel>Upload your best 3 pieces</FormLabel>
                <FormControl>
                  <div className="flex items-center justify-center w-full">
                    <label htmlFor="portfolio-file" className="flex flex-col items-center justify-center w-full h-32 border-2 border-border border-dashed rounded-lg cursor-pointer bg-muted hover:bg-muted/80">
                      <div className="flex flex-col items-center justify-center pt-5 pb-6">
                        <UploadCloud className="w-8 h-8 mb-4 text-muted-foreground" />
                        <p className="mb-2 text-sm text-muted-foreground"><span className="font-semibold">Click to upload</span> or drag and drop</p>
                      </div>
                      <Input id="portfolio-file" type="file" multiple className="hidden" onChange={handlePortfolioChange} accept="image/*,video/*" />
                    </label>
                  </div>
                </FormControl>
                {portfolio.length > 0 && (
                  <div className="grid grid-cols-3 gap-2 pt-4">
                    {portfolio.map((file, index) => (
                      <div key={index} className="relative aspect-video">
                        <Image src={URL.createObjectURL(file)} alt={`portfolio-${index}`} fill className="object-cover rounded-md" />
                        <Button type="button" variant="destructive" size="icon" className="absolute -top-2 -right-2 h-6 w-6 rounded-full" onClick={() => removePortfolioItem(index)}>
                          <X className="h-4 w-4" />
                        </Button>
                      </div>
                    ))}
                  </div>
                )}
                <FormMessage />
              </FormItem>
            )}
          />

          <FormItem>
            <FormLabel>"Pitch yourself in 20s"</FormLabel>
            <FormDescription>Record a short voice note to give brands a feel for your personality.</FormDescription>
            <div className="flex justify-center pt-4">
              <Button type="button" size="icon" className={`h-24 w-24 rounded-full ${isRecording ? 'bg-red-500 hover:bg-red-600' : 'bg-primary'}`} onClick={handleVoiceNote}>
                <Mic className="h-12 w-12" />
              </Button>
            </div>
            {isRecording && <p className="text-center text-red-500 font-medium mt-2">Recording...</p>}
          </FormItem>

        </CardContent>
      </Card>
    </div>
  );
}
