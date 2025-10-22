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

const socialPlatforms = [
  { name: 'Instagram', field: 'instagram' },
  { name: 'TikTok', field: 'tiktok' },
  { name: 'YouTube', field: 'youtube' },
  { name: 'X', field: 'x' },
  { name: 'Facebook', field: 'facebook' },
  { name: 'LinkedIn', field: 'linkedin' },
];

const topSkusOptions = [
  {label: "Bestseller Tee", value: "sku_tee"},
  {label: "Signature Mug", value: "sku_mug"},
  {label: "Glow Serum", value: "sku_serum"},
  {label: "Pro Camera", value: "sku_camera"},
  {label: "Energy Drink", value: "sku_drink"},
]

export default function StepAssets() {
  const { control, setValue } = useFormContext();
  const [creatives, setCreatives] = useState<File[]>([]);
  const [isRecording, setIsRecording] = useState(false);

  const handleCreativeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length) {
      const newCreatives = [...creatives, ...files];
      setCreatives(newCreatives);
      setValue('creatives', newCreatives);
    }
  };

  const removeCreative = (index: number) => {
    const newCreatives = creatives.filter((_, i) => i !== index);
    setCreatives(newCreatives);
    setValue('creatives', newCreatives);
  };
  
  const handleVoiceNote = () => {
    // Placeholder for voice recording logic
    setIsRecording(!isRecording);
  };

  return (
    <div className="container py-8">
      <Card className="max-w-4xl mx-auto">
        <CardHeader>
          <CardTitle>Proof & Assets</CardTitle>
          <CardDescription>Help our AI learn your look and feel.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-8">
          
          <FormItem>
            <FormLabel>Connect Socials</FormLabel>
            <div className="space-y-4">
              {socialPlatforms.map(p => (
                <FormField
                  key={p.field}
                  control={control}
                  name={`socials.${p.field}`}
                  render={({ field }) => (
                    <FormItem className='flex items-center gap-4'>
                      <FormLabel className='w-24'>{p.name}</FormLabel>
                      <FormControl>
                        <Input placeholder={`@${p.name.toLowerCase()}_handle`} {...field} />
                      </FormControl>
                    </FormItem>
                  )}
                />
              ))}
            </div>
          </FormItem>

          <FormField
            control={control}
            name="creatives"
            render={() => (
              <FormItem>
                <FormLabel>Upload Best Creatives</FormLabel>
                <FormDescription>Logos, product shots, past ads, moodboard.</FormDescription>
                <FormControl>
                  <div className="flex items-center justify-center w-full">
                      <label htmlFor="creatives-file" className="flex flex-col items-center justify-center w-full h-32 border-2 border-border border-dashed rounded-lg cursor-pointer bg-muted hover:bg-muted/80">
                          <div className="flex flex-col items-center justify-center pt-5 pb-6">
                              <UploadCloud className="w-8 h-8 mb-4 text-muted-foreground" />
                              <p className="mb-2 text-sm text-muted-foreground"><span className="font-semibold">Click to upload</span> or drag and drop</p>
                          </div>
                          <Input id="creatives-file" type="file" multiple className="hidden" onChange={handleCreativeChange} accept="image/*,video/*" />
                      </label>
                  </div> 
                </FormControl>
                {creatives.length > 0 && (
                  <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-2 pt-4">
                    {creatives.map((file, index) => (
                      <div key={index} className="relative aspect-square">
                        <Image src={URL.createObjectURL(file)} alt={`creative-${index}`} fill className="object-cover rounded-md" />
                        <Button
                          type="button"
                          variant="destructive"
                          size="icon"
                          className="absolute -top-2 -right-2 h-6 w-6 rounded-full"
                          onClick={() => removeCreative(index)}
                        >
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

          <Controller
            name="topSkus"
            control={control}
            render={({ field }) => (
              <FormItem>
                <FormLabel>Top SKUs</FormLabel>
                <FormDescription>Select 3-5 of your top products (auto-filled from Shopify).</FormDescription>
                <FormControl>
                  <ChipToggleGroup type="multiple" options={topSkusOptions} value={field.value} onChange={field.onChange} />
                </FormControl>
              </FormItem>
            )}
          />

          <FormItem>
            <FormLabel>"How should your brand feel?"</FormLabel>
            <FormDescription>Record a 15-30 second voice note to give creators a feel for your brand's vibe.</FormDescription>
            <div className='flex justify-center pt-4'>
                <Button 
                    type='button' 
                    size="icon" 
                    className={`h-24 w-24 rounded-full ${isRecording ? 'bg-red-500 hover:bg-red-600' : 'bg-primary'}`}
                    onClick={handleVoiceNote}
                >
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
