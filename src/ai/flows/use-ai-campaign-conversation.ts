'use server';
/**
 * @fileOverview This file defines the AI campaign conversation flow, which allows users to interact with the platform using natural language commands.
 *
 * - useAiCampaignConversation - A function that processes user commands and returns a response.
 * - UseAiCampaignConversationInput - The input type for the useAiCampaignConversation function.
 * - UseAiCampaignConversationOutput - The return type for the useAiCampaignConversation function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const UseAiCampaignConversationInputSchema = z.object({
  command: z.string().describe('The natural language command from the user.'),
});
export type UseAiCampaignConversationInput = z.infer<typeof UseAiCampaignConversationInputSchema>;

const UseAiCampaignConversationOutputSchema = z.object({
  response: z.string().describe('The response to the user command.'),
});
export type UseAiCampaignConversationOutput = z.infer<typeof UseAiCampaignConversationOutputSchema>;

export async function useAiCampaignConversation(input: UseAiCampaignConversationInput): Promise<UseAiCampaignConversationOutput> {
  return useAiCampaignConversationFlow(input);
}

const prompt = ai.definePrompt({
  name: 'useAiCampaignConversationPrompt',
  input: {schema: UseAiCampaignConversationInputSchema},
  output: {schema: UseAiCampaignConversationOutputSchema},
  prompt: `You are a helpful AI assistant that helps brands and creators manage their campaigns on the Covo platform.

You will receive a natural language command from the user, and you should respond with a helpful and informative response.

Command: {{{command}}}

Response: `,
});

const useAiCampaignConversationFlow = ai.defineFlow(
  {
    name: 'useAiCampaignConversationFlow',
    inputSchema: UseAiCampaignConversationInputSchema,
    outputSchema: UseAiCampaignConversationOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
