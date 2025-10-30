'use server';

/**
 * @fileOverview A flow to explain a code error.
 *
 * - explainCodeError - A function that explains a code error.
 * - ExplainCodeErrorInput - The input type for the explainCodeError function.
 * - ExplainCodeErrorOutput - The return type for the explainCodeError function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const ExplainCodeErrorInputSchema = z.object({
  code: z.string().describe('The source code that produced the error.'),
  errorMessage: z.string().describe('The error message.'),
  language: z.string().describe('The programming language of the code.'),
});
export type ExplainCodeErrorInput = z.infer<
  typeof ExplainCodeErrorInputSchema
>;

const ExplainCodeErrorOutputSchema = z.object({
  explanation: z
    .string()
    .describe('A simple, friendly explanation of the error and how to fix it.'),
});
export type ExplainCodeErrorOutput = z.infer<
  typeof ExplainCodeErrorOutputSchema
>;

export async function explainCodeError(
  input: ExplainCodeErrorInput
): Promise<ExplainCodeErrorOutput> {
  return explainCodeErrorFlow(input);
}

const prompt = ai.definePrompt({
  name: 'explainCodeErrorPrompt',
  input: {schema: ExplainCodeErrorInputSchema},
  output: {schema: ExplainCodeErrorOutputSchema},
  prompt: `You are an AI programming assistant. A user has encountered an error in their code.
Your task is to provide a simple, friendly, and concise explanation of what the error means and suggest a likely fix.
Address the user directly. Keep your explanation to 2-3 sentences.

Language: {{{language}}}

Code:
\'\'\'
{{{code}}}
\'\'\'

Error Message:
\'\'\'
{{{errorMessage}}}
\'\'\'
`,
});

const explainCodeErrorFlow = ai.defineFlow(
  {
    name: 'explainCodeErrorFlow',
    inputSchema: ExplainCodeErrorInputSchema,
    outputSchema: ExplainCodeErrorOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
