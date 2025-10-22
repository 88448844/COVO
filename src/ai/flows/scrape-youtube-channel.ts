'use server';
/**
 * @fileOverview AI flow for scraping a YouTube channel using the YouTube Data API.
 *
 * - scrapeYouTubeChannel - A function that fetches data for a given YouTube channel URL.
 * - ScrapeYouTubeChannelInput - The input type for the scrapeYouTubeChannel function.
 * - ScrapeYouTubeChannelOutput - The return type for the scrapeYouTubeChannel function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';
import { addDoc, collection, serverTimestamp } from 'firebase/firestore';
import { initializeFirebase } from '@/firebase';
import fetch from 'node-fetch';

// Define input schema with the YouTube channel URL
const ScrapeYouTubeChannelInputSchema = z.object({
  channelUrl: z.string().url().describe('The URL of the YouTube channel to scrape.'),
  requestedBy: z.string().describe('The UID of the user requesting the scrape.'),
});
export type ScrapeYouTubeChannelInput = z.infer<typeof ScrapeYouTubeChannelInputSchema>;

// Define the output schema based on the YouTubeChannel entity
const ScrapeYouTubeChannelOutputSchema = z.object({
  channelId: z.string(),
  basics: z.object({
    title: z.string(),
    description: z.string(),
    thumbnailUrl: z.string().url(),
  }),
  totals: z.object({
    subscriberCount: z.number(),
    viewCount: z.number(),
    videoCount: z.number(),
  }),
});
export type ScrapeYouTubeChannelOutput = z.infer<typeof ScrapeYouTubeChannelOutputSchema>;


// Helper to extract channel ID or username from URL
const getChannelIdentifier = (url: string): string | null => {
    const patterns = [
        /(?:youtube\.com\/(?:c\/|channel\/|@))([a-zA-Z0-9_-]+)/,
        /(?:youtube\.com\/user\/)([a-zA-Z0-9_-]+)/,
    ];
    for (const pattern of patterns) {
        const match = url.match(pattern);
        if (match && match[1]) return match[1];
    }
    return null;
};


const getYouTubeChannelData = ai.defineTool(
  {
    name: 'getYouTubeChannelData',
    description: 'Fetches data for a YouTube channel using the YouTube Data API.',
    inputSchema: ScrapeYouTubeChannelInputSchema,
    outputSchema: ScrapeYouTubeChannelOutputSchema,
  },
  async (input) => {
    const apiKey = process.env.YOUTUBE_API_KEY;
    if (!apiKey) {
      throw new Error('YouTube API key is not configured.');
    }
    
    const identifier = getChannelIdentifier(input.channelUrl);
    if (!identifier) {
      throw new Error('Invalid YouTube channel URL. Could not extract channel identifier.');
    }

    // Determine if identifier is a channel ID or username
    let queryParams: string;
    if (identifier.startsWith('UC')) { // Channel IDs typically start with UC
        queryParams = `part=snippet,statistics&id=${identifier}&key=${apiKey}`;
    } else {
        queryParams = `part=snippet,statistics&forUsername=${identifier}&key=${apiKey}`;
    }

    const response = await fetch(`https://www.googleapis.com/youtube/v3/channels?${queryParams}`);
    
    if (!response.ok) {
        const errorBody = await response.json();
        throw new Error(`YouTube API request failed: ${errorBody.error?.message || response.statusText}`);
    }

    const data = await response.json() as any;

    if (!data.items || data.items.length === 0) {
      throw new Error('No channel data returned from YouTube API. The channel may not exist or the URL is incorrect.');
    }

    const channel = data.items[0];
    const { snippet, statistics } = channel;

    if (!snippet || !statistics) {
        throw new Error('API response missing required snippet or statistics fields.');
    }

    const result: ScrapeYouTubeChannelOutput = {
        channelId: channel.id,
        basics: {
            title: snippet.title,
            description: snippet.description,
            thumbnailUrl: snippet.thumbnails?.high?.url || snippet.thumbnails?.default?.url || '',
        },
        totals: {
            subscriberCount: parseInt(statistics.subscriberCount, 10),
            viewCount: parseInt(statistics.viewCount, 10),
            videoCount: parseInt(statistics.videoCount, 10),
        },
    };
    
    // Also save this data to Firestore
    const { firestore } = initializeFirebase();
    const channelRef = collection(firestore, 'youtubeChannels');
    await addDoc(channelRef, {
        ...result,
        url: input.channelUrl,
        lastScrapedAt: serverTimestamp(),
    });

    return result;
  }
);


const scrapeYouTubeChannelFlow = ai.defineFlow(
  {
    name: 'scrapeYouTubeChannelFlow',
    inputSchema: ScrapeYouTubeChannelInputSchema,
    outputSchema: ScrapeYouTubeChannelOutputSchema,
  },
  async (input) => {
    return await getYouTubeChannelData(input);
  }
);

export async function scrapeYouTubeChannel(input: ScrapeYouTubeChannelInput): Promise<ScrapeYouTubeChannelOutput> {
  return await scrapeYouTubeChannelFlow(input);
}
