'use server';

/**
 * @fileOverview An AI agent for generating campaign briefs.
 *
 * - generateCampaignBrief - A function that handles the campaign brief generation process.
 * - GenerateCampaignBriefInput - The input type for the generateCampaignBrief function.
 * - GenerateCampaignBriefOutput - The return type for the generateCampaignBrief function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateCampaignBriefInputSchema = z.object({
  campaignName: z.string().describe('The name of the campaign.'),
  brandName: z.string().describe('The name of the brand.'),
  productDescription: z.string().describe('A detailed description of the product or service.'),
  targetAudience: z.string().describe('Description of the target audience (e.g., demographics, interests).'),
  campaignGoals: z.string().describe('Specific goals for the campaign (e.g., increase brand awareness, drive sales).'),
  keyMessage: z.string().describe('The core message to be conveyed in the campaign.'),
  preferredPlatforms: z.string().describe('Preferred social media platforms (e.g., Instagram, TikTok, YouTube).'),
  budget: z.number().describe('The budget allocated for the campaign.'),
  utmParameters: z.string().describe('The UTM parameters to be used for tracking campaign performance.'),
  discountCode: z.string().describe('The discount code for creators.'),
});
export type GenerateCampaignBriefInput = z.infer<typeof GenerateCampaignBriefInputSchema>;

const GenerateCampaignBriefOutputSchema = z.object({
  campaignBrief: z.string().describe('The generated campaign brief.'),
});
export type GenerateCampaignBriefOutput = z.infer<typeof GenerateCampaignBriefOutputSchema>;

export async function generateCampaignBrief(input: GenerateCampaignBriefInput): Promise<GenerateCampaignBriefOutput> {
  return generateCampaignBriefFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateCampaignBriefPrompt',
  input: {schema: GenerateCampaignBriefInputSchema},
  output: {schema: GenerateCampaignBriefOutputSchema},
  prompt: `You are an AI-powered marketing assistant specializing in crafting compelling campaign briefs.

  Based on the information provided, generate a comprehensive and engaging campaign brief that will guide creators in producing high-quality content.

  Campaign Name: {{{campaignName}}}
  Brand Name: {{{brandName}}}
  Product Description: {{{productDescription}}}
  Target Audience: {{{targetAudience}}}
  Campaign Goals: {{{campaignGoals}}}
  Key Message: {{{keyMessage}}}
  Preferred Platforms: {{{preferredPlatforms}}}
  Budget: {{{budget}}}
  UTM Parameters: {{{utmParameters}}}
  Discount Code: {{{discountCode}}}
  \n  Generate a campaign brief that is clear, concise, and actionable, including specific content suggestions, deadlines, and submission reminders for creators. Also include the UTM link and discount code in the brief.
  `,
});

const generateCampaignBriefFlow = ai.defineFlow(
  {
    name: 'generateCampaignBriefFlow',
    inputSchema: GenerateCampaignBriefInputSchema,
    outputSchema: GenerateCampaignBriefOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
