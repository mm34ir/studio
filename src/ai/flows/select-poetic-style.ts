// src/ai/flows/select-poetic-style.ts
'use server';

/**
 * @fileOverview This file defines a Genkit flow for selecting a poetic style.
 *
 * It allows users to specify a poetic style (e.g., haiku, sonnet) to influence the AI's poem generation.
 *
 * @exports {
 *   selectPoeticStyle,
 *   SelectPoeticStyleInput,
 *   SelectPoeticStyleOutput
 * }
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

// Define the input schema for selecting a poetic style
const SelectPoeticStyleInputSchema = z.object({
  style: z
    .string()
    .describe(
      'The desired poetic style (e.g., haiku, sonnet, free verse).  Must be a valid style.'
    ),
});

export type SelectPoeticStyleInput = z.infer<typeof SelectPoeticStyleInputSchema>;

// Define the output schema (can be the same as input if just echoing the style)
const SelectPoeticStyleOutputSchema = z.object({
  selectedStyle: z.string().describe('The selected poetic style.'),
});

export type SelectPoeticStyleOutput = z.infer<typeof SelectPoeticStyleOutputSchema>;

// Define the Genkit flow
const selectPoeticStyleFlow = ai.defineFlow(
  {
    name: 'selectPoeticStyleFlow',
    inputSchema: SelectPoeticStyleInputSchema,
    outputSchema: SelectPoeticStyleOutputSchema,
  },
  async input => {\n    // Simply return the selected style.  In a more complex scenario,
    // this flow could validate the style or apply some transformation.
    return {selectedStyle: input.style};
  }
);

// Exported wrapper function
export async function selectPoeticStyle(
  input: SelectPoeticStyleInput
): Promise<SelectPoeticStyleOutput> {\n  return selectPoeticStyleFlow(input);
}
