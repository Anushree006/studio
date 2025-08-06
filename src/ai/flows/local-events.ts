'use server';

/**
 * @fileOverview Finds local festivals and events based on user criteria.
 *
 * - getLocalEvents - A function that finds local events.
 * - LocalEventsInput - The input type for the getLocalEvents function.
 * - LocalEventsOutput - The return type for the getLocalEvents function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const LocalEventsInputSchema = z.object({
  location: z.string().describe('The city or area for the event search.'),
  travelDates: z.string().describe('The travel period to search for events (e.g., "October 2024", "2024-11-10 to 2024-11-15").'),
});

export type LocalEventsInput = z.infer<typeof LocalEventsInputSchema>;

const LocalEventsOutputSchema = z.object({
  events: z.array(
    z.object({
      name: z.string().describe('The name of the festival or event.'),
      date: z.string().describe('The date(s) of the event.'),
      description: z.string().describe('A brief description of the event.'),
      dosAndDonts: z.object({
          dos: z.array(z.string()).describe("A list of do's for the event."),
          donts: z.array(z.string()).describe("A list of don'ts for the event."),
      }).describe("A list of cultural do's and don'ts for the event."),
    })
  ).describe('An array of local events and festivals.'),
});

export type LocalEventsOutput = z.infer<typeof LocalEventsOutputSchema>;

export async function getLocalEvents(input: LocalEventsInput): Promise<LocalEventsOutput> {
  return localEventsFlow(input);
}

const localEventsPrompt = ai.definePrompt({
  name: 'localEventsPrompt',
  input: {schema: LocalEventsInputSchema},
  output: {schema: LocalEventsOutputSchema},
  prompt: `You are a travel expert specializing in Indian festivals and cultural events. Find relevant local events, festivals, and fairs based on the user's travel location and dates. For each event, provide a description and a list of cultural do's and don'ts, especially for culturally sensitive festivals.

Search Criteria:
Location: {{{location}}}
Travel Period: {{{travelDates}}}
`,
});

const localEventsFlow = ai.defineFlow(
  {
    name: 'localEventsFlow',
    inputSchema: LocalEventsInputSchema,
    outputSchema: LocalEventsOutputSchema,
  },
  async input => {
    const {output} = await localEventsPrompt(input);
    return output!;
  }
);
