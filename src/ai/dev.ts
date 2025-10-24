'use server';
import { config } from 'dotenv';
config();

import '@/ai/flows/get-ai-content-suggestions.ts';
import '@/ai/flows/receive-ai-generated-insights.ts';
import '@/ai/flows/generate-campaign-brief.ts';
import '@/ai/flows/use-ai-campaign-conversation.ts';
import '@/ai/flows/generate-ai-creator-recommendations.ts';
import '@/ai/flows/generate-ai-dashboard-data.ts';
import '@/ai/flows/scrape-tiktok-profile.ts';
import '@/ai/flows/scrape-youtube-channel-with-ai.ts';
