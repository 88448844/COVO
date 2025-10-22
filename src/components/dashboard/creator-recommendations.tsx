import Image from 'next/image';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { UsersRound, TrendingUp } from 'lucide-react';

const creators = [
  {
    name: 'Elena Vibes',
    followers: '1.2M',
    relevance: '98%',
    image: PlaceHolderImages.find((img) => img.id === 'creator-1'),
  },
  {
    name: 'Marco Tech',
    followers: '850K',
    relevance: '95%',
    image: PlaceHolderImages.find((img) => img.id === 'creator-2'),
  },
  {
    name: 'Aisha Creative',
    followers: '450K',
    relevance: '92%',
    image: PlaceHolderImages.find((img) => img.id === 'creator-3'),
  },
  {
    name: 'Jordan Fits',
    followers: '2.5M',
    relevance: '88%',
    image: PlaceHolderImages.find((img) => img.id === 'creator-4'),
  },
];

export function CreatorRecommendations() {
  return (
    <Card className="glass-card">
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
                className="rounded-full object-cover"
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
