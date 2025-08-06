'use server';

/**
 * @fileOverview This file defines a Genkit flow for suggesting local transport options.
 *
 * - transportSuggestion - A function that suggests local transport options between tourist spots.
 * - TransportSuggestionInput - The input type for the transportSuggestion function.
 * - TransportSuggestionOutput - The return type for the transportSuggestion function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const TransportSuggestionInputSchema = z.object({
  startLocation: z.string().describe('The starting location for the journey.'),
  endLocation: z.string().describe('The destination location for the journey.'),
  preferences: z
    .string()
    .optional()
    .describe('Optional preferences of the user like budget or time constraints.'),
});
export type TransportSuggestionInput = z.infer<typeof TransportSuggestionInputSchema>;

const TransportSuggestionOutputSchema = z.object({
  suggestions: z.array(
    z.object({
      mode: z.string().describe('The mode of transport, e.g., taxi, bus, subway.'),
      details: z.string().describe('Details about the transport option, e.g., estimated cost, travel time, and any relevant links.'),
    })
  ).describe('An array of suggested transport options.'),
});
export type TransportSuggestionOutput = z.infer<typeof TransportSuggestionOutputSchema>;

export async function transportSuggestion(input: TransportSuggestionInput): Promise<TransportSuggestionOutput> {
  return transportSuggestionFlow(input);
}

const prompt = ai.definePrompt({
  name: 'transportSuggestionPrompt',
  input: {schema: TransportSuggestionInputSchema},
  output: {schema: TransportSuggestionOutputSchema},
  prompt: `Suggest the best local transport options for getting from {{{startLocation}}} to {{{endLocation}}}. Consider any user preferences: {{{preferences}}}. Return an array of transport suggestions including mode and details about cost and travel time. Ensure the suggestions are relevant for travel in India.`,
});

const transportSuggestionFlow = ai.defineFlow(
  {
    name: 'transportSuggestionFlow',
    inputSchema: TransportSuggestionInputSchema,
    outputSchema: TransportSuggestionOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
