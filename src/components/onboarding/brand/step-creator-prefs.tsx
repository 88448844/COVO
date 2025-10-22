'use client';

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';

export default function StepCreatorPrefs() {
  return (
    <div className="container py-8">
      <Card className="max-w-4xl mx-auto">
        <CardHeader>
          <CardTitle>Creator Preferences</CardTitle>
          <CardDescription>Tell us who you want to work with.</CardDescription>
        </CardHeader>
        <CardContent>
          <p>Creator Preferences placeholder content.</p>
        </CardContent>
      </Card>
    </div>
  );
}
