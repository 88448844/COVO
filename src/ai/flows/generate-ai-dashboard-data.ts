'use server';
/**
 * @fileOverview AI-powered dashboard data generation.
 *
 * - generateAIDashboardData - A function that generates realistic data for the main dashboard.
 * - GenerateAIDashboardDataInput - The input type for the generateAIDashboardData function.
 * - GenerateAIDashboardDataOutput - The return type for the generateAIDashboardData function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

export const GenerateAIDashboardDataInputSchema = z.object({
  userId: z.string().describe('The ID of the user requesting the data.'),
});
export type GenerateAIDashboardDataInput = z.infer<
  typeof GenerateAIDashboardDataInputSchema
>;

const OverviewStatSchema = z.object({
  title: z.string(),
  value: z.string(),
  change: z.string(),
});

const PerformanceDataPointSchema = z.object({
  month: z.string(),
  engagement: z.number(),
  roi: z.number(),
});

const CreatorRecommendationSchema = z.object({
  name: z.string().describe('The name of the creator.'),
  followers: z.string().describe('The number of followers.'),
  relevance: z.string().describe('A relevance score, as a percentage.'),
  image: z.object({
    imageUrl: z.string().url(),
    imageHint: z.string(),
  }),
});

const RecentCampaignSchema = z.object({
  name: z.string().describe('The name of the campaign.'),
  creator: z.string().describe('The name of the creator for the campaign.'),
  status: z.enum(['Active', 'Completed', 'Draft']),
  date: z.string().describe('The date of the campaign in YYYY-MM-DD format.'),
  thumb: z.object({
    imageUrl: z.string().url(),
    imageHint: z.string(),
  }),
});

export const GenerateAIDashboardDataOutputSchema = z.object({
  overviewStats: z.array(OverviewStatSchema),
  performanceChart: z.array(PerformanceDataPointSchema),
  creatorRecommendations: z.array(CreatorRecommendationSchema),
  recentCampaigns: z.array(RecentCampaignSchema),
});
export type GenerateAIDashboardDataOutput = z.infer<
  typeof GenerateAIDashboardDataOutputSchema
>;

export async function generateAIDashboardData(
  input: GenerateAIDashboardDataInput
): Promise<GenerateAIDashboardDataOutput> {
  return generateAIDashboardDataFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateAIDashboardDataPrompt',
  input: {schema: GenerateAIDashboardDataInputSchema},
  output: {schema: GenerateAIDashboardDataOutputSchema},
  prompt: `You are an AI designed to generate realistic, plausible dashboard data for a marketing collaboration platform called Covo.

Generate data for a user with ID: {{{userId}}}

Instructions:
1.  **Overview Stats**: Create 4 realistic summary stats. Include 'Total Revenue' (in USD), 'Total Engagement' (e.g., likes, shares), 'Active Creators', and 'Active Campaigns'. Provide a value and a percentage change from the previous month.
2.  **Performance Chart**: Generate data for a 6-month performance chart. For each month, provide 'engagement' (a number between 50 and 500) and 'roi' (a number between 50 and 300). Use the last 6 months by name (e.g., "January", "February").
3.  **Creator Recommendations**: Generate 4 creator recommendations. For each, provide a realistic name, follower count (e.g., "1.2M", "850K"), a relevance score (e.g., "98%"), and a realistic Unsplash image URL with a 2-word hint. The hint should be something like 'man portrait' or 'woman fashion'.
4.  **Recent Campaigns**: Generate 4 recent campaigns. For each, provide a creative name, a creator name, a status ('Active', 'Completed', or 'Draft'), a recent date (within the last 3 months), and a realistic Unsplash image URL for the thumbnail with a 2-word hint (e.g., 'product cosmetic').

Ensure all data is varied and appears authentic.
`,
});

const generateAIDashboardDataFlow = ai.defineFlow(
  {
    name: 'generateAIDashboardDataFlow',
    inputSchema: GenerateAIDashboardDataInputSchema,
    outputSchema: GenerateAIDashboardDataOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
