'use server';
/**
 * @fileOverview AI-generated insights and campaign optimization suggestions based on performance metrics.
 *
 * - receiveAIGeneratedInsights - A function that handles the generation of insights and suggestions.
 * - ReceiveAIGeneratedInsightsInput - The input type for the receiveAIGeneratedInsights function.
 * - ReceiveAIGeneratedInsightsOutput - The return type for the receiveAIGeneratedInsights function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const ReceiveAIGeneratedInsightsInputSchema = z.object({
  campaignPerformanceMetrics: z
    .string()
    .describe('The performance metrics of the campaign, including engagement, reach, and ROI.'),
  campaignGoals: z.string().describe('The goals of the campaign.'),
});
export type ReceiveAIGeneratedInsightsInput = z.infer<typeof ReceiveAIGeneratedInsightsInputSchema>;

const ReceiveAIGeneratedInsightsOutputSchema = z.object({
  insights: z.string().describe('AI-generated insights based on the campaign performance metrics.'),
  optimizationSuggestions: z
    .string()
    .describe('Campaign optimization suggestions based on the AI-generated insights.'),
});
export type ReceiveAIGeneratedInsightsOutput = z.infer<typeof ReceiveAIGeneratedInsightsOutputSchema>;

export async function receiveAIGeneratedInsights(
  input: ReceiveAIGeneratedInsightsInput
): Promise<ReceiveAIGeneratedInsightsOutput> {
  return receiveAIGeneratedInsightsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'receiveAIGeneratedInsightsPrompt',
  input: {schema: ReceiveAIGeneratedInsightsInputSchema},
  output: {schema: ReceiveAIGeneratedInsightsOutputSchema},
  prompt: `You are an AI assistant that provides insights and optimization suggestions for marketing campaigns.

  Based on the following campaign performance metrics and goals, provide insights and optimization suggestions.

  Campaign Goals: {{{campaignGoals}}}
  Campaign Performance Metrics: {{{campaignPerformanceMetrics}}}

  Insights:
  Optimization Suggestions: `,
});

const receiveAIGeneratedInsightsFlow = ai.defineFlow(
  {
    name: 'receiveAIGeneratedInsightsFlow',
    inputSchema: ReceiveAIGeneratedInsightsInputSchema,
    outputSchema: ReceiveAIGeneratedInsightsOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
