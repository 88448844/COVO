'use server';
/**
 * @fileOverview AI flow for scraping a YouTube channel using an LLM to parse HTML.
 *
 * This flow is designed to be a fallback when the YouTube Data API is not available.
 * It fetches the raw HTML of a channel page and uses a Genkit prompt to extract
 * key statistics like subscriber count, total views, and video count.
 * The extracted data is then saved to Firestore.
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';

const ScrapeYouTubeChannelAIInputSchema = z.object({
  channelUrl: z.string().url().describe('The URL of the YouTube channel to scrape.'),
});
export type ScrapeYouTubeChannelAIInput = z.infer<typeof ScrapeYouTubeChannelAIInputSchema>;

const YouTubeChannelAISchema = z.object({
  title: z.string().describe("The title or name of the YouTube channel."),
  subscriberCount: z.number().describe("The total number of subscribers."),
  videoCount: z.number().describe("The total number of videos on the channel."),
  viewCount: z.number().describe("The total number of views for the channel."),
  description: z.string().describe("The channel description or about section."),
  thumbnailUrl: z.string().url().describe("The URL for the channel's main profile picture or avatar."),
  handle: z.string().describe("The channel's @handle."),
});
export type ScrapeYouTubeChannelAIOutput = z.infer<typeof YouTubeChannelAISchema>;


// This tool defines the main logic: fetch HTML, parse with AI, save to Firestore.
const scrapeYouTubeChannelFlow = ai.defineFlow(
  {
    name: 'scrapeYouTubeChannelFlow',
    inputSchema: ScrapeYouTubeChannelAIInputSchema,
    outputSchema: YouTubeChannelAISchema, 
  },
  async (input) => {
    // 1. Fetch HTML content of the YouTube channel page.
    const response = await fetch(input.channelUrl, {
        headers: {
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36',
        }
    });
    if (!response.ok) {
        throw new Error(`Failed to fetch channel HTML. Status: ${response.status}`);
    }
    const htmlContent = await response.text();

    // 2. Define the AI prompt for parsing the HTML.
    const parserPrompt = ai.definePrompt({
        name: 'youtubeHtmlParser',
        input: { schema: z.object({ html: z.string() }) },
        output: { schema: YouTubeChannelAISchema },
        prompt: `You are an expert web scraping assistant. Your task is to parse the provided raw HTML content from a YouTube channel page and extract the specified information.

        Analyze the following HTML and extract the channel's title, @handle, subscriber count, total video count, total view count, description, and the main profile picture URL.

        - For counts (subscribers, videos, views), find the text like "1.23M subscribers", "500 videos", "1,234,567,890 views" and convert it into a pure number (e.g., 1230000, 500, 1234567890).
        - The description is usually found in an "About" section or meta tags.
        - The thumbnail URL is often in an <meta> tag or a high-resolution <img> tag for the profile picture.
        - The handle always starts with an '@'.

        HTML Content:
        \`\`\`html
        {{{html}}}
        \`\`\`

        Return the data in the specified JSON format.
        `,
    });

    // 3. Call the AI to parse the HTML.
    const { output: parsedData } = await parserPrompt({ html: htmlContent });
    
    if (!parsedData) {
        throw new Error('AI failed to parse the channel data from HTML.');
    }
    
    return parsedData;
  }
);


export async function scrapeYouTubeChannelWithAI(input: ScrapeYouTubeChannelAIInput): Promise<ScrapeYouTubeChannelAIOutput> {
  return await scrapeYouTubeChannelFlow(input);
}
