'use server';

/**
 * @fileOverview Generates personalized travel itineraries based on user preferences.
 *
 * - generateItinerary - A function that generates personalized travel itineraries.
 * - ItineraryInput - The input type for the generateItinerary function.
 * - ItineraryOutput - The return type for the generateItinerary function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const ItineraryInputSchema = z.object({
  source: z.string().describe("The traveler's starting location."),
  location: z.string().describe('The desired location for the itinerary.'),
  budget: z.string().describe('The budget for the trip (e.g., "low", "medium", "high").'),
  interests: z.string().describe('The interests of the traveler (e.g., "history", "nature", "adventure").'),
  duration: z.string().describe('The duration of the trip in days (e.g., "3 days", "1 week").'),
});

export type ItineraryInput = z.infer<typeof ItineraryInputSchema>;

const ItineraryOutputSchema = z.object({
  itinerary: z.string().describe('A detailed travel itinerary based on the user preferences.'),
  places: z.array(z.string()).describe("An array of the top 3 key places to visit from the itinerary. These will be used for image generation."),
});

export type ItineraryOutput = z.infer<typeof ItineraryOutputSchema>;

export async function generateItinerary(input: ItineraryInput): Promise<ItineraryOutput> {
  return itineraryFlow(input);
}

const itineraryPrompt = ai.definePrompt({
  name: 'itineraryPrompt',
  input: {schema: ItineraryInputSchema},
  output: {schema: ItineraryOutputSchema},
  prompt: `You are a travel expert specializing in creating personalized itineraries for trips across India. Based on the user's preferences, create a detailed itinerary including specific places to visit, activities, and estimated time allocation for each. Also, extract a list of the top 3 most important and visually representative key place names from the itinerary for image generation.

User Preferences:
Source: {{{source}}}
Location: {{{location}}}
Budget: {{{budget}}}
Interests: {{{interests}}}
Duration: {{{duration}}}

Provide the itinerary in a well-structured format. Suggest specific hotels and restaurants according to the budget specified.

Itinerary:`,
});

const itineraryFlow = ai.defineFlow(
  {
    name: 'itineraryFlow',
    inputSchema: ItineraryInputSchema,
    outputSchema: ItineraryOutputSchema,
  },
  async input => {
    const {output} = await itineraryPrompt(input);
    return output!;
  }
);
