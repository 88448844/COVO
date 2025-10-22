import Image from 'next/image';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { PlaceHolderImages } from '@/lib/placeholder-images';

const campaigns = [
  {
    name: 'Summer Glow Fest',
    creator: 'Elena Vibes',
    status: 'Active',
    date: '2023-06-23',
    thumb: PlaceHolderImages.find((img) => img.id === 'campaign-1-thumb'),
  },
  {
    name: 'Urban Explorer Gear',
    creator: 'Marco Tech',
    status: 'Completed',
    date: '2023-05-15',
    thumb: PlaceHolderImages.find((img) => img.id === 'campaign-2-thumb'),
  },
  {
    name: 'Creative Canvas Launch',
    creator: 'Aisha Creative',
    status: 'Active',
    date: '2023-07-01',
    thumb: {
      imageUrl: 'https://picsum.photos/seed/campaign-3/48/36',
      imageHint: 'art supplies',
    },
  },
    {
    name: 'Athleisure Wear Drop',
    creator: 'Jordan Fits',
    status: 'Draft',
    date: '2023-07-10',
    thumb: {
      imageUrl: 'https://picsum.photos/seed/campaign-4/48/36',
      imageHint: 'sports clothing',
    },
  },
];

export function RecentCampaigns() {
  return (
    <Card className="glass-card">
      <CardHeader>
        <CardTitle>Recent Campaigns</CardTitle>
        <CardDescription>
          An overview of your recent and active campaigns.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Campaign</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="hidden md:table-cell">Creator</TableHead>
              <TableHead className="text-right">Date</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {campaigns.map((campaign) => (
              <TableRow key={campaign.name}>
                <TableCell>
                  <div className="flex items-center gap-3">
                    <Image
                      src={campaign.thumb?.imageUrl || ''}
                      alt={campaign.name}
                      width={48}
                      height={36}
                      data-ai-hint={campaign.thumb?.imageHint}
                      className="rounded-md object-cover"
                    />
                    <div className="font-medium">{campaign.name}</div>
                  </div>
                </TableCell>
                <TableCell>
                  <Badge
                    variant={
                      campaign.status === 'Active'
                        ? 'default'
                        : campaign.status === 'Completed'
                        ? 'secondary'
                        : 'outline'
                    }
                    className={campaign.status === 'Active' ? 'bg-green-600/80 text-white' : ''}
                  >
                    {campaign.status}
                  </Badge>
                </TableCell>
                <TableCell className="hidden md:table-cell">
                  {campaign.creator}
                </TableCell>
                <TableCell className="text-right">{campaign.date}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
