'use server';
/**
 * @fileOverview AI flow for queuing a YouTube channel for scraping.
 *
 * This flow adds a job to the Firestore 'scrapeJobs' collection. A separate
 * backend process (e.g., a Cloud Function) is expected to listen for new jobs,
 * perform the web scrape and AI-based parsing, and then write the results back to Firestore.
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';
import { addDoc, collection, serverTimestamp } from 'firebase/firestore';
import { getServerSdks } from '@/firebase';

const ScrapeYouTubeChannelAIInputSchema = z.object({
  channelUrl: z.string().url().describe('The URL of the YouTube channel to scrape.'),
  requestedBy: z.string().describe('The UID of the user requesting the scrape.'),
  handle: z.string().describe("The channel's @handle or unique identifier derived from the URL."),
});
export type ScrapeYouTubeChannelAIInput = z.infer<typeof ScrapeYouTubeChannelAIInputSchema>;

const ScrapeYouTubeChannelAIOutputSchema = z.object({
  jobId: z.string(),
});
export type ScrapeYouTubeChannelAIOutput = z.infer<typeof ScrapeYouTubeChannelAIOutputSchema>;

// This tool adds a job to the Firestore queue.
// The actual scraping and AI parsing is handled by a backend process.
const addYouTubeScrapeJobToQueue = ai.defineTool(
  {
    name: 'addYouTubeScrapeJobToQueue',
    description: 'Adds a YouTube channel scrape job to the Firestore queue.',
    inputSchema: ScrapeYouTubeChannelAIInputSchema,
    outputSchema: ScrapeYouTubeChannelAIOutputSchema,
  },
  async (input) => {
    const { firestore } = getServerSdks();
    
    try {
      const jobsCollection = collection(firestore, 'scrapeJobs');
      const docRef = await addDoc(jobsCollection, {
        url: input.channelUrl,
        handle: input.handle,
        type: 'youtube-channel', // Specifies the job type for the backend
        status: 'queued',
        requestedBy: input.requestedBy,
        createdAt: serverTimestamp(),
      });
      return { jobId: docRef.id };
    } catch (error) {
      console.error('Error adding YouTube scrape job to queue:', error);
      if (error instanceof Error) {
        throw new Error(`Failed to add job to queue: ${error.message}`);
      }
      throw new Error('An unknown error occurred while queueing the YouTube scrape job.');
    }
  }
);


const scrapeYouTubeChannelFlow = ai.defineFlow(
  {
    name: 'scrapeYouTubeChannelFlow',
    inputSchema: ScrapeYouTubeChannelAIInputSchema,
    outputSchema: ScrapeYouTubeChannelAIOutputSchema,
  },
  async (input) => {
    // The flow now simply calls the tool to queue the job.
    return await addYouTubeScrapeJobToQueue(input);
  }
);


export async function scrapeYouTubeChannelWithAI(input: ScrapeYouTubeChannelAIInput): Promise<ScrapeYouTubeChannelAIOutput> {
  return await scrapeYouTubeChannelFlow(input);
}
