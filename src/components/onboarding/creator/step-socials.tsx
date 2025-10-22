
'use client';

import { useFormContext } from 'react-hook-form';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Check, Link } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useState } from 'react';

const socialPlatforms = [
  'TikTok', 'Instagram', 'YouTube', 'X', 'Facebook', 'Twitch', 'Pinterest', 'LinkedIn'
];

export default function StepSocials() {
  const { setValue, getValues } = useFormContext();
  const [connectedPlatforms, setConnectedPlatforms] = useState<string[]>(
    (getValues('socials') || []).map((s: { platform: string }) => s.platform)
  );

  const handleConnect = (platformName: string) => {
    // In a real app, this would trigger OAuth
    const currentSocials: { platform: string, handle: string }[] = getValues('socials') || [];
    const isConnected = currentSocials.some(s => s.platform === platformName);
    
    let newSocials;
    if (isConnected) {
      newSocials = currentSocials.filter(s => s.platform !== platformName);
    } else {
      newSocials = [...currentSocials, { platform: platformName, handle: `@${platformName.toLowerCase()}_user` }];
    }

    setValue('socials', newSocials);
    setConnectedPlatforms(newSocials.map(s => s.platform));
    console.log(`Connecting ${platformName}...`);
  };

  return (
    <div className="container py-8">
      <Card className="max-w-4xl mx-auto">
        <CardHeader>
          <CardTitle>Social Links</CardTitle>
          <CardDescription>Tap to connect your accounts. We’ll pull your stats automatically.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {socialPlatforms.map((platform) => {
              const isConnected = connectedPlatforms.includes(platform);
              return (
                <Button
                  key={platform}
                  variant="outline"
                  className={cn(
                    "h-24 flex-col gap-2 justify-center text-center",
                    isConnected && "border-primary ring-2 ring-primary"
                  )}
                  onClick={() => handleConnect(platform)}
                  type="button"
                >
                  {isConnected && <Check className="absolute top-2 right-2 h-5 w-5 text-primary" />}
                  <span className="text-lg font-semibold">{platform}</span>
                </Button>
              );
            })}
          </div>
          <div className="text-center">
            <Button variant="link">
                <Link className="mr-2 h-4 w-4" />
                Scan profile URL from clipboard
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
