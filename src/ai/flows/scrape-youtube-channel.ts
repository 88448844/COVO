'use server';
/**
 * @fileOverview AI flow for queueing a YouTube channel for scraping.
 *
 * - scrapeYouTubeChannel - A function that adds a scrape job to the Firestore queue.
 * - ScrapeYouTubeChannelInput - The input type for the scrapeYouTubeChannel function.
 * - ScrapeYouTubeChannelOutput - The return type for the scrapeYouTubeChannel function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';
import { addDoc, collection, serverTimestamp } from 'firebase/firestore';
import { getServerSdks } from '@/firebase';

// Define input schema with the YouTube channel URL
const ScrapeYouTubeChannelInputSchema = z.object({
  channelUrl: z.string().url().describe('The URL of the YouTube channel to scrape.'),
  requestedBy: z.string().describe('The UID of the user requesting the scrape.'),
});
export type ScrapeYouTubeChannelInput = z.infer<typeof ScrapeYouTubeChannelInputSchema>;

// The output is now the ID of the job that was created.
const ScrapeYouTubeChannelOutputSchema = z.object({
  jobId: z.string(),
});
export type ScrapeYouTubeChannelOutput = z.infer<typeof ScrapeYouTubeChannelOutputSchema>;

// This tool will queue a scrape job in Firestore.
const addScrapeJobToQueue = ai.defineTool(
  {
    name: 'addYouTubeScrapeJobToQueue',
    description: 'Adds a YouTube channel scrape job to the Firestore queue.',
    inputSchema: ScrapeYouTubeChannelInputSchema,
    outputSchema: ScrapeYouTubeChannelOutputSchema,
  },
  async (input) => {
    const { firestore } = getServerSdks();
    try {
      const handleMatch = /@([a-zA-Z0-9_.-]+)/.exec(input.channelUrl);
      const handle = handleMatch ? handleMatch[1] : null;

      if (!handle) {
        throw new Error('Could not extract handle from YouTube URL.');
      }

      const jobsCollection = collection(firestore, 'scrapeJobs');
      const docRef = await addDoc(jobsCollection, {
        url: input.channelUrl,
        handle: handle,
        type: 'youtube-channel',
        status: 'queued',
        requestedBy: input.requestedBy,
        createdAt: serverTimestamp(),
      });
      return { jobId: docRef.id };
    } catch (error) {
      console.error('Error adding YouTube scrape job to queue:', error);
      if (error instanceof Error) {
        throw new Error(`Failed to add YouTube job to queue: ${error.message}`);
      }
      throw new Error('An unknown error occurred while queueing the YouTube scrape job.');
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
    // The flow now simply calls the tool to queue the job.
    return await addScrapeJobToQueue(input);
  }
);

export async function scrapeYouTubeChannel(input: ScrapeYouTubeChannelInput): Promise<ScrapeYouTubeChannelOutput> {
  return await scrapeYouTubeChannelFlow(input);
}
