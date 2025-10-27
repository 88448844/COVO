'use server';
/**
 * @fileOverview AI flow to populate brand onboarding form from a voice note.
 *
 * - populateBrandOnboardingFromVoice - Transcribes audio and uses AI to fill form fields.
 * - PopulateBrandOnboardingInput - The input type for the function.
 * - PopulateBrandOnboardingOutput - The return type for the function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

// Define the output schema based on the BrandOnboardingForm fields
// Note: This is a subset of the full form, focusing on what AI can reasonably extract.
export const PopulateBrandOnboardingOutputSchema = z.object({
    legalName: z.string().optional().describe("The legal name of the brand."),
    domain: z.string().optional().describe("The brand's website domain."),
    industry: z.array(z.string()).optional().describe("A list of industries the brand operates in (e.g., 'fashion', 'tech')."),
    regions: z.array(z.string()).optional().describe("A list of primary markets (e.g., 'north_america', 'europe')."),
    goals: z.array(z.string()).optional().describe("A list of marketing goals (e.g., 'awareness', 'sales')."),
    personas: z.array(z.string()).optional().describe("Descriptions of the brand's target customer personas."),
    valueProps: z.array(z.string()).optional().describe("The brand's key value propositions (e.g., 'sustainability', 'quality')."),
    tone: z.array(z.string()).optional().describe("The brand's tone of voice (e.g., 'fun', 'luxury')."),
    platforms: z.array(z.string()).optional().describe("The social media platforms the brand cares about (e.g., 'tiktok', 'instagram')."),
    compMix: z.array(z.string()).optional().describe("The compensation mix offered (e.g., 'paid', 'product-only')."),
  }).describe("The extracted and populated fields for the brand onboarding form.");
  
export type PopulateBrandOnboardingOutput = z.infer<typeof PopulateBrandOnboardingOutputSchema>;

export const PopulateBrandOnboardingInputSchema = z.object({
  voiceNote: z.string().describe("A voice note from the user describing their brand, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."),
});
export type PopulateBrandOnboardingInput = z.infer<typeof PopulateBrandOnboardingInputSchema>;

// This single prompt instructs the model to perform both transcription and data extraction.
const populationPrompt = ai.definePrompt({
    name: 'populateBrandOnboardingPrompt',
    input: { schema: z.object({ audio: z.string() }) }, // Expects the data URI
    output: { schema: PopulateBrandOnboardingOutputSchema },
    prompt: `You are an expert onboarding assistant for a marketing platform called Covo.
    Your task is to analyze the following audio recording of a brand representative talking about their company.
    First, transcribe the audio.
    Then, using the transcription, extract the relevant information and populate the fields of the brand onboarding form.

    Audio Recording:
    {{media url=audio}}

    Based on the text, fill out the following fields.
    - legalName: The official name of the brand.
    - domain: The brand's website.
    - industry: The brand's industry. Choose from: 'fashion', 'beauty', 'tech', 'gaming', 'food_bev', 'fitness', 'education', 'finance', 'health', 'travel', 'home', 'auto', 'other'.
    - regions: The brand's primary markets. Choose from: 'africa', 'north_america', 'europe', 'apac', 'latam', 'middle_east'.
    - goals: The brand's marketing goals. Choose from: 'awareness', 'ugc', 'sales', 'app_installs', 'leads', 'launch', 're_activation'.
    - personas: The target customer types.
    - valueProps: The brand's key selling points. Choose from: 'price', 'quality', 'sustainability', 'local', 'tech-driven', 'handmade', 'fast-delivery', 'premium'.
    - tone: The brand's tone of voice. Choose from: 'fun', 'minimal', 'bold', 'luxury', 'warm', 'expert'.
    - platforms: Social media platforms mentioned. Choose from: 'tiktok', 'instagram', 'youtube', 'x', 'twitch', 'facebook', 'reddit', 'pinterest'.
    - compMix: How the brand pays creators. Choose from: 'paid', 'product-only', 'paid_product', 'commission'.

    Be concise and only return the JSON object with the extracted data. If a value isn't mentioned, omit the key.
    `,
});


export async function populateBrandOnboardingFromVoice(
    input: PopulateBrandOnboardingInput
  ): Promise<PopulateBrandOnboardingOutput> {
    
    // Use the Gemini 2.5 Flash model which can handle both audio and text in a single call.
    const model = 'googleai/gemini-2.5-flash';
    
    const { output } = await ai.generate({
        model,
        prompt: [
            { text: "Transcribe the following audio and then extract the requested information into the specified JSON format." },
            { media: { url: input.voiceNote, contentType: 'audio/webm' } }
        ],
        output: {
            schema: PopulateBrandOnboardingOutputSchema,
        },
        config: {
          // Specify text as the desired output modality.
          responseModalities: ['TEXT'],
        }
    });

    if (!output) {
      throw new Error('AI failed to process the audio and generate form data.');
    }

    return output;
}
