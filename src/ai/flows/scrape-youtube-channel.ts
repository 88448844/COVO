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
import { addDoc, collection, serverTimestamp, setDoc, doc } from 'firebase/firestore';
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


// Helper to extract channel ID or username/handle from URL
const getChannelIdentifier = (url: string): { type: 'id' | 'username' | 'handle' | 'unknown', value: string } | null => {
    const patterns = {
        id: /(?:youtube\.com\/channel\/)([a-zA-Z0-9_-]{24})/,
        username: /(?:youtube\.com\/user\/)([a-zA-Z0-9_-]+)/,
        handle: /(?:youtube\.com\/@)([a-zA-Z0-9_.-]+)/,
    };

    for (const [type, pattern] of Object.entries(patterns)) {
        const match = url.match(pattern);
        if (match && match[1]) {
            return { type: type as 'id' | 'username' | 'handle', value: match[1] };
        }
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
      throw new Error('Invalid YouTube channel URL format.');
    }

    let channelId: string | null = null;

    // Step 1: Resolve the identifier to a channel ID
    if (identifier.type === 'id') {
        channelId = identifier.value;
    } else if (identifier.type === 'handle') {
        // Use search.list for handles
        const searchUrl = `https://www.googleapis.com/youtube/v3/search?part=snippet&q=${identifier.value}&type=channel&key=${apiKey}`;
        const searchResponse = await fetch(searchUrl);
        if (!searchResponse.ok) {
            const errorBody = await searchResponse.json();
            throw new Error(`YouTube API Search failed: ${errorBody.error?.message || searchResponse.statusText}`);
        }
        const searchData = await searchResponse.json() as any;
        if (searchData.items && searchData.items.length > 0) {
            // Find the exact handle match
            const exactMatch = searchData.items.find((item: any) => item.snippet?.customUrl === `@${identifier.value}`);
            channelId = exactMatch ? exactMatch.snippet.channelId : null;
            if (!channelId && searchData.items.length > 0) {
                // Fallback to the first result if no exact match found
                 channelId = searchData.items[0].snippet.channelId;
            }
        }
    } else if (identifier.type === 'username') {
         // Use channels.list for legacy usernames
        const userUrl = `https://www.googleapis.com/youtube/v3/channels?part=id&forUsername=${identifier.value}&key=${apiKey}`;
        const userResponse = await fetch(userUrl);
         if (!userResponse.ok) {
            const errorBody = await userResponse.json();
            throw new Error(`YouTube API request for username failed: ${errorBody.error?.message || userResponse.statusText}`);
        }
        const userData = await userResponse.json() as any;
        if (userData.items && userData.items.length > 0) {
            channelId = userData.items[0].id;
        }
    }

    if (!channelId) {
        throw new Error(`Could not resolve YouTube channel for: ${identifier.value}`);
    }
    
    // Step 2: Fetch channel details using the resolved channel ID
    const channelDetailsUrl = `https://www.googleapis.com/youtube/v3/channels?part=snippet,statistics&id=${channelId}&key=${apiKey}`;
    const response = await fetch(channelDetailsUrl);
    
    if (!response.ok) {
        const errorBody = await response.json();
        throw new Error(`YouTube API channels.list request failed: ${errorBody.error?.message || response.statusText}`);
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
            subscriberCount: parseInt(statistics.subscriberCount, 10) || 0,
            viewCount: parseInt(statistics.viewCount, 10) || 0,
            videoCount: parseInt(statistics.videoCount, 10) || 0,
        },
    };
    
    // Also save this data to Firestore
    const { firestore } = initializeFirebase();
    const channelDocRef = doc(firestore, 'youtubeChannels', result.channelId);
    await setDoc(channelDocRef, {
        ...result,
        url: input.channelUrl,
        lastScrapedAt: serverTimestamp(),
    }, { merge: true });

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
