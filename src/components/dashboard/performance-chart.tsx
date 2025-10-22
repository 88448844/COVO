'use client';

import { Line, LineChart, XAxis, YAxis } from 'recharts';
import {
  ChartConfig,
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from '@/components/ui/chart';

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

interface PerformanceChartProps {
  chartData: {
    month: string;
    engagement: number;
    roi: number;
  }[];
}

export function PerformanceChart({ chartData }: PerformanceChartProps) {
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
