'use server';

/**
 * @fileOverview A flow to suggest the programming language based on the code snippet.
 *
 * - suggestProgrammingLanguage - A function that suggests the programming language.
 * - SuggestProgrammingLanguageInput - The input type for the suggestProgrammingLanguage function.
 * - SuggestProgrammingLanguageOutput - The return type for the suggestProgrammingLanguage function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SuggestProgrammingLanguageInputSchema = z.object({
  codeSnippet: z.string().describe('The code snippet to analyze.'),
});
export type SuggestProgrammingLanguageInput = z.infer<
  typeof SuggestProgrammingLanguageInputSchema
>;

const SuggestProgrammingLanguageOutputSchema = z.object({
  language: z
    .string()
    .describe('The suggested programming language for the code snippet.'),
});
export type SuggestProgrammingLanguageOutput = z.infer<
  typeof SuggestProgrammingLanguageOutputSchema
>;

export async function suggestProgrammingLanguage(
  input: SuggestProgrammingLanguageInput
): Promise<SuggestProgrammingLanguageOutput> {
  return suggestProgrammingLanguageFlow(input);
}

const prompt = ai.definePrompt({
  name: 'suggestProgrammingLanguagePrompt',
  input: {schema: SuggestProgrammingLanguageInputSchema},
  output: {schema: SuggestProgrammingLanguageOutputSchema},
  prompt: `You are an AI assistant designed to identify the programming language of a given code snippet.
  Analyze the following code snippet and determine the most likely programming language it is written in.
  Respond with only the name of the programming language.
  
  Code Snippet:
  {{codeSnippet}}`,
});

const suggestProgrammingLanguageFlow = ai.defineFlow(
  {
    name: 'suggestProgrammingLanguageFlow',
    inputSchema: SuggestProgrammingLanguageInputSchema,
    outputSchema: SuggestProgrammingLanguageOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
