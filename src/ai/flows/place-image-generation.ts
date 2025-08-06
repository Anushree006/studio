'use server';
/**
 * @fileOverview Generates an image for a given place.
 *
 * - generatePlaceImage - A function that generates an image for a place.
 * - PlaceImageInput - The input type for the generatePlaceImage function.
 * - PlaceImageOutput - The return type for the generatePlaceImage function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const PlaceImageInputSchema = z.object({
  place: z.string().describe('The name of the place to generate an image for.'),
});
export type PlaceImageInput = z.infer<typeof PlaceImageInputSchema>;

const PlaceImageOutputSchema = z.object({
  imageUrl: z
    .string()
    .url()
    .describe('The data URI of the generated image.'),
});
export type PlaceImageOutput = z.infer<typeof PlaceImageOutputSchema>;

export async function generatePlaceImage(
  input: PlaceImageInput
): Promise<PlaceImageOutput> {
  return placeImageFlow(input);
}

const placeImageFlow = ai.defineFlow(
  {
    name: 'placeImageFlow',
    inputSchema: PlaceImageInputSchema,
    outputSchema: PlaceImageOutputSchema,
  },
  async ({place}) => {
    const {media} = await ai.generate({
      model: 'googleai/gemini-2.0-flash-preview-image-generation',
      prompt: `a high-quality, vibrant, and picturesque photograph of ${place}, India.`,
      config: {
        responseModalities: ['TEXT', 'IMAGE'],
      },
    });
    return {
      imageUrl: media!.url!,
    };
  }
);
