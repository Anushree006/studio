'use server';

/**
 * @fileOverview Finds hotel booking options based on user criteria.
 *
 * - findHotels - A function that finds hotel options.
 * - HotelBookingInput - The input type for the findHotels function.
 * - HotelBookingOutput - The return type for the findHotels function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const HotelBookingInputSchema = z.object({
  location: z.string().describe('The city or area for the hotel search.'),
  checkInDate: z.string().describe('The check-in date (e.g., "YYYY-MM-DD").'),
  checkOutDate: z.string().describe('The check-out date (e.g., "YYYY-MM-DD").'),
  guests: z.string().describe('The number of guests (e.g., "2 adults").'),
});

export type HotelBookingInput = z.infer<typeof HotelBookingInputSchema>;

const HotelBookingOutputSchema = z.object({
  hotels: z.array(
    z.object({
      name: z.string().describe('The name of the hotel.'),
      price: z.string().describe('The price per night.'),
      rating: z.string().describe('The guest rating, out of 5.'),
      bookingUrl: z.string().url().describe('A direct URL to book the hotel.'),
    })
  ).describe('An array of hotel suggestions.'),
});

export type HotelBookingOutput = z.infer<typeof HotelBookingOutputSchema>;

export async function findHotels(input: HotelBookingInput): Promise<HotelBookingOutput> {
  return hotelBookingFlow(input);
}

const hotelBookingPrompt = ai.definePrompt({
  name: 'hotelBookingPrompt',
  input: {schema: HotelBookingInputSchema},
  output: {schema: HotelBookingOutputSchema},
  prompt: `You are a hotel booking assistant for India. Find 3 hotel options based on the following criteria. Return them as a JSON array. For the bookingUrl, provide a placeholder booking.com URL.

Search Criteria:
Location: {{{location}}}
Check-in: {{{checkInDate}}}
Check-out: {{{checkOutDate}}}
Guests: {{{guests}}}
`,
});

const hotelBookingFlow = ai.defineFlow(
  {
    name: 'hotelBookingFlow',
    inputSchema: HotelBookingInputSchema,
    outputSchema: HotelBookingOutputSchema,
  },
  async input => {
    const {output} = await hotelBookingPrompt(input);
    return output!;
  }
);
