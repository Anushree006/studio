'use server';

/**
 * @fileOverview Finds travel package offers based on user criteria.
 *
 * - findPackageOffers - A function that finds package offers.
 * - PackageOffersInput - The input type for the findPackageOffers function.
 * - PackageOffersOutput - The return type for the findPackageOffers function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const PackageOffersInputSchema = z.object({
  location: z.string().describe('The destination for the package offer.'),
  duration: z.string().describe('The desired duration of the trip (e.g., "3 days").'),
  interests: z.string().describe('The traveler\'s interests (e.g., "history, adventure").'),
  budget: z.string().describe('The budget for the package (e.g., "medium").'),
});

export type PackageOffersInput = z.infer<typeof PackageOffersInputSchema>;

const PackageOffersOutputSchema = z.object({
  packages: z.array(
    z.object({
      name: z.string().describe('The name of the travel package.'),
      description: z.string().describe('A brief description of the package.'),
      price: z.string().describe('The total price of the package.'),
      includes: z.array(z.string()).describe('A list of what the package includes (e.g., "Hotel", "Guide", "Meals").'),
      bookingUrl: z.string().url().describe('A placeholder URL to book the package.'),
    })
  ).describe('An array of travel package suggestions.'),
});

export type PackageOffersOutput = z.infer<typeof PackageOffersOutputSchema>;

export async function findPackageOffers(input: PackageOffersInput): Promise<PackageOffersOutput> {
  return packageOffersFlow(input);
}

const packageOffersPrompt = ai.definePrompt({
  name: 'packageOffersPrompt',
  input: {schema: PackageOffersInputSchema},
  output: {schema: PackageOffersOutputSchema},
  prompt: `You are a travel agent specializing in Indian tour packages. Find 3 package offers based on the following criteria. Return them as a JSON array. For the bookingUrl, provide a placeholder URL.

Search Criteria:
Location: {{{location}}}
Duration: {{{duration}}}
Interests: {{{interests}}}
Budget: {{{budget}}}
`,
});

const packageOffersFlow = ai.defineFlow(
  {
    name: 'packageOffersFlow',
    inputSchema: PackageOffersInputSchema,
    outputSchema: PackageOffersOutputSchema,
  },
  async input => {
    const {output} = await packageOffersPrompt(input);
    return output!;
  }
);
