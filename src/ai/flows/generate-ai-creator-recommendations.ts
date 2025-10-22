'use server';
/**
 * @fileOverview AI-powered creator recommendations flow.
 *
 * - generateAICreatorRecommendations - A function that generates creator recommendations based on campaign goals, audience, and budget.
 * - GenerateAICreatorRecommendationsInput - The input type for the generateAICreatorRecommendations function.
 * - GenerateAICreatorRecommendationsOutput - The return type for the generateAICreatorRecommendations function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateAICreatorRecommendationsInputSchema = z.object({
  campaignGoals: z
    .string()
    .describe('The goals of the marketing campaign, e.g., increase brand awareness, drive sales, etc.'),
  targetAudience: z
    .string()
    .describe('Description of the target audience for the campaign.'),
  budget: z.number().describe('The budget for the campaign in USD.'),
  numberOfCreators: z
    .number()
    .default(5)
    .describe('The number of creator recommendations to generate.'),
});
export type GenerateAICreatorRecommendationsInput = z.infer<
  typeof GenerateAICreatorRecommendationsInputSchema
>;

const CreatorRecommendationSchema = z.object({
  creatorName: z.string().describe('The name of the creator.'),
  creatorBio: z.string().describe('A short bio of the creator.'),
  estimatedReach: z
    .string()
    .describe('The estimated reach of the creator (e.g., 100k-200k).'),
  relevanceScore: z
    .number()
    .describe(
      'A score indicating how relevant the creator is to the campaign (0-1).' /
    ),
  suggestedFee: z.number().describe('Suggested fee for the creator in USD'),
});

const GenerateAICreatorRecommendationsOutputSchema = z.object({
  creatorRecommendations: z.array(CreatorRecommendationSchema).describe('An array of creator recommendations'),
  summary: z.string().describe('A summary of why these creators were chosen.')
});
export type GenerateAICreatorRecommendationsOutput = z.infer<
  typeof GenerateAICreatorRecommendationsOutputSchema
>;

export async function generateAICreatorRecommendations(
  input: GenerateAICreatorRecommendationsInput
): Promise<GenerateAICreatorRecommendationsOutput> {
  return generateAICreatorRecommendationsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateAICreatorRecommendationsPrompt',
  input: {schema: GenerateAICreatorRecommendationsInputSchema},
  output: {schema: GenerateAICreatorRecommendationsOutputSchema},
  prompt: `You are an AI-powered marketing expert, skilled in identifying suitable social media creators for brand collaborations.

  Based on the brand's campaign goals, target audience, and budget, you will provide a list of creator recommendations.

  Campaign Goals: {{{campaignGoals}}}
  Target Audience: {{{targetAudience}}}
  Budget: ${{{budget}}} USD

  Instructions:
  1.  Analyze the campaign goals and target audience to understand the brand's needs.
  2.  Consider creators whose audience aligns well with the target audience, whose content resonates, and is appropriate for the campaign.
  3.  Provide creator recommendations that fit within the budget.
  4. Return {{{numberOfCreators}}} creator recommendations.

  Format the creator recommendations as a JSON array, including creatorName, creatorBio, estimatedReach, relevanceScore, and suggestedFee.
  Also include a summary of why these creators were chosen.
  Ensure that the relevanceScore is between 0 and 1, with 1 being the most relevant.
  `,
});

const generateAICreatorRecommendationsFlow = ai.defineFlow(
  {
    name: 'generateAICreatorRecommendationsFlow',
    inputSchema: GenerateAICreatorRecommendationsInputSchema,
    outputSchema: GenerateAICreatorRecommendationsOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
