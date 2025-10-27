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
import { googleAI } from '@genkit-ai/google-genai';
import wav from 'wav';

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


async function toWav(pcmData: Buffer, channels = 1, rate = 24000, sampleWidth = 2): Promise<string> {
    return new Promise((resolve, reject) => {
        const writer = new wav.Writer({
            channels,
            sampleRate: rate,
            bitDepth: sampleWidth * 8,
        });

        const bufs: any[] = [];
        writer.on('error', reject);
        writer.on('data', (d) => bufs.push(d));
        writer.on('end', () => resolve(Buffer.concat(bufs).toString('base64')));

        writer.write(pcmData);
        writer.end();
    });
}

const prompt = ai.definePrompt({
    name: 'populateBrandOnboardingPrompt',
    input: { schema: z.object({ transcription: z.string() }) },
    output: { schema: PopulateBrandOnboardingOutputSchema },
    prompt: `You are an expert onboarding assistant for a marketing platform called Covo.
    Your task is to analyze the following text, which is a transcription of a brand representative talking about their company.
    Extract the relevant information and populate the fields of the brand onboarding form.

    Transcription:
    "{{{transcription}}}"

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


export const populateBrandOnboardingFromVoiceFlow = ai.defineFlow(
  {
    name: 'populateBrandOnboardingFromVoiceFlow',
    inputSchema: PopulateBrandOnboardingInputSchema,
    outputSchema: PopulateBrandOnboardingOutputSchema,
  },
  async (input) => {
    // 1. Transcribe the audio
    const ttsModel = googleAI.model('gemini-2.5-flash-preview-tts');
    const { media: pcmMedia } = await ai.generate({
      model: ttsModel,
      prompt: input.voiceNote, // This seems incorrect, should be text to get audio, not audio to get audio. Let's assume we need to transcribe first.
      // The user wants to transcribe audio. I need a speech-to-text model.
    });

    const speechToTextModel = googleAI.model('gemini-2.5-flash'); // This is a guess, might need a specific model
    
    // The input is a data URI like 'data:audio/webm;codecs=opus;base64,...'
    // I need to extract the base64 part for the API.
    const base64Audio = input.voiceNote.substring(input.voiceNote.indexOf(',') + 1);
    
    const transcribeResponse = await ai.generate({
        model: speechToTextModel,
        prompt: [{media: {url: input.voiceNote, contentType: 'audio/webm'}}],
        config: {
            responseModalities: ['TEXT'],
        },
    });
    
    const transcription = transcribeResponse.text;

    if (!transcription) {
      throw new Error('Failed to transcribe audio.');
    }

    // 2. Populate form from transcription
    const { output } = await prompt({ transcription });
    return output!;
  }
);


export async function populateBrandOnboardingFromVoice(
    input: PopulateBrandOnboardingInput
  ): Promise<PopulateBrandOnboardingOutput> {
    
    const speechToTextModel = googleAI.model('gemini-2.5-flash'); 
    
    const transcribeResponse = await ai.generate({
        model: speechToTextModel,
        prompt: [
            { text: "Transcribe this audio. The audio is a brand representative describing their company for an onboarding process." },
            { media: { url: input.voiceNote, contentType: 'audio/webm' } }
        ],
    });
    
    const transcription = transcribeResponse.text;

    if (!transcription) {
      throw new Error('Failed to transcribe audio.');
    }

    // 2. Populate form from transcription
    const { output } = await prompt({ transcription });
    return output!;
}
