import Image from 'next/image';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { UsersRound, TrendingUp } from 'lucide-react';

type Creator = {
  name: string;
  followers: string;
  relevance: string;
  image: {
    imageUrl: string;
    imageHint: string;
  };
};

interface CreatorRecommendationsProps {
  creators: Creator[];
}

export function CreatorRecommendations({ creators }: CreatorRecommendationsProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>AI Creator Recommendations</CardTitle>
        <CardDescription>
          Top creators suggested by our AI for your campaigns.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {creators.map((creator) => (
            <div key={creator.name} className="flex items-center gap-4">
              <Image
                src={creator.image?.imageUrl || ''}
                alt={creator.name}
                width={48}
                height={48}
                data-ai-hint={creator.image?.imageHint}
                className="rounded-full object-cover aspect-square"
              />
              <div className="flex-1">
                <p className="font-medium">{creator.name}</p>
                <div className="flex items-center gap-4 text-sm text-muted-foreground">
                  <div className="flex items-center gap-1">
                    <UsersRound className="h-3 w-3" />
                    <span>{creator.followers}</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <TrendingUp className="h-3 w-3 text-accent" />
                    <span className="text-accent font-medium">
                      {creator.relevance}
                    </span>
                  </div>
                </div>
              </div>
              <Button variant="outline" size="sm">
                View
              </Button>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
