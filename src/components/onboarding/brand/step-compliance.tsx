'use client';

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';

export default function StepCompliance() {
  return (
    <div className="container py-8">
      <Card className="max-w-4xl mx-auto">
        <CardHeader>
          <CardTitle>Compliance & Approvals</CardTitle>
          <CardDescription>Set your rules of engagement.</CardDescription>
        </CardHeader>
        <CardContent>
          <p>Compliance & Approvals placeholder content.</p>
        </CardContent>
      </Card>
    </div>
  );
}
