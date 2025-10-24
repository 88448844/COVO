'use server';
/**
 * @fileOverview A server-side flow to fetch social media statistics from the Social Blade API.
 *
 * - getSocialStats - A function that fetches statistics for a given social media profile.
 * - GetSocialStatsInput - The input type for the getSocialStats function.
 * - GetSocialStatsOutput - The return type for the getSocialStats function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

export const GetSocialStatsInputSchema = z.object({
  platform: z.enum(['youtube', 'tiktok']),
  handle: z.string().describe('The handle or username of the user on the platform.'),
});
export type GetSocialStatsInput = z.infer<typeof GetSocialStatsInputSchema>;

export const GetSocialStatsOutputSchema = z.object({
  displayName: z.string().optional(),
  avatar: z.string().optional(),
  followers: z.number().optional(),
  uploads: z.number().optional(),
  following: z.number().optional(),
  likes: z.number().optional(),
  views: z.number().optional(),
  success: z.boolean(),
  message: z.string().optional(),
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
  async ({ platform, handle }) => {
    const clientId = process.env.SOCIALBLADE_CLIENT_ID;
    const token = process.env.SOCIALBLADE_TOKEN;

    if (!clientId || !token) {
      throw new Error('Social Blade API credentials are not configured.');
    }

    const BASE_URL = 'https://matrix.sbapis.com/b';
    const url = `${BASE_URL}/${platform}/statistics?query=${encodeURIComponent(handle)}`;

    try {
      const response = await fetch(url, {
        headers: {
          clientid: clientId,
          token: token,
        },
      });

      if (!response.ok) {
        const errorData = await response.json();
        return {
            success: false,
            message: `API Error: ${errorData?.status?.error || response.statusText}`,
        };
      }

      const jsonResponse = await response.json();
      
      if (jsonResponse?.status?.success === false) {
        return {
            success: false,
            message: jsonResponse?.status?.error || 'Failed to fetch stats from Social Blade.',
        }
      }

      const data = jsonResponse.data;
      
      if (platform === 'youtube') {
        return {
          success: true,
          displayName: data?.id?.display_name,
          avatar: data?.general?.branding?.avatar,
          followers: data?.statistics?.total?.subscribers,
          uploads: data?.statistics?.total?.uploads,
          views: data?.statistics?.total?.views,
        };
      } else if (platform === 'tiktok') {
        return {
          success: true,
          displayName: data?.id?.display_name,
          avatar: data?.general?.branding?.avatar,
          followers: data?.statistics?.total?.followers,
          following: data?.statistics?.total?.following,
          uploads: data?.statistics?.total?.uploads,
          likes: data?.statistics?.total?.likes,
        };
      }

      return {
        success: false,
        message: 'Invalid platform specified.',
      };

    } catch (error: any) {
      console.error('Error fetching social stats:', error);
      return {
        success: false,
        message: error.message || 'An unknown error occurred.',
      };
    }
  }
);
