import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Activity, DollarSign, Heart, UsersRound, LucideProps } from 'lucide-react';
import { ForwardRefExoticComponent, RefAttributes } from 'react';

type Stat = {
  title: string;
  value: string;
  change: string;
  iconName?: string;
}

const iconMap: { [key: string]: ForwardRefExoticComponent<Omit<LucideProps, "ref"> & RefAttributes<SVGSVGElement>> } = {
  DollarSign,
  Heart,
  UsersRound,
  Activity,
};

interface OverviewStatsProps {
  stats: Stat[];
}


export function OverviewStats({ stats }: OverviewStatsProps) {
  // A simple heuristic to map titles to icons if not provided
  const getIconForTitle = (title: string) => {
    if (title.toLowerCase().includes('revenue')) return DollarSign;
    if (title.toLowerCase().includes('engagement')) return Heart;
    if (title.toLowerCase().includes('creators')) return UsersRound;
    if (title.toLowerCase().includes('campaigns')) return Activity;
    return Activity; // default icon
  }
  
  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {stats.map((stat) => {
        const Icon = stat.iconName && stat.iconName in iconMap 
          ? iconMap[stat.iconName]
          : getIconForTitle(stat.title);
        return (
          <Card key={stat.title}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">{stat.title}</CardTitle>
              <Icon className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stat.value}</div>
              <p className="text-xs text-muted-foreground">{stat.change}</p>
            </CardContent>
          </Card>
        )
      })}
    </div>
  );
}
