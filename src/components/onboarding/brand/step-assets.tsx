'use client';

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';

export default function StepAssets() {
  return (
    <div className="container py-8">
      <Card className="max-w-4xl mx-auto">
        <CardHeader>
          <CardTitle>Proof & Assets</CardTitle>
          <CardDescription>Help our AI learn your look and feel.</CardDescription>
        </CardHeader>
        <CardContent>
          <p>Proof & Assets placeholder content.</p>
        </CardContent>
      </Card>
    </div>
  );
}
