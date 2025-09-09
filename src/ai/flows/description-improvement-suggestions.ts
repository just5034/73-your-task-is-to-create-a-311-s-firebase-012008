'use server';

/**
 * @fileOverview A flow for improving the clarity and phrasing of a user's description of an issue.
 *
 * - getDescriptionImprovementSuggestions - A function that suggests improvements to a user-provided description.
 * - DescriptionImprovementSuggestionsInput - The input type for the getDescriptionImprovementSuggestions function.
 * - DescriptionImprovementSuggestionsOutput - The return type for the getDescriptionImprovementSuggestions function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const DescriptionImprovementSuggestionsInputSchema = z.object({
  description: z
    .string()
    .describe('The user-provided description of the issue.'),
});
export type DescriptionImprovementSuggestionsInput =
  z.infer<typeof DescriptionImprovementSuggestionsInputSchema>;

const DescriptionImprovementSuggestionsOutputSchema = z.object({
  suggestions: z
    .array(z.string())
    .describe(
      'A list of suggestions for improving the clarity and phrasing of the description.'
    ),
});
export type DescriptionImprovementSuggestionsOutput =
  z.infer<typeof DescriptionImprovementSuggestionsOutputSchema>;

export async function getDescriptionImprovementSuggestions(
  input: DescriptionImprovementSuggestionsInput
): Promise<DescriptionImprovementSuggestionsOutput> {
  return descriptionImprovementSuggestionsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'descriptionImprovementSuggestionsPrompt',
  input: {schema: DescriptionImprovementSuggestionsInputSchema},
  output: {schema: DescriptionImprovementSuggestionsOutputSchema},
  prompt: `You are an expert assistant that helps users improve the clarity and phrasing of their descriptions of issues.  Provide a list of suggestions for improving the following description. The suggestions should be concise and easy to understand.

Description: {{{description}}}`,
});

const descriptionImprovementSuggestionsFlow = ai.defineFlow(
  {
    name: 'descriptionImprovementSuggestionsFlow',
    inputSchema: DescriptionImprovementSuggestionsInputSchema,
    outputSchema: DescriptionImprovementSuggestionsOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
