// This file is machine-generated - edit with care!

'use server';

/**
 * @fileOverview Provides AI-driven content suggestions for creators, including deadlines and submission reminders.
 *
 * - getContentSuggestions - A function that generates content suggestions based on campaign requirements.
 * - ContentSuggestionsInput - The input type for the getContentSuggestions function.
 * - ContentSuggestionsOutput - The return type for the getContentSuggestions function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const ContentSuggestionsInputSchema = z.object({
  campaignGoal: z.string().describe('The goal of the campaign.'),
  targetAudience: z.string().describe('The target audience for the content.'),
  brandVoice: z.string().describe('The desired brand voice for the content.'),
  exampleContent: z.string().optional().describe('Example content to be inspired from.'),
});
export type ContentSuggestionsInput = z.infer<typeof ContentSuggestionsInputSchema>;

const ContentSuggestionsOutputSchema = z.object({
  contentIdeas: z.array(z.string()).describe('A list of content ideas.'),
  deadline: z.string().describe('The deadline for content submission (ISO date string).'),
  submissionReminder: z.string().describe('A reminder message for content submission.'),
});
export type ContentSuggestionsOutput = z.infer<typeof ContentSuggestionsOutputSchema>;

export async function getContentSuggestions(input: ContentSuggestionsInput): Promise<ContentSuggestionsOutput> {
  return getContentSuggestionsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'contentSuggestionsPrompt',
  input: {
    schema: ContentSuggestionsInputSchema,
  },
  output: {
    schema: ContentSuggestionsOutputSchema,
  },
  prompt: `You are an AI assistant helping content creators generate engaging content for brand campaigns.

  Based on the following campaign details, suggest content ideas, a deadline, and a submission reminder.

  Campaign Goal: {{{campaignGoal}}}
  Target Audience: {{{targetAudience}}}
  Brand Voice: {{{brandVoice}}}
  ${'{{#if exampleContent}}'}Example Content: {{{exampleContent}}}${'{{/if}}'}
  Please return the content ideas in a list, the deadline in ISO date string format, and a short reminder message.
  `,
});

const getContentSuggestionsFlow = ai.defineFlow(
  {
    name: 'getContentSuggestionsFlow',
    inputSchema: ContentSuggestionsInputSchema,
    outputSchema: ContentSuggestionsOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
