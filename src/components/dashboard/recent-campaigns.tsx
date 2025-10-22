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

type Campaign = {
  name: string;
  creator: string;
  status: 'Active' | 'Completed' | 'Draft';
  date: string;
  thumb: {
    imageUrl: string;
    imageHint: string;
  };
};

interface RecentCampaignsProps {
  campaigns: Campaign[];
}

export function RecentCampaigns({ campaigns }: RecentCampaignsProps) {
  return (
    <Card>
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
