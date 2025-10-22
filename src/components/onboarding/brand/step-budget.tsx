'use client';

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';

export default function StepBudget() {
  return (
    <div className="container py-8">
      <Card className="max-w-4xl mx-auto">
        <CardHeader>
          <CardTitle>Budget & Incentives</CardTitle>
          <CardDescription>Let's talk numbers.</CardDescription>
        </CardHeader>
        <CardContent>
          <p>Budget & Incentives placeholder content.</p>
        </CardContent>
      </Card>
    </div>
  );
}
