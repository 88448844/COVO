'use server';
/**
 * @fileOverview AI flow for queuing a TikTok profile for scraping.
 *
 * - scrapeTikTokProfile - A function that adds a scrape job to the Firestore queue.
 * - ScrapeTikTokProfileInput - The input type for the scrapeTikTokProfile function.
 * - ScrapeTikTokProfileOutput - The return type for the scrapeTikTokProfile function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';
import { addDoc, collection, serverTimestamp } from 'firebase/firestore';
import { getServerSdks } from '@/firebase';

const ScrapeTikTokProfileInputSchema = z.object({
  profileUrl: z.string().url().describe('The URL of the TikTok profile to scrape.'),
  requestedBy: z.string().describe('The UID of the user requesting the scrape.'),
});
export type ScrapeTikTokProfileInput = z.infer<typeof ScrapeTikTokProfileInputSchema>;

// The output is now the ID of the job that was created.
const ScrapeTikTokProfileOutputSchema = z.object({
  jobId: z.string(),
});
export type ScrapeTikTokProfileOutput = z.infer<typeof ScrapeTikTokProfileOutputSchema>;

// This tool adds a job to the Firestore queue.
// The actual scraping is handled by a backend Cloud Function.
const addScrapeJobToQueue = ai.defineTool(
  {
    name: 'addScrapeJobToQueue',
    description: 'Adds a TikTok profile scrape job to the Firestore queue.',
    inputSchema: ScrapeTikTokProfileInputSchema,
    outputSchema: ScrapeTikTokProfileOutputSchema,
  },
  async (input) => {
    // Use the server-safe SDK getter
    const { firestore } = getServerSdks();
    
    try {
      const handleMatch = /@([a-zA-Z0-9_.-]+)/.exec(input.profileUrl);
      const handle = handleMatch ? handleMatch[1] : null;

      if (!handle) {
        throw new Error('Could not extract handle from TikTok URL.');
      }
      
      const jobsCollection = collection(firestore, 'scrapeJobs');
      const docRef = await addDoc(jobsCollection, {
        url: input.profileUrl,
        handle: handle,
        type: 'tiktok-profile',
        status: 'queued',
        requestedBy: input.requestedBy,
        createdAt: serverTimestamp(),
      });
      return { jobId: docRef.id };
    } catch (error) {
      console.error('Error adding scrape job to queue:', error);
      if (error instanceof Error) {
        throw new Error(`Failed to add job to queue: ${error.message}`);
      }
      throw new Error('An unknown error occurred while queueing the scrape job.');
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
    // The flow now simply calls the tool to queue the job.
    return await addScrapeJobToQueue(input);
  }
);


export async function scrapeTikTokProfile(input: ScrapeTikTokProfileInput): Promise<ScrapeTikTokProfileOutput> {
  return await scrapeTikTokProfileFlow(input);
}
