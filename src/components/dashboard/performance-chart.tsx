'use client';

import { Bar, BarChart, Line, LineChart, XAxis, YAxis, Tooltip } from 'recharts';
import {
  ChartConfig,
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from '@/components/ui/chart';

const chartData = [
  { month: 'January', engagement: 186, roi: 80 },
  { month: 'February', engagement: 305, roi: 200 },
  { month: 'March', engagement: 237, roi: 120 },
  { month: 'April', engagement: 73, roi: 190 },
  { month: 'May', engagement: 209, roi: 130 },
  { month: 'June', engagement: 214, roi: 140 },
];

const chartConfig = {
  engagement: {
    label: 'Engagement',
    color: 'hsl(var(--primary))',
  },
  roi: {
    label: 'ROI',
    color: 'hsl(var(--accent))',
  },
} satisfies ChartConfig;

export function PerformanceChart() {
  return (
    <ChartContainer config={chartConfig} className="h-[250px] w-full">
      <LineChart
        accessibilityLayer
        data={chartData}
        margin={{
          left: 12,
          right: 12,
        }}
      >
        <XAxis
          dataKey="month"
          tickLine={false}
          axisLine={false}
          stroke="hsl(var(--muted-foreground))"
          fontSize={12}
          tickMargin={10}
        />
        <YAxis
          tickLine={false}
          axisLine={false}
          stroke="hsl(var(--muted-foreground))"
          fontSize={12}
          tickMargin={10}
        />
        <ChartTooltip cursor={false} content={<ChartTooltipContent />} />
        <Line
          dataKey="engagement"
          type="monotone"
          stroke="hsl(var(--primary))"
          strokeWidth={3}
          dot={false}
        />
        <Line
          dataKey="roi"
          type="monotone"
          stroke="hsl(var(--accent))"
          strokeWidth={3}
          dot={false}
        />
      </LineChart>
    </ChartContainer>
  );
}
