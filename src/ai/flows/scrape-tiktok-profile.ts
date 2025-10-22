'use server';
/**
 * @fileOverview AI flow for scraping TikTok profile data using Apify.
 *
 * - scrapeTikTokProfile - A function that fetches data for a given TikTok profile URL.
 * - ScrapeTikTokProfileInput - The input type for the scrapeTikTokProfile function.
 * - ScrapeTikTokProfileOutput - The return type for the scrapeTikTokProfile function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';
import fetch from 'node-fetch';

const ScrapeTikTokProfileInputSchema = z.object({
  profileUrl: z.string().url().describe('The URL of the TikTok profile to scrape.'),
});
export type ScrapeTikTokProfileInput = z.infer<typeof ScrapeTikTokProfileInputSchema>;

// This schema is based on the expected output from the Apify TikTok Scraper Actor
const ScrapeTikTokProfileOutputSchema = z.object({
  id: z.string().optional(),
  uniqueId: z.string().optional(),
  nickname: z.string().optional(),
  avatarThumb: z.string().url().optional(),
  signature: z.string().optional(),
  bioLink: z.string().url().optional(),
  privateAccount: z.boolean().optional(),
  verified: z.boolean().optional(),
  stats: z.object({
    followerCount: z.number().optional(),
    followingCount: z.number().optional(),
    heartCount: z.number().optional(),
    videoCount: z.number().optional(),
    diggCount: z.number().optional(),
  }).optional(),
}).describe('The scraped data from the TikTok profile.');
export type ScrapeTikTokProfileOutput = z.infer<typeof ScrapeTikTokProfileOutputSchema>;

const getTikTokProfileData = ai.defineTool(
  {
    name: 'getTikTokProfileData',
    description: 'Fetches data from a TikTok profile using the Apify API.',
    inputSchema: ScrapeTikTokProfileInputSchema,
    outputSchema: z.array(ScrapeTikTokProfileOutputSchema),
  },
  async (input) => {
    const APIFY_TOKEN = process.env.APIFY_API_TOKEN;
    if (!APIFY_TOKEN) {
      throw new Error('APIFY_API_TOKEN environment variable is not set.');
    }

    const API_URL = `https://api.apify.com/v2/acts/clockworks~tiktok-profile-scraper/run-sync-get-dataset-items?token=${APIFY_TOKEN}`;

    try {
      const response = await fetch(API_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          profiles: [input.profileUrl],
        }),
      });

      if (!response.ok) {
        const errorBody = await response.text();
        throw new Error(`Apify API request failed with status ${response.status}: ${errorBody}`);
      }
      
      const data = await response.json();
      // Apify returns an array. If it's empty, or the first item is empty, it means no profile was found.
      if (!Array.isArray(data) || data.length === 0 || !data[0].uniqueId) {
        throw new Error('No profile data returned from Apify. The URL might be invalid or the profile private.');
      }
      return data as z.infer<typeof ScrapeTikTokProfileOutputSchema>[];

    } catch (error) {
      console.error('Error calling Apify API:', error);
      throw new Error(`Failed to fetch data from Apify TikTok scraper. ${error instanceof Error ? error.message : 'An unknown error occurred'}`);
    }
  }
);


const scrapeTikTokProfileFlow = ai.defineFlow(
  {
    name: 'scrapeTikTokProfileFlow',
    inputSchema: ScrapeTikTokProfileInputSchema,
    outputSchema: ScrapeTikTokProfileOutputSchema,
  },
  async (input) => {
    const profileData = await getTikTokProfileData(input);
    
    // The tool now ensures there's at least one item, so this check is safer.
    return profileData[0];
  }
);


export async function scrapeTikTokProfile(input: ScrapeTikTokProfileInput): Promise<ScrapeTikTokProfileOutput> {
  return await scrapeTikTokProfileFlow(input);
}
