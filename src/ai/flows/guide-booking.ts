'use server';

/**
 * @fileOverview Finds local tourist guides based on user criteria.
 *
 * - findGuides - A function that finds guide options.
 * - GuideBookingInput - The input type for the findGuides function.
 * - GuideBookingOutput - The return type for the findGuides function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GuideBookingInputSchema = z.object({
  location: z.string().describe('The city or area for the guide search.'),
  languages: z.string().describe('The preferred languages for the guide (e.g., "English, Hindi").'),
  date: z.string().describe('The date the guide is needed (e.g., "YYYY-MM-DD").'),
});

export type GuideBookingInput = z.infer<typeof GuideBookingInputSchema>;

const GuideBookingOutputSchema = z.object({
  guides: z.array(
    z.object({
      name: z.string().describe('The name of the guide.'),
      languages: z.array(z.string()).describe('Languages spoken by the guide.'),
      rating: z.string().describe('The guide\'s rating, out of 5.'),
      contactUrl: z.string().url().describe('A direct URL to contact or book the guide.'),
    })
  ).describe('An array of guide suggestions.'),
});

export type GuideBookingOutput = z.infer<typeof GuideBookingOutputSchema>;

export async function findGuides(input: GuideBookingInput): Promise<GuideBookingOutput> {
  return guideBookingFlow(input);
}

const guideBookingPrompt = ai.definePrompt({
  name: 'guideBookingPrompt',
  input: {schema: GuideBookingInputSchema},
  output: {schema: GuideBookingOutputSchema},
  prompt: `You are a tour guide booking assistant for India. Find 3 local tourist guides based on the following criteria. Return them as a JSON array. For the contactUrl, provide a placeholder URL. Ensure guides speak the requested languages.

Search Criteria:
Location: {{{location}}}
Languages: {{{languages}}}
Date: {{{date}}}
`,
});

const guideBookingFlow = ai.defineFlow(
  {
    name: 'guideBookingFlow',
    inputSchema: GuideBookingInputSchema,
    outputSchema: GuideBookingOutputSchema,
  },
  async input => {
    const {output} = await guideBookingPrompt(input);
    return output!;
  }
);
