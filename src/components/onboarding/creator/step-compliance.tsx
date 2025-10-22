
'use client';

import { useFormContext, Controller, FormField } from 'react-hook-form';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { FormItem, FormLabel, FormControl, FormMessage, FormDescription } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { UploadCloud, Check } from 'lucide-react';
import { Switch } from '@/components/ui/switch';
import { useState } from 'react';
import { cn } from '@/lib/utils';

export default function StepCompliance() {
  const { control, setValue, watch } = useFormContext();
  const [verificationFile, setVerificationFile] = useState<File | null>(null);
  const dataConsent = watch('dataConsent');

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setVerificationFile(file);
      setValue('verificationId', file);
    }
  };

  const handleConsentClick = () => {
    setValue('dataConsent', !dataConsent);
  };

  return (
    <div className="container py-8">
      <Card className="max-w-4xl mx-auto">
        <CardHeader>
          <CardTitle>Compliance & Identity</CardTitle>
          <CardDescription>A few final details to get you ready for collaborations.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-8">
          <FormField
            control={control}
            name="verificationId"
            render={() => (
              <FormItem>
                <FormLabel>Govt ID / Business Reg (optional)</FormLabel>
                <FormDescription>Speeds up payments and unlocks collabs with certain brands.</FormDescription>
                <FormControl>
                  <div className="flex items-center justify-center w-full">
                    <label htmlFor="verification-file" className="flex flex-col items-center justify-center w-full h-32 border-2 border-border border-dashed rounded-lg cursor-pointer bg-muted hover:bg-muted/80">
                      <div className="flex flex-col items-center justify-center pt-5 pb-6">
                        <UploadCloud className="w-8 h-8 mb-4 text-muted-foreground" />
                        <p className="mb-2 text-sm text-muted-foreground"><span className="font-semibold">Click to upload</span> or drag and drop</p>
                        <p className="text-xs text-muted-foreground">PDF, JPG, PNG</p>
                      </div>
                      <Input id="verification-file" type="file" className="hidden" onChange={handleFileChange} />
                    </label>
                  </div>
                </FormControl>
                {verificationFile && <p className="text-sm text-muted-foreground pt-2">File selected: {verificationFile.name}</p>}
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={control}
            name="autoDisclose"
            render={({ field }) => (
              <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
                <div className="space-y-0.5">
                  <FormLabel className="text-base">Auto-insert #ad</FormLabel>
                  <FormDescription>We can help you automatically add disclosure hashtags where needed.</FormDescription>
                </div>
                <FormControl>
                  <Switch checked={field.value} onCheckedChange={field.onChange} />
                </FormControl>
              </FormItem>
            )}
          />

          <FormItem>
            <FormLabel>Data & Safety Consent</FormLabel>
            <Button
              variant="outline"
              type="button"
              onClick={handleConsentClick}
              className={cn(
                "w-full justify-start text-left h-auto p-4 flex items-start gap-4",
                dataConsent && "border-primary ring-2 ring-primary"
              )}
            >
              <div className="w-6 h-6 mt-1 flex-shrink-0">
                {dataConsent && <Check className="h-6 w-6 text-primary" />}
              </div>
              <div className="flex-1">
                <p className="font-semibold">I allow Covo's AI to analyze my public social data for brand profile matching and brand-safety scanning.</p>
                <p className="text-sm text-muted-foreground mt-1">This helps us find the most relevant brand deals for you. We never share your private data.</p>
              </div>
            </Button>
          </FormItem>

        </CardContent>
      </Card>
    </div>
  );
}
