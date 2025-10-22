'use server';
/**
 * @fileOverview AI flow for scraping a YouTube channel. Tries the API first, then falls back to a scrape job.
 *
 * - scrapeYouTubeChannel - A function that fetches data for a given YouTube channel URL.
 * - ScrapeYouTubeChannelInput - The input type for the scrapeYouTubeChannel function.
 * - ScrapeYouTubeChannelOutput - The return type for the scrapeYouTubeChannel function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';
import { addDoc, collection, serverTimestamp, setDoc, doc } from 'firebase/firestore';
import { getServerSdks } from '@/firebase';
import fetch from 'node-fetch';

// Define input schema with the YouTube channel URL
const ScrapeYouTubeChannelInputSchema = z.object({
  channelUrl: z.string().url().describe('The URL of the YouTube channel to scrape.'),
  requestedBy: z.string().describe('The UID of the user requesting the scrape.'),
});
export type ScrapeYouTubeChannelInput = z.infer<typeof ScrapeYouTubeChannelInputSchema>;

// Define the output schema based on the YouTubeChannel entity
const ScrapeYouTubeChannelOutputSchema = z.object({
  jobId: z.string().optional(),
  channelId: z.string().optional(),
  basics: z.object({
    title: z.string(),
    description: z.string(),
    thumbnailUrl: z.string().url(),
  }).optional(),
  totals: z.object({
    subscriberCount: z.number(),
    viewCount: z.number(),
    videoCount: z.number(),
  }).optional(),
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

// This tool will queue a scrape job in Firestore.
const addScrapeJobToQueue = async (input: ScrapeYouTubeChannelInput) => {
    const { firestore } = getServerSdks();
    try {
        const jobsCollection = collection(firestore, 'scrapeJobs');
        const docRef = await addDoc(jobsCollection, {
            url: input.channelUrl,
            type: 'youtube-channel',
            status: 'queued',
            requestedBy: input.requestedBy,
        });
        return { jobId: docRef.id };
    } catch (error) {
        console.error('Error adding YouTube scrape job to queue:', error);
        if (error instanceof Error) {
            throw new Error(`Failed to add YouTube job to queue: ${error.message}`);
        }
        throw new Error('An unknown error occurred while queueing the YouTube scrape job.');
    }
};


const getYouTubeChannelData = ai.defineTool(
  {
    name: 'getYouTubeChannelData',
    description: 'Fetches data for a YouTube channel using the YouTube Data API. If the API fails, it queues a manual scrape job.',
    inputSchema: ScrapeYouTubeChannelInputSchema,
    outputSchema: ScrapeYouTubeChannelOutputSchema,
  },
  async (input) => {
    const apiKey = process.env.YOUTUBE_API_KEY;
    if (!apiKey) {
      console.warn("YouTube API key is not configured. Falling back to queue.");
      return await addScrapeJobToQueue(input);
    }
    
    const identifier = getChannelIdentifier(input.channelUrl);
    if (!identifier) {
      throw new Error('Invalid YouTube channel URL format.');
    }

    let channelId: string | null = null;
    
    try {
      // Step 1: Resolve the identifier to a channel ID
      if (identifier.type === 'id') {
          channelId = identifier.value;
      } else if (identifier.type === 'handle') {
          const searchUrl = `https://www.googleapis.com/youtube/v3/search?part=snippet&q=${identifier.value}&type=channel&key=${apiKey}`;
          const searchResponse = await fetch(searchUrl);
          if (!searchResponse.ok) throw new Error('YouTube API Search failed');
          const searchData = await searchResponse.json() as any;
          if (searchData.items && searchData.items.length > 0) {
              const exactMatch = searchData.items.find((item: any) => item.snippet?.customUrl === `@${identifier.value}`);
              channelId = exactMatch ? exactMatch.snippet.channelId : searchData.items[0].snippet.channelId;
          }
      } else if (identifier.type === 'username') {
          const userUrl = `https://www.googleapis.com/youtube/v3/channels?part=id&forUsername=${identifier.value}&key=${apiKey}`;
          const userResponse = await fetch(userUrl);
          if (!userResponse.ok) throw new Error('YouTube API request for username failed');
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
          // Check for permission denied error and fallback
          if (errorBody?.error?.code === 403) {
              console.warn("YouTube API permission denied. Falling back to scrape queue.");
              return await addScrapeJobToQueue(input);
          }
          throw new Error(`YouTube API channels.list request failed: ${errorBody.error?.message || response.statusText}`);
      }

      const data = await response.json() as any;

      if (!data.items || data.items.length === 0) {
        throw new Error('No channel data returned from YouTube API.');
      }

      const channel = data.items[0];
      const { snippet, statistics } = channel;

      if (!snippet || !statistics) {
          throw new Error('API response missing required snippet or statistics fields.');
      }

      const result = {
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
      
      const { firestore } = getServerSdks();
      const channelDocRef = doc(firestore, 'youtubeChannels', result.channelId);
      await setDoc(channelDocRef, {
          ...result,
          url: input.channelUrl,
          lastScrapedAt: serverTimestamp(),
      }, { merge: true });

      return result;

    } catch (error) {
        console.error("Error fetching from YouTube API, falling back to queue.", error);
        return await addScrapeJobToQueue(input);
    }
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
