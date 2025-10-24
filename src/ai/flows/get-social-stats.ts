
'use server';
/**
 * @fileOverview A Genkit flow to fetch statistics for a social media profile using the Social Blade API.
 *
 * - getSocialStats - A function that fetches data from the Social Blade API.
 * - GetSocialStatsInput - The input type for the getSocialStats function.
 * - GetSocialStatsOutput - The return type for the getSocialStats function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';
import SocialBlade, { TikTokUser, YouTubeUser } from 'socialblade';

const GetSocialStatsInputSchema = z.object({
  platform: z.enum(['youtube', 'tiktok']).describe('The social media platform.'),
  query: z.string().describe('The username, handle, or ID of the profile to look up.'),
});
export type GetSocialStatsInput = z.infer<typeof GetSocialStatsInputSchema>;

const GetSocialStatsOutputSchema = z.object({
  displayName: z.string().describe('The display name of the user.'),
  avatar: z.string().url().describe('URL of the user\'s avatar.'),
  followers: z.number().describe('The total number of followers or subscribers.'),
  uploads: z.number().describe('The total number of uploads.'),
});
export type GetSocialStatsOutput = z.infer<typeof GetSocialStatsOutputSchema>;

export async function getSocialStats(input: GetSocialStatsInput): Promise<GetSocialStatsOutput> {
  return getSocialStatsFlow(input);
}

const getSocialStatsFlow = ai.defineFlow(
  {
    name: 'getSocialStatsFlow',
    inputSchema: GetSocialStatsInputSchema,
    outputSchema: GetSocialStatsOutputSchema,
  },
  async ({ platform, query }) => {
    const clientId = process.env.SOCIALBLADE_CLIENT_ID;
    const token = process.env.SOCIALBLADE_TOKEN;

    if (!clientId || !token) {
      throw new Error('Social Blade API credentials are not configured in environment variables.');
    }

    const client: SocialBlade = new SocialBlade(clientId, token);

    let result: TikTokUser | YouTubeUser;

    try {
      if (platform === 'tiktok') {
        result = await client.tiktok.user(query);
      } else if (platform === 'youtube') {
        result = await client.youtube.user(query);
      } else {
        throw new Error(`Unsupported platform: ${platform}`);
      }

      if (!result?.data) {
        throw new Error(`User not found on ${platform} or API error.`);
      }

      const stats = result.data.statistics?.total;
      if (!stats) {
        throw new Error('Could not retrieve statistics for this user.');
      }

      // Normalize the output
      return {
        displayName: result.data.id?.display_name ?? 'N/A',
        avatar: result.data.general?.branding?.avatar ?? '',
        followers: stats.subscribers ?? stats.followers ?? 0,
        uploads: stats.uploads ?? 0,
      };

    } catch (error) {
      console.error(`Social Blade API error for ${platform} user ${query}:`, error);
      // Check if the error object has a message property
      const message = error instanceof Error ? error.message : 'An unknown error occurred with the Social Blade API.';
      throw new Error(message);
    }
  }
);
